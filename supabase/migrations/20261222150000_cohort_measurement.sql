-- 20261222150000 —— 方案 B 完整 cohort 量度
--
-- 目的：人數版完成率 + 首次完成後 7 日練習回訪率。
-- 資料最小化：cohort_key 係 server 用 COHORT_HASH_SECRET 做 HMAC-SHA256(user_id)。
-- 唔存 user_id、電郵、答案、成績、IP、裝置指紋、精確時間、科目。
-- cohort_key 仍然係個人資料（server 可重算），所以：
--   * 只喺用戶同意現行私隱版本後先寫（app/api/practice-count/route.ts 把關）
--   * 刪帳號要刪（app/api/account/delete/route.ts 用同一 secret 重算鍵刪除）
--   * 保留期 30 日，expires_on 到期由 cleanup_practice_cohort() 刪除
-- RLS 開啟，anon/authenticated 無任何權限，只經 service role RPC。

-- 1) practice_counts 分開完整練習同只做 1 題。
alter table public.practice_counts
  add column if not exists mode text not null default 'full'
  check (mode in ('full', 'just_one'));

alter table public.practice_counts
  drop constraint if exists practice_counts_pkey;
alter table public.practice_counts
  add primary key (day, subject, event, from_result, mode);

drop function if exists public.bump_practice_count(text, text, boolean, integer);

create or replace function public.bump_practice_count(
  p_subject     text,
  p_event       text,
  p_from_result boolean,
  p_answered    integer,
  p_mode        text
) returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.practice_counts as c (day, subject, event, from_result, mode, sessions, answered)
  values (
    (now() at time zone 'Asia/Hong_Kong')::date,
    p_subject, p_event, p_from_result,
    case when p_mode = 'just_one' then 'just_one' else 'full' end,
    1, greatest(0, least(p_answered, 100))
  )
  on conflict (day, subject, event, from_result, mode)
  do update set sessions = c.sessions + 1, answered = c.answered + excluded.answered;
$$;

revoke all on function public.bump_practice_count(text, text, boolean, integer, text)
  from public, anon, authenticated;
grant execute on function public.bump_practice_count(text, text, boolean, integer, text)
  to service_role;

-- 2) Cohort 表：一人一行，只存日期同是否回訪。
create table if not exists public.practice_cohort (
  cohort_key          text primary key check (cohort_key ~ '^[0-9a-f]{64}$'),
  first_started_day   date,
  first_completed_day date,
  returned_within_7d  boolean not null default false,
  expires_on          date not null,
  check (first_started_day is not null or first_completed_day is not null)
);

alter table public.practice_cohort enable row level security;
revoke all on table public.practice_cohort from anon, authenticated;

create or replace function public.record_practice_cohort(
  p_cohort_key text,
  p_event      text,
  p_day        date
) returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.practice_cohort as c (
    cohort_key, first_started_day, first_completed_day, returned_within_7d, expires_on
  ) values (
    p_cohort_key,
    case when p_event = 'started' then p_day end,
    case when p_event = 'completed' then p_day end,
    false,
    p_day + 30
  )
  on conflict (cohort_key) do update set
    first_started_day = coalesce(c.first_started_day,
      case when p_event = 'started' then p_day end),
    first_completed_day = coalesce(c.first_completed_day,
      case when p_event = 'completed' then p_day end),
    returned_within_7d = c.returned_within_7d or (
      c.first_completed_day is not null
      and p_day > c.first_completed_day
      and p_day <= c.first_completed_day + 7
    );
$$;

revoke all on function public.record_practice_cohort(text, text, date)
  from public, anon, authenticated;
grant execute on function public.record_practice_cohort(text, text, date)
  to service_role;

-- 3) 保留期清理。由現有 Vercel cron（/api/cron/exam-day-nudge，CRON_SECRET 把關）每日呼叫。
create or replace function public.cleanup_practice_cohort()
returns integer
language sql
security invoker
set search_path = public
as $$
  with deleted as (
    delete from public.practice_cohort
    where expires_on < (now() at time zone 'Asia/Hong_Kong')::date
    returning 1
  )
  select count(*)::integer from deleted;
$$;

revoke all on function public.cleanup_practice_cohort() from public, anon, authenticated;
grant execute on function public.cleanup_practice_cohort() to service_role;

-- 4) 每週聚合：只回總數，唔回個人行。
create or replace function public.cohort_weekly_aggregate(
  p_week_start date,
  p_week_end   date,
  p_today      date
) returns jsonb
language sql
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'full_started_sessions', coalesce((select sum(sessions) from public.practice_counts
      where day between p_week_start and p_week_end and event = 'started' and mode = 'full'), 0),
    'full_completed_sessions', coalesce((select sum(sessions) from public.practice_counts
      where day between p_week_start and p_week_end and event = 'completed' and mode = 'full'), 0),
    'just_one_started_sessions', coalesce((select sum(sessions) from public.practice_counts
      where day between p_week_start and p_week_end and event = 'started' and mode = 'just_one'), 0),
    'just_one_completed_sessions', coalesce((select sum(sessions) from public.practice_counts
      where day between p_week_start and p_week_end and event = 'completed' and mode = 'just_one'), 0),
    'started_people', (select count(*) from public.practice_cohort
      where first_started_day between p_week_start and p_week_end),
    'completed_people', (select count(*) from public.practice_cohort
      where first_started_day between p_week_start and p_week_end
        and first_completed_day is not null),
    'matured_cohort', (select count(*) from public.practice_cohort
      where first_completed_day between p_week_start and p_week_end
        and first_completed_day + 7 <= p_today),
    'returned_within_7d', (select count(*) from public.practice_cohort
      where first_completed_day between p_week_start and p_week_end
        and first_completed_day + 7 <= p_today
        and returned_within_7d)
  );
$$;

revoke all on function public.cohort_weekly_aggregate(date, date, date)
  from public, anon, authenticated;
grant execute on function public.cohort_weekly_aggregate(date, date, date)
  to service_role;
