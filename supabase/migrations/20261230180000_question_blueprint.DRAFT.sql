-- NOT APPLIED
-- DRAFT for owner review only. Do not run. Do not apply to production.
-- Gap-repair scaffolding 2026-12-30: optional blueprint labels on questions.data.
-- Live questions without these fields must keep working.

-- Proposed shape (jsonb keys inside public.questions.data, not a new table):
--   blueprint.task_form
--   blueprint.material_type
--   blueprint.material_dependency
--   blueprint.modality
--   blueprint.compulsory_optional
--   blueprint.paper / component / section
--   blueprint.concept_diagnosis_only
--
-- This draft does not change RLS, auth, payment, or published flags.

-- Example forward statement (NOT APPLIED):
-- ALTER TABLE public.questions
--   ADD COLUMN IF NOT EXISTS blueprint_backfill_status text
--   CHECK (blueprint_backfill_status IS NULL OR blueprint_backfill_status IN ('missing', 'complete'));

-- Rollback notes:
-- 1. If the unused column above were ever applied, drop it:
--    ALTER TABLE public.questions DROP COLUMN IF EXISTS blueprint_backfill_status;
-- 2. Blueprint keys inside data jsonb can be ignored by readers; no rewrite of
--    question stems, answers, or counts is part of rollback.
-- 3. Do not delete question rows as part of rollback.

-- Egress impact estimate method (do not run against production from this agent):
-- 1. Count published rows: SELECT count(*) FROM public.questions WHERE published = true;
-- 2. Measure current payload: SELECT avg(pg_column_size(data)) FROM public.questions;
-- 3. After a local fixture backfill on a scratch copy, remeasure avg(pg_column_size(data)).
-- 4. Extra egress per full-subject download ≈ row_count × delta_bytes.
-- 5. Compare with the existing IndexedDB version check path; do not add a second full-bank fetch.
-- 6. Cap any later snapshot work at the owner egress limit. This draft itself moves 0 bytes.

-- Status: NOT APPLIED
