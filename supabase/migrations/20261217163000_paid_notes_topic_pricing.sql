-- Paid notes pricing change (2026-12-17): HK$39 per topic,
-- HK$99 for 3 topics, replacing HK$39 per subject / HK$99 for 3 subjects.
--
-- Entitlement moves from per-subject to per-topic. Amounts and pack
-- codes ('single' = 1 topic, 'three' = 3 topics) are unchanged, so
-- notes_orders needs no change.
--
-- DO NOT apply without founder approval. Apply BEFORE deploying the
-- matching code: the code selects notes_entitlements.topic and upserts
-- on (order_id, subject, topic). Tester-only sales stay closed until
-- the separate 2027-01-01 launch approval.
--
-- Existing rows: notes_entitlements was empty when this was written
-- (0 orders, 0 entitlements, checked read-only 2026-12-17). Any legacy
-- whole-subject row keeps topic = null and the code treats it as
-- covering every topic of that subject, so no purchase is narrowed.

-- ----------------------------------------------------------- Entitlements

alter table public.notes_entitlements
  add column if not exists topic text;

-- Topic slugs match notes_files.topic (e.g. 'quadratic_equations').
alter table public.notes_entitlements
  drop constraint if exists notes_entitlements_topic_check;
alter table public.notes_entitlements
  add constraint notes_entitlements_topic_check
  check (topic is null or topic ~ '^[a-z0-9][a-z0-9_-]{0,79}$');

-- One entitlement per topic within an order (grant upsert target).
-- The old per-subject unique index must go: a three-pack may now hold
-- three topics of the same subject.
drop index if exists public.notes_entitlements_order_subject_uidx;
alter table public.notes_entitlements
  drop constraint if exists notes_entitlements_order_id_subject_key;
create unique index if not exists notes_entitlements_order_subject_topic_uidx
  on public.notes_entitlements (order_id, subject, topic);

create index if not exists notes_entitlements_user_topic_idx
  on public.notes_entitlements (user_id, subject, topic)
  where revoked_at is null;

comment on column public.notes_entitlements.topic is
  'Topic slug bought; null only on legacy whole-subject rows.';

-- ------------------------------------------------------------------ Files

-- Optional page count shown on the sales page when registered.
-- Backfill from the upload manifest after applying; null hides it.
alter table public.notes_files
  add column if not exists page_count int
  check (page_count is null or page_count > 0);

comment on column public.notes_files.page_count is
  'PDF page count for display; null until backfilled.';
