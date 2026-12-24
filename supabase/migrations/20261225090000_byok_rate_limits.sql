-- ============================================================================
-- Migration: 20261225090000_byok_rate_limits.sql
-- Purpose: requests that run on a user's own API key skip the daily quota (chat, podcast
-- scripts, podcast audio, transcription). This adds a short-window abuse guard for them.
--
-- Contents:
--   1. byok_rate_limits: one counter row per (user, bucket).
--   2. consume_byok_rate_limit(): atomic fixed-window check, service_role only.
--   3. Price row for OpenAI Whisper, which is only ever called with a user's own key.
--
-- Apply this BEFORE deploying the chat, generate_podcast, podcast_audio and ingest functions:
-- they fail closed (503) for own-key requests while the function is missing.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.byok_rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bucket text NOT NULL CHECK (char_length(bucket) BETWEEN 1 AND 40),
  window_start timestamptz NOT NULL DEFAULT now(),
  used integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, bucket)
);

ALTER TABLE public.byok_rate_limits ENABLE ROW LEVEL SECURITY;
-- No policies and no grants: only the service role reads or writes the counters.
REVOKE ALL ON public.byok_rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.byok_rate_limits TO service_role;

-- Counts one request. Returns true when it fits in the current window, false when the user
-- already made p_limit requests in this bucket within p_window_seconds.
CREATE OR REPLACE FUNCTION public.consume_byok_rate_limit(
  p_user_id uuid,
  p_bucket text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_allowed boolean;
BEGIN
  IF p_limit <= 0 OR p_window_seconds <= 0 THEN
    RAISE EXCEPTION 'Rate limit and window must be positive';
  END IF;

  INSERT INTO public.byok_rate_limits AS r (user_id, bucket, window_start, used)
  VALUES (p_user_id, p_bucket, now(), 1)
  ON CONFLICT (user_id, bucket) DO UPDATE
  SET
    used = CASE
      WHEN r.window_start <= now() - make_interval(secs => p_window_seconds) THEN 1
      ELSE r.used + 1
    END,
    window_start = CASE
      WHEN r.window_start <= now() - make_interval(secs => p_window_seconds) THEN now()
      ELSE r.window_start
    END
  WHERE r.window_start <= now() - make_interval(secs => p_window_seconds)
     OR r.used < p_limit
  RETURNING true INTO v_allowed;

  RETURN coalesce(v_allowed, false);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.consume_byok_rate_limit(uuid, text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_byok_rate_limit(uuid, text, integer, integer) TO service_role;

-- The user pays for this model, so it is excluded from platform cost.
INSERT INTO public.ai_model_prices
  (provider, model, input_usd_per_mtok, output_usd_per_mtok, usd_per_audio_hour, platform_paid,
   effective_from, verified, source_url, notes)
VALUES
  ('openai', 'whisper-1', 0, 0, NULL, false, '2026-01-01', false,
   'https://openai.com/api/pricing', 'BYOK only, not a platform cost')
ON CONFLICT (provider, model, effective_from) DO NOTHING;
