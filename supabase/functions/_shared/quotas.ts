import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

/**
 * Result of an atomic quota consumption.
 * `unavailable` is set when the quota could not be checked (DB/RPC error). Quotas
 * fail CLOSED: an unavailable check never grants an action, because an outage here
 * would otherwise mean unlimited AI spend.
 */
export interface QuotaResult {
  allowed: boolean;
  unavailable?: true;
}

async function consumeViaRpc(
  admin: SupabaseClient,
  rpcName: "consume_daily_quota" | "consume_daily_tts_quota",
  userId: string,
  cost: number,
): Promise<QuotaResult> {
  try {
    const { data: allowed, error } = await admin.rpc(rpcName, {
      p_user_id: userId,
      p_cost: cost,
    });
    if (error) {
      console.error(`${rpcName} RPC failed; denying (fail closed):`, error.message);
      return { allowed: false, unavailable: true };
    }
    return allowed ? { allowed: true } : { allowed: false };
  } catch (err) {
    console.error(`${rpcName} threw; denying (fail closed):`, err);
    return { allowed: false, unavailable: true };
  }
}

/** Atomically consumes daily AI actions via the row-locked `consume_daily_quota` RPC. */
export function consumeDailyQuota(admin: SupabaseClient, userId: string, cost: number = 1): Promise<QuotaResult> {
  return consumeViaRpc(admin, "consume_daily_quota", userId, cost);
}

/** Atomically consumes daily TTS renders via the row-locked `consume_daily_tts_quota` RPC. */
export function consumeDailyTtsQuota(admin: SupabaseClient, userId: string, cost: number = 1): Promise<QuotaResult> {
  return consumeViaRpc(admin, "consume_daily_tts_quota", userId, cost);
}

async function refundViaRpc(
  admin: SupabaseClient,
  rpcName: "refund_daily_quota" | "refund_daily_tts_quota",
  userId: string,
  cost: number,
): Promise<boolean> {
  if (!Number.isInteger(cost) || cost <= 0) return false;
  try {
    const { data, error } = await admin.rpc(rpcName, { p_user_id: userId, p_cost: cost });
    if (error) {
      console.error(`${rpcName} RPC failed; quota not refunded:`, error.message);
      return false;
    }
    return data === true;
  } catch (err) {
    console.error(`${rpcName} threw; quota not refunded:`, err);
    return false;
  }
}

/**
 * Gives back daily AI actions after an upstream AI failure that happened after the quota
 * was consumed. The RPC never takes usage below 0 and only refunds today's usage.
 * Never throws; returns true when a refund was applied.
 */
export function refundDailyQuota(admin: SupabaseClient, userId: string, cost: number = 1): Promise<boolean> {
  return refundViaRpc(admin, "refund_daily_quota", userId, cost);
}

/** Gives back daily TTS renders after a failed audio synthesis. Never throws. */
export function refundDailyTtsQuota(admin: SupabaseClient, userId: string, cost: number = 1): Promise<boolean> {
  return refundViaRpc(admin, "refund_daily_tts_quota", userId, cost);
}

/**
 * Abuse guard for requests that run on the user's own key and so skip the daily quota.
 * Set well above normal use; not a plan limit and not shown in the UI.
 */
export const BYOK_RATE_LIMITS = {
  chat: { limit: 20, windowSeconds: 60 },
  podcast: { limit: 5, windowSeconds: 60 },
  transcribe: { limit: 5, windowSeconds: 60 },
  // Audio is rendered in the browser (minutes per episode), so the window is an hour.
  audio: { limit: 20, windowSeconds: 3600 },
} as const;

/** Atomically counts one own-key request against its short-window limit. Fails closed. */
export async function consumeByokRateLimit(
  admin: SupabaseClient,
  userId: string,
  bucket: keyof typeof BYOK_RATE_LIMITS,
): Promise<QuotaResult> {
  const { limit, windowSeconds } = BYOK_RATE_LIMITS[bucket];
  try {
    const { data, error } = await admin.rpc("consume_byok_rate_limit", {
      p_user_id: userId,
      p_bucket: bucket,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) {
      console.error("consume_byok_rate_limit RPC failed; denying (fail closed):", error.message);
      return { allowed: false, unavailable: true };
    }
    return data ? { allowed: true } : { allowed: false };
  } catch (err) {
    console.error("consume_byok_rate_limit threw; denying (fail closed):", err);
    return { allowed: false, unavailable: true };
  }
}

/**
 * Skips the quota for genuine BYOK requests (decided server-side), otherwise consumes 1 action.
 * Returns null if allowed, 429 if the quota is exceeded, 503 if the quota check is unavailable.
 */
export async function enforceDailyQuota(
  admin: SupabaseClient,
  userId: string,
  corsHeaders: Record<string, string>,
  options: {
    isByok: boolean;
    errorMessage?: string;
  },
): Promise<Response | null> {
  if (options.isByok) return null;

  const quota = await consumeDailyQuota(admin, userId, 1);
  if (quota.allowed) return null;

  if (quota.unavailable) {
    return new Response(
      JSON.stringify({
        error: "Usage limits are temporarily unavailable. Please retry in a minute.",
        code: "QUOTA_UNAVAILABLE",
        retryable: true,
      }),
      { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  return new Response(
    JSON.stringify({
      error:
        options.errorMessage ||
        "Daily free generation limit reached. Upgrade to Scholar Pass or add your own Groq API key in Settings.",
      quotaExceeded: true,
      code: "QUOTA_EXCEEDED",
    }),
    { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

/**
 * Read-only check of how many logged actions a user has made today for a feature.
 * Fails closed (allowed: false) if the usage log cannot be read.
 */
export async function checkDailyQuota(
  admin: SupabaseClient,
  userId: string,
  feature: string = "chat",
  maxDaily: number = 25,
): Promise<{ allowed: boolean; used: number; remaining: number }> {
  try {
    const todayUtc = new Date();
    todayUtc.setUTCHours(0, 0, 0, 0);

    const { count, error } = await admin
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("feature", feature)
      .gte("created_at", todayUtc.toISOString())
      .neq("status", "failed");

    if (error) {
      console.error("Quota check error; denying (fail closed):", error);
      return { allowed: false, used: 0, remaining: 0 };
    }

    const used = count ?? 0;
    return { allowed: used < maxDaily, used, remaining: Math.max(0, maxDaily - used) };
  } catch (err) {
    console.error("checkDailyQuota threw; denying (fail closed):", err);
    return { allowed: false, used: 0, remaining: 0 };
  }
}
