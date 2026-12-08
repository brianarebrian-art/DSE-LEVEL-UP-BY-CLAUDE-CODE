-- 0041_qbank_v2_published_and_private_reviews.sql
-- Additive DDL for v2 A-grade published question bank & private independent review audit.
-- Enforces two independent security layers:
--   1) Explicit REVOKE of all writes from public/anon/authenticated; SELECT-only on public.questions.
--   2) RLS policy requiring published = true AND grade = 'A' for student reads.
--   3) Private schema qbank_private (drafts + independent non-author reviews) strictly service_role only.

create table if not exists public.questions (
  id               text primary key,
  subject          text not null,
  topic            text not null,
  type             text not null check (type in ('mc', 'text', 'long')),
  difficulty       text not null check (difficulty in ('easy', 'medium', 'hard')),
  grade            text not null check (grade = 'A'),
  published        boolean not null default false,
  pipeline_version text not null default 'v2',
  data             jsonb not null check (jsonb_typeof(data) = 'object'),
  synced_at        timestamptz not null default now()
);

create index if not exists questions_subject_idx         on public.questions (subject);
create index if not exists questions_subject_type_idx    on public.questions (subject, type);
create index if not exists questions_subject_topic_idx   on public.questions (subject, topic);
create index if not exists questions_published_grade_idx on public.questions (subject, published, grade);

alter table public.questions enable row level security;

revoke all on public.questions from public, anon, authenticated;
grant select on public.questions to anon, authenticated;
grant all on public.questions to service_role;

drop policy if exists "questions_public_read" on public.questions;
create policy "questions_public_read"
  on public.questions for select
  to anon, authenticated
  using (published = true and grade = 'A');

drop policy if exists "questions_service_all" on public.questions;
create policy "questions_service_all"
  on public.questions for all
  to service_role
  using (true)
  with check (true);

alter table qbank_private.question_drafts
  add column if not exists question_id text,
  add column if not exists topic text,
  add column if not exists question_type text,
  add column if not exists revision_round int not null default 0,
  add column if not exists created_agent_batch_id text,
  add column if not exists pipeline_version text not null default 'v2';

create index if not exists question_drafts_qid_idx on qbank_private.question_drafts (question_id);
create index if not exists question_drafts_subj_topic_idx on qbank_private.question_drafts (subject, topic);

create table if not exists qbank_private.question_reviews (
  review_id               uuid primary key default gen_random_uuid(),
  question_id             text not null,
  subject                 text not null,
  topic                   text not null,
  revision_round          int not null default 0,
  author_agent_batch_id   text not null,
  reviewer_agent_batch_id text not null check (reviewer_agent_batch_id <> author_agent_batch_id),
  difficulty_design       int not null check (difficulty_design between 0 and 40),
  answer_correctness      int not null check (answer_correctness between 0 and 20),
  paper_syllabus_fit      int not null check (paper_syllabus_fit between 0 and 15),
  clarity_fairness        int not null check (clarity_fairness between 0 and 15),
  provenance_rights       int not null check (provenance_rights between 0 and 10),
  total_score             int not null check (total_score = difficulty_design + answer_correctness + paper_syllabus_fit + clarity_fairness + provenance_rights),
  grade                   text not null check (grade in ('A', 'B', 'C')),
  hard_gates              jsonb not null default '{}'::jsonb,
  independent_check       text not null,
  issues                  jsonb not null default '[]'::jsonb,
  created_at              timestamptz not null default now()
);

create index if not exists question_reviews_qid_idx on qbank_private.question_reviews (question_id);
create index if not exists question_reviews_subj_topic_grade_idx on qbank_private.question_reviews (subject, topic, grade);

alter table qbank_private.question_reviews enable row level security;
revoke all on schema qbank_private from public, anon, authenticated;
revoke all on qbank_private.question_drafts from public, anon, authenticated;
revoke all on qbank_private.question_reviews from public, anon, authenticated;
grant usage on schema qbank_private to service_role;
grant all on qbank_private.question_drafts to service_role;
grant all on qbank_private.question_reviews to service_role;

drop policy if exists "question_reviews_service_all" on qbank_private.question_reviews;
create policy "question_reviews_service_all"
  on qbank_private.question_reviews for all
  to service_role
  using (true)
  with check (true);
