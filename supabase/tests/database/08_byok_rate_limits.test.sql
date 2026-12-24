-- pgTAP: abuse guard for requests that run on a user's own API key.
-- Run with `supabase test db` (needs a local Supabase stack).
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;

SELECT plan(9);

INSERT INTO auth.users (id, instance_id, aud, role, email, raw_user_meta_data)
VALUES
  ('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rate-a@test.local', '{}'::jsonb),
  ('bbbbbbbb-0008-4bbb-8bbb-bbbbbbbbbbbb', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rate-b@test.local', '{}'::jsonb);

SELECT ok(public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'chat', 2, 60), 'first request is allowed');
SELECT ok(public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'chat', 2, 60), 'second request is allowed');
SELECT ok(NOT public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'chat', 2, 60), 'third request in the window is denied');
SELECT ok(public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'podcast', 2, 60), 'buckets are counted separately');
SELECT ok(public.consume_byok_rate_limit('bbbbbbbb-0008-4bbb-8bbb-bbbbbbbbbbbb', 'chat', 2, 60), 'users are counted separately');

UPDATE public.byok_rate_limits SET window_start = now() - interval '61 seconds'
WHERE user_id = 'aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa' AND bucket = 'chat';
SELECT ok(public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'chat', 2, 60), 'a new window allows requests again');
SELECT is(
  (SELECT used FROM public.byok_rate_limits WHERE user_id = 'aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa' AND bucket = 'chat'),
  1, 'the counter restarts with the new window'
);

SET LOCAL role authenticated;
SELECT throws_ok(
  $$ SELECT public.consume_byok_rate_limit('aaaaaaaa-0008-4aaa-8aaa-aaaaaaaaaaaa', 'chat', 2, 60) $$,
  '42501', NULL, 'signed-in users cannot call the function'
);
SELECT throws_ok(
  $$ SELECT * FROM public.byok_rate_limits $$,
  '42501', NULL, 'signed-in users cannot read the counters'
);

SELECT * FROM finish();
ROLLBACK;
