-- DSE Level Up Mock Exam MVP
-- This is an isolated schema namespace by table prefix; no legacy tables are altered.
-- All timestamps are timestamptz (UTC storage). Service-only answer keys stay off the client.

create extension if not exists pgcrypto;

create or replace function public.mock_exam_is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

create table if not exists public.mock_exam_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '考生',
  email text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (char_length(display_name) between 1 and 60)
);

create table if not exists public.mock_exam_subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_]{2,40}$'),
  name_zh text not null,
  name_en text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_exam_papers (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.mock_exam_subjects(id) on delete restrict,
  paper_code text not null unique check (paper_code ~ '^[A-Z0-9_]{2,50}$'),
  title_zh text not null,
  framework_version text not null,
  total_questions integer not null check (total_questions between 1 and 200),
  duration_minutes integer not null check (duration_minutes between 1 and 600),
  section_rules jsonb not null check (jsonb_typeof(section_rules) = 'object'),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mock_exam_paper_versions (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.mock_exam_papers(id) on delete restrict,
  version_label text not null,
  rules_snapshot jsonb not null check (jsonb_typeof(rules_snapshot) = 'object'),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (paper_id, version_label)
);

create table if not exists public.mock_exam_topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.mock_exam_subjects(id) on delete restrict,
  code text not null,
  name_zh text not null,
  name_en text not null,
  parent_topic_id uuid references public.mock_exam_topics(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (subject_id, code)
);

create table if not exists public.mock_exam_questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.mock_exam_subjects(id) on delete restrict,
  paper_code text not null references public.mock_exam_papers(paper_code) on delete restrict,
  topic_id uuid not null references public.mock_exam_topics(id) on delete restrict,
  section text not null check (section in ('section_a','section_b','other')),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  item_type text not null default 'mc' check (item_type = 'mc'),
  score numeric(7,2) not null default 1 check (score > 0),
  question_version integer not null default 1 check (question_version > 0),
  question_text text not null,
  question_format text not null default 'text' check (question_format in ('text','latex','image')),
  question_image_url text,
  explanation text,
  source_year integer check (source_year between 1900 and 2200),
  source_exam text,
  source_url text,
  rights_status text not null default 'pending_review' check (rights_status in ('original','licensed','pending_review','restricted')),
  review_status text not null default 'draft' check (review_status in ('draft','reviewed','approved','rejected')),
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, question_version),
  check ((question_format = 'image' and question_image_url is not null) or question_format <> 'image')
);

create table if not exists public.mock_exam_question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.mock_exam_questions(id) on delete cascade,
  question_version integer not null,
  option_id text not null check (char_length(option_id) between 1 and 80),
  option_label_original text not null check (option_label_original in ('A','B','C','D')),
  option_text text not null,
  option_image_url text,
  is_correct boolean not null default false,
  created_at timestamptz not null default now(),
  unique (question_id, question_version, option_id),
  foreign key (question_id, question_version)
    references public.mock_exam_questions(id, question_version) on delete cascade
);

create unique index if not exists mock_exam_one_correct_option_per_version
  on public.mock_exam_question_options(question_id, question_version) where is_correct;

create table if not exists public.mock_exam_students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  school_name text,
  form_level text check (form_level is null or form_level in ('S4','S5','S6','other')),
  created_at timestamptz not null default now()
);

create table if not exists public.mock_exam_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  product_type text not null check (product_type in ('single_paper','subject_package')),
  subject_id uuid not null references public.mock_exam_subjects(id) on delete restrict,
  paper_code text references public.mock_exam_papers(paper_code) on delete restrict,
  package_code text,
  stripe_checkout_session_id text not null unique,
  idempotency_key text not null,
  stripe_payment_intent_id text unique,
  amount_paid integer not null check (amount_paid >= 0),
  currency text not null check (currency = 'hkd'),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  credits_remaining integer not null default 0 check (credits_remaining >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key),
  check ((product_type = 'single_paper' and paper_code is not null and package_code is null)
      or (product_type = 'subject_package' and paper_code is null and package_code is not null))
);

create table if not exists public.mock_exam_stripe_events (
  stripe_event_id text primary key,
  event_type text not null,
  status text not null default 'processing' check (status in ('processing','processed','failed')),
  attempt_count integer not null default 1 check (attempt_count > 0),
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.mock_exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  paper_id uuid not null references public.mock_exam_papers(id) on delete restrict,
  paper_version_id uuid not null references public.mock_exam_paper_versions(id) on delete restrict,
  subject_id uuid not null references public.mock_exam_subjects(id) on delete restrict,
  paper_code text not null references public.mock_exam_papers(paper_code) on delete restrict,
  paper_identifier text not null unique check (paper_identifier ~ '^DSELU-[A-Z0-9]+-[A-Z0-9]+-[0-9]{8}-[0-9A-HJ-NP-TV-Z]{6}$'),
  time_mode text not null check (time_mode in ('standard','sen_25','sen_50','custom')),
  custom_time_percent integer check (custom_time_percent is null or custom_time_percent between 100 and 300),
  planned_duration_seconds integer not null check (planned_duration_seconds between 60 and 36000),
  started_at timestamptz,
  ended_at timestamptz,
  submitted_at timestamptz,
  status text not null default 'created' check (status in ('created','in_progress','submitted','expired','graded')),
  total_score numeric(9,2),
  total_questions integer not null check (total_questions between 1 and 200),
  correct_count integer,
  wrong_count integer,
  unanswered_count integer,
  reference_band text,
  percentile numeric(5,2) check (percentile is null or percentile between 0 and 100),
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, idempotency_key),
  check ((time_mode = 'custom' and custom_time_percent is not null) or (time_mode <> 'custom' and custom_time_percent is null)),
  check (correct_count is null or correct_count between 0 and total_questions),
  check (wrong_count is null or wrong_count between 0 and total_questions),
  check (unanswered_count is null or unanswered_count between 0 and total_questions)
);

create table if not exists public.mock_exam_paper_items (
  id uuid primary key default gen_random_uuid(),
  paper_id uuid not null references public.mock_exam_papers(id) on delete restrict,
  paper_version_id uuid not null references public.mock_exam_paper_versions(id) on delete restrict,
  attempt_id uuid references public.mock_exam_attempts(id) on delete cascade,
  display_order integer not null check (display_order > 0),
  question_id uuid not null references public.mock_exam_questions(id) on delete restrict,
  question_version integer not null,
  original_option_order jsonb not null check (jsonb_typeof(original_option_order) = 'array'),
  shuffled_option_order jsonb not null check (jsonb_typeof(shuffled_option_order) = 'array'),
  correct_option_id text not null,
  correct_display_label text not null check (correct_display_label in ('A','B','C','D')),
  created_at timestamptz not null default now(),
  unique (attempt_id, display_order),
  unique (attempt_id, question_id),
  foreign key (question_id, question_version)
    references public.mock_exam_questions(id, question_version) on delete restrict,
  foreign key (question_id, question_version, correct_option_id)
    references public.mock_exam_question_options(question_id, question_version, option_id) on delete restrict
);

create table if not exists public.mock_exam_attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.mock_exam_attempts(id) on delete cascade,
  paper_item_id uuid not null references public.mock_exam_paper_items(id) on delete cascade,
  question_id uuid not null references public.mock_exam_questions(id) on delete restrict,
  question_version integer not null,
  selected_option_id text,
  selected_display_label text check (selected_display_label is null or selected_display_label in ('A','B','C','D')),
  is_correct boolean,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (attempt_id, paper_item_id),
  foreign key (question_id, question_version)
    references public.mock_exam_questions(id, question_version) on delete restrict
);

create table if not exists public.mock_exam_student_question_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.mock_exam_questions(id) on delete restrict,
  question_version integer not null,
  attempt_id uuid not null references public.mock_exam_attempts(id) on delete cascade,
  was_correct boolean,
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, question_id, question_version, attempt_id),
  foreign key (question_id, question_version)
    references public.mock_exam_questions(id, question_version) on delete restrict
);

create table if not exists public.mock_exam_topic_performance (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.mock_exam_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.mock_exam_topics(id) on delete restrict,
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null check (correct_count between 0 and total_questions),
  wrong_count integer not null check (wrong_count between 0 and total_questions),
  unanswered_count integer not null check (unanswered_count between 0 and total_questions),
  accuracy numeric(5,2) not null check (accuracy between 0 and 100),
  created_at timestamptz not null default now(),
  unique (attempt_id, topic_id),
  check (correct_count + wrong_count + unanswered_count = total_questions)
);

create table if not exists public.mock_exam_email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid references public.mock_exam_attempts(id) on delete set null,
  email_type text not null check (email_type in ('result_report','payment_receipt','welcome')),
  resend_email_id text,
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  error_message text,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_exam_omr_submissions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.mock_exam_attempts(id) on delete cascade,
  image_url text not null,
  ocr_status text not null default 'pending' check (ocr_status in ('pending','processing','completed','failed')),
  ocr_result jsonb check (ocr_result is null or jsonb_typeof(ocr_result) = 'object'),
  confidence_score numeric(5,4) check (confidence_score is null or confidence_score between 0 and 1),
  review_status text not null default 'not_required' check (review_status in ('not_required','pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create index if not exists mock_exam_questions_eligible_idx
  on public.mock_exam_questions(paper_code, section, topic_id, difficulty)
  where is_active and review_status = 'approved' and rights_status in ('original','licensed');
create index if not exists mock_exam_options_question_idx on public.mock_exam_question_options(question_id, question_version);
create index if not exists mock_exam_topics_subject_idx on public.mock_exam_topics(subject_id, parent_topic_id);
create index if not exists mock_exam_attempts_owner_idx on public.mock_exam_attempts(user_id, created_at desc);
create index if not exists mock_exam_attempts_paper_idx on public.mock_exam_attempts(paper_code, submitted_at desc) where status = 'graded';
create index if not exists mock_exam_paper_items_attempt_idx on public.mock_exam_paper_items(attempt_id, display_order);
create index if not exists mock_exam_history_lookup_idx on public.mock_exam_student_question_history(user_id, question_id, created_at desc);
create index if not exists mock_exam_topic_perf_owner_idx on public.mock_exam_topic_performance(user_id, attempt_id);
create index if not exists mock_exam_email_retry_idx on public.mock_exam_email_logs(status, created_at) where status <> 'sent';
create index if not exists mock_exam_stripe_retry_idx on public.mock_exam_stripe_events(status, updated_at) where status <> 'processed';
create index if not exists mock_exam_omr_status_idx on public.mock_exam_omr_submissions(ocr_status, review_status);

-- Updated timestamps are database generated, never supplied by the browser.
create or replace function public.mock_exam_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['mock_exam_profiles','mock_exam_papers','mock_exam_questions','mock_exam_purchases','mock_exam_stripe_events','mock_exam_attempts','mock_exam_attempt_answers'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.mock_exam_touch_updated_at()', t || '_touch_updated_at', t);
  end loop;
end $$;

-- RLS on every exposed table. Sensitive writes are restricted to server/service role.
do $$
declare t text;
begin
  foreach t in array array['mock_exam_profiles','mock_exam_subjects','mock_exam_papers','mock_exam_paper_versions','mock_exam_topics','mock_exam_questions','mock_exam_question_options','mock_exam_students','mock_exam_purchases','mock_exam_stripe_events','mock_exam_attempts','mock_exam_paper_items','mock_exam_attempt_answers','mock_exam_student_question_history','mock_exam_topic_performance','mock_exam_email_logs','mock_exam_omr_submissions'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Public catalog metadata only; question body and answer key are never directly granted.
grant select on public.mock_exam_subjects, public.mock_exam_papers, public.mock_exam_topics to authenticated;
create policy mock_exam_active_subjects_read on public.mock_exam_subjects for select to authenticated using (is_active or public.mock_exam_is_admin());
create policy mock_exam_active_papers_read on public.mock_exam_papers for select to authenticated using (is_active or public.mock_exam_is_admin());
create policy mock_exam_topics_read on public.mock_exam_topics for select to authenticated using (exists (select 1 from public.mock_exam_subjects s where s.id = subject_id and s.is_active) or public.mock_exam_is_admin());

-- Student-owned personal records. No client policies on purchase, paper items, answer keys,
-- scoring writes, email logs or OMR: those are handled by authenticated server routes only.
grant select on public.mock_exam_profiles, public.mock_exam_students, public.mock_exam_attempts, public.mock_exam_attempt_answers, public.mock_exam_topic_performance to authenticated;
create policy mock_exam_profiles_owner_read on public.mock_exam_profiles for select to authenticated using (id = (select auth.uid()) or public.mock_exam_is_admin());
create policy mock_exam_profiles_owner_update on public.mock_exam_profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy mock_exam_students_owner_read on public.mock_exam_students for select to authenticated using (user_id = (select auth.uid()) or public.mock_exam_is_admin());
create policy mock_exam_attempts_owner_read on public.mock_exam_attempts for select to authenticated using (user_id = (select auth.uid()) or public.mock_exam_is_admin());
create policy mock_exam_answers_owner_read on public.mock_exam_attempt_answers for select to authenticated using (exists (select 1 from public.mock_exam_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())) or public.mock_exam_is_admin());
create policy mock_exam_topic_performance_owner_read on public.mock_exam_topic_performance for select to authenticated using (user_id = (select auth.uid()) or public.mock_exam_is_admin());

-- No student DELETE on financial or exam records. Retention/deletion is performed through
-- an audited server-side privacy workflow which also anonymizes transactional identifiers.
revoke all on public.mock_exam_question_options, public.mock_exam_questions,
  public.mock_exam_purchases, public.mock_exam_paper_versions, public.mock_exam_paper_items,
  public.mock_exam_student_question_history, public.mock_exam_email_logs,
  public.mock_exam_omr_submissions from anon, authenticated;
revoke insert, update, delete on public.mock_exam_profiles, public.mock_exam_students,
  public.mock_exam_attempts, public.mock_exam_attempt_answers,
  public.mock_exam_topic_performance from anon, authenticated;

grant all on public.mock_exam_profiles, public.mock_exam_subjects, public.mock_exam_papers,
  public.mock_exam_paper_versions, public.mock_exam_topics, public.mock_exam_questions,
  public.mock_exam_question_options, public.mock_exam_students, public.mock_exam_purchases,
  public.mock_exam_stripe_events,
  public.mock_exam_attempts, public.mock_exam_paper_items, public.mock_exam_attempt_answers,
  public.mock_exam_student_question_history, public.mock_exam_topic_performance,
  public.mock_exam_email_logs, public.mock_exam_omr_submissions to service_role;
grant execute on function public.mock_exam_touch_updated_at() to service_role;
