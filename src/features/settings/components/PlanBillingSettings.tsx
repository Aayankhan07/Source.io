"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { accountKeys } from "@/lib/queryKeys";
import { SCHOLAR_CHECKOUT_BASE, openScholarCheckout } from "../checkout";
import { useQuery } from "@tanstack/react-query";
import { Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLANS, type PlanLimits } from "@/lib/plans";
import { SettingsSection } from "./SettingsSection";


interface PlanBillingSettingsProps {
  onSwitchToModelsTab?: () => void;
}

export default function PlanBillingSettings({ onSwitchToModelsTab }: PlanBillingSettingsProps) {
  const { user } = useAuth();
  const [timeUntilReset, setTimeUntilReset] = useState<string>("");

  // Live countdown to 00:00 UTC daily quota reset
  useEffect(() => {
    function updateCountdown() {
      const now = new Date();
      const nextUtcMidnight = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
        0, 0, 0, 0
      ));
      const diffMs = nextUtcMidnight.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      setTimeUntilReset(
        `${hours}h ${minutes}m`
      );
    }
    updateCountdown();
    const interval = setInterval(updateCountdown, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Fetch user subscription tier & quotas from Supabase
  const { data: userProfile } = useQuery({
    queryKey: accountKeys.profileQuotas(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("tier, daily_quota_limit, daily_tts_quota_limit")
        .eq("user_id", user!.id)
        .maybeSingle();
      return data;
    },
  });

  const isScholarPass = userProfile?.tier === "pro";
  const dailyQuota = userProfile?.daily_quota_limit ?? (isScholarPass ? PLANS.scholar.dailyActions : PLANS.free.dailyActions);
  const dailyTtsQuota = userProfile?.daily_tts_quota_limit ?? (isScholarPass ? PLANS.scholar.dailyAudioRenders : PLANS.free.dailyAudioRenders);


  const usage = [
    { label: "AI actions", value: `${dailyQuota} a day` },
    { label: "Podcast audio", value: `${dailyTtsQuota} a day` },
    { label: "Resets in", value: timeUntilReset || "…" },
  ];

  return (
    <div className="space-y-5">
      <SettingsSection
        title={isScholarPass ? "You're on Scholar Pass" : "You're on the Free plan"}
        description={isScholarPass ? "Thank you for supporting Source.io." : "No card needed, and it doesn't expire."}
        action={
          isScholarPass ? (
            <Button asChild>
              <a href="https://sourceio.lemonsqueezy.com/billing" target="_blank" rel="noreferrer">
                Manage subscription
                <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          ) : undefined
        }
      >
        <dl className="grid sm:grid-cols-3 gap-y-4 border-t border-border pt-5">
          {usage.map((u) => (
            <div key={u.label}>
              <dt className="text-sm text-muted-foreground">{u.label}</dt>
              <dd className="text-lg font-medium mt-0.5">{u.value}</dd>
            </div>
          ))}
        </dl>
      </SettingsSection>

      <div className="grid md:grid-cols-2 gap-5">
        <PlanCard plan={PLANS.free} current={!isScholarPass} note="For regular coursework." />
        <PlanCard plan={PLANS.scholar} current={isScholarPass} note="For heavy semesters and exam season. Cancel any time; 7-day money-back guarantee.">
          {!isScholarPass && (
            <Button asChild hierarchy="primary" size="xl" className="w-full">
              <a
                href={SCHOLAR_CHECKOUT_BASE}
                onClick={(e) => openScholarCheckout(user, "billing_plan_card", e)}
                target="_blank"
                rel="noreferrer"
              >
                Get Scholar Pass
                <ExternalLink aria-hidden="true" />
              </a>
            </Button>
          )}
        </PlanCard>
      </div>

      <SettingsSection
        title="Or use your own AI key"
        description={`Add a Groq, Gemini or OpenAI key and anything generated with it has no daily limit. Documents can be up to ${PLANS.byok.pagesPerDocument} pages.`}
        action={onSwitchToModelsTab && <Button onClick={onSwitchToModelsTab}>Add a key</Button>}
      >
        <p className="text-sm text-muted-foreground">
          Payments are handled by Lemon Squeezy. <Link href="/#faq" className="underline">Billing questions</Link> or{" "}
          <Link href="/#pricing" className="underline">compare plans</Link>.
        </p>
      </SettingsSection>
    </div>
  );
}

function PlanCard({
  plan,
  current,
  note,
  children,
}: {
  plan: PlanLimits;
  current: boolean;
  note: string;
  children?: ReactNode;
}) {
  const facts = [
    `${plan.dailyActions} AI actions a day`,
    `${plan.dailyAudioRenders} podcast episodes a day`,
    `${plan.documents} documents, up to ${plan.pagesPerDocument} pages each`,
    `Files up to ${plan.uploadMb} MB`,
  ];
  return (
    <section className="rounded-2xl bg-card shadow-soft border border-border p-5 sm:p-7 flex flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl">{plan.name}</h2>
        {current && <span className="text-sm text-muted-foreground">Your plan</span>}
      </div>
      <p className="mt-2">
        <span className="font-display text-3xl font-semibold">${plan.priceMonthlyUsd}</span>
        {plan.priceMonthlyUsd > 0 && <span className="text-sm text-muted-foreground"> a month</span>}
      </p>
      <p className="text-sm text-muted-foreground mt-2">{note}</p>
      <ul className="mt-5 mb-6 space-y-2.5 text-sm">
        {facts.map((f) => (
          <li key={f} className="flex gap-2.5">
            <Check className="size-4 mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </section>
  );
}
