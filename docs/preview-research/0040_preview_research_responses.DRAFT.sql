-- 0040 preview research responses — DRAFT. DO NOT APPLY.
--
-- This file is intentionally outside supabase/migrations/.
-- The live Supabase project is shared by preview and production and holds
-- student practice data. Applying this statement would be a production schema
-- change on that project. It has not been applied.
--
-- The running preview backend stores anonymous responses in a local file and
-- refuses to call Supabase. Keep this draft until a separate database is
-- approved. Do not rename it into supabase/migrations/ without that approval.
--
-- Shape, if that approval ever happens:
--   no user id, no email column, no school column, no foreign key
--   RLS enabled, no policy, anon and authenticated have no privileges
--   service role would be the only writer, and only from a non-production process

-- DO NOT APPLY to the live student project.

create table if not exists public.preview_research_responses (
  id uuid primary key default gen_random_uuid(),
  survey_id text not null check (survey_id = 'practice-flow'),
  consent_version text not null check (consent_version = '2026-12-04.preview.1'),
  locale text not null check (locale in ('zh', 'en')),
  answers jsonb not null,
  note_redacted boolean not null default false,
  created_at timestamptz not null default now(),
  constraint preview_research_answers_shape check (
    jsonb_typeof(answers) = 'object'
    and octet_length(answers::text) <= 8192
    and not jsonb_exists_any(answers, array[
      'user_id', 'userId', 'userid', 'uid', 'sub',
      'ip', 'ip_address', 'ipAddress',
      'email', 'email_address',
      'cookie', 'cookies',
      'authorization', 'auth',
      'user_agent', 'userAgent',
      'phone', 'session', 'session_id', 'sessionId',
      'token', 'password', 'name', 'school', 'school_name'
    ])
  )
);

alter table public.preview_research_responses enable row level security;

revoke all on table public.preview_research_responses from public;
revoke all on table public.preview_research_responses from anon, authenticated;

-- No CREATE POLICY. No GRANT. No reference to auth.users or student tables.
