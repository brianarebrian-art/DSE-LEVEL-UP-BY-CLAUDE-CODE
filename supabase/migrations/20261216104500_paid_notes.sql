-- Paid notes: orders, entitlements, file index, private bucket.
--
-- Matches the schema already created in the DSE-LEVEL-UP Supabase project
-- (2026-12-14) so this file is safe to run against it: every statement is
-- idempotent (IF NOT EXISTS / ON CONFLICT DO NOTHING) and nothing is
-- dropped except policies, which are recreated identically.
--
-- Additions versus the already-created tables, all applied below:
-- notes_orders.stripe_payment_intent_id (refund lookup), per-subject
-- entitlement ('both' language, unique per order+subject) and
-- 'partially_refunded' order status for per-subject refunds. Apply this
-- migration before enabling PAID_NOTES_ENABLED.
--
-- Paid content itself never enters the repo or this migration; files live
-- only in the private paid-notes bucket, uploaded by the upload script.

-- ---------------------------------------------------------------- Bucket

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'paid-notes',
  'paid-notes',
  false,
  52428800, -- 50MB
  array['text/html', 'application/pdf']
)
on conflict (id) do nothing;
-- No storage policies are created: anon/authenticated cannot read objects
-- through the Storage API. Only the service role (server routes) can,
-- and students only receive watermarked bytes streamed by the server route.

-- ---------------------------------------------------------------- Orders

create table if not exists public.notes_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, -- auth.users.id; no FK, same as print tables
  stripe_event_id text not null unique, -- webhook idempotency
  stripe_session_id text,
  stripe_payment_intent_id text,
  pack text not null check (pack in ('single', 'three')),
  amount_cents int not null check (amount_cents in (3900, 9900)),
  currency text not null default 'hkd' check (currency = 'hkd'),
  status text not null default 'paid'
    check (status in ('paid', 'partially_refunded', 'refunded', 'disputed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.notes_orders
  add column if not exists stripe_payment_intent_id text,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists notes_orders_user_idx
  on public.notes_orders (user_id, created_at desc);
create unique index if not exists notes_orders_session_uidx
  on public.notes_orders (stripe_session_id)
  where stripe_session_id is not null;
create index if not exists notes_orders_payment_intent_idx
  on public.notes_orders (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

-- ----------------------------------------------------------- Entitlements

create table if not exists public.notes_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  order_id uuid not null references public.notes_orders (id),
  subject text not null,
  -- Entitlement is per subject: 'both' = bilingual subject, Chinese and
  -- English editions included; 'zh'/'en' = single-language subject.
  language text not null check (language in ('zh', 'en', 'both')),
  version text not null,
  expires_at timestamptz not null, -- 12-month re-download window
  revoked_at timestamptz, -- set on refund of this subject; download checks this
  download_count int not null default 0 check (download_count >= 0),
  created_at timestamptz not null default now(),
  unique (order_id, subject)
);

-- Amendment for the tables created 2026-12-14 (per-subject entitlement,
-- per-subject refunds). Idempotent; safe on a fresh database too.
alter table public.notes_orders
  drop constraint if exists notes_orders_status_check;
alter table public.notes_orders
  add constraint notes_orders_status_check
  check (status in ('paid', 'partially_refunded', 'refunded', 'disputed'));
alter table public.notes_entitlements
  drop constraint if exists notes_entitlements_language_check;
alter table public.notes_entitlements
  add constraint notes_entitlements_language_check
  check (language in ('zh', 'en', 'both'));
alter table public.notes_entitlements
  drop constraint if exists notes_entitlements_order_id_subject_language_key;
create unique index if not exists notes_entitlements_order_subject_uidx
  on public.notes_entitlements (order_id, subject);

create index if not exists notes_entitlements_user_idx
  on public.notes_entitlements (user_id, subject, language)
  where revoked_at is null;

-- ------------------------------------------------------------------ Files

-- One row per topic file (550 files: 25 subjects, zh 270 / en 280), not
-- one row per subject. object_key is hash-derived and unguessable; it is
-- never returned to a browser.
create table if not exists public.notes_files (
  id uuid primary key default gen_random_uuid(),
  note_id text not null,
  subject text not null,
  topic text not null,
  language text not null check (language in ('zh', 'en')),
  version text not null,
  object_key text not null unique,
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  content_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  is_preview boolean not null default false,
  created_at timestamptz not null default now(),
  unique (note_id, version, is_preview)
);

create index if not exists notes_files_subject_idx
  on public.notes_files (subject, language, version)
  where is_preview = false;

-- ------------------------------------------------------------ RLS / grants

alter table public.notes_orders enable row level security;
alter table public.notes_entitlements enable row level security;
alter table public.notes_files enable row level security;

-- Students may read their own orders/entitlements. All writes go through
-- the service role (webhook). notes_files has no student policy at all.
drop policy if exists "own orders read" on public.notes_orders;
create policy "own orders read" on public.notes_orders
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "own entitlements read" on public.notes_entitlements;
create policy "own entitlements read" on public.notes_entitlements
  for select to authenticated using (auth.uid() = user_id);

revoke all on public.notes_orders from anon, authenticated;
revoke all on public.notes_entitlements from anon, authenticated;
revoke all on public.notes_files from anon, authenticated;

grant select on public.notes_orders to authenticated;
grant select on public.notes_entitlements to authenticated;
-- No grant on notes_files for anon/authenticated.

grant all on public.notes_orders to service_role;
grant all on public.notes_entitlements to service_role;
grant all on public.notes_files to service_role;
