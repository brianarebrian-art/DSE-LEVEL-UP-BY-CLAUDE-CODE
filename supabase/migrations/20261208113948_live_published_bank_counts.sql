-- Single MVCC snapshot; scalar JSON, not a truncated PostgREST result set.
create function public.live_bank_count_groups() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_array(g.subject,g.topic,g.type,g.difficulty,g.n)), '[]'::jsonb)
  from (select q.subject,q.topic,q.type,q.difficulty,count(*) as n
        from public.questions as q where q.published is true and q.grade='A'
        group by q.subject,q.topic,q.type,q.difficulty) as g;
$$;
revoke all on function public.live_bank_count_groups() from public, anon, authenticated;
grant execute on function public.live_bank_count_groups() to service_role;

-- Only this singleton signal is replicated, never question rows.
create table public.bank_count_signal (
  singleton boolean primary key default true check (singleton),
  changed_at timestamptz not null default transaction_timestamp()
);
alter table public.bank_count_signal enable row level security;
revoke all on table public.bank_count_signal from public, anon, authenticated, service_role;
grant select on public.bank_count_signal to anon, authenticated, service_role;
grant update (changed_at) on public.bank_count_signal to service_role;
create policy bank_count_signal_read on public.bank_count_signal for select to anon, authenticated using (true);
insert into public.bank_count_signal (singleton) values (true);
create function qbank_private.touch_bank_count_signal() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  update public.bank_count_signal set changed_at=transaction_timestamp()
  where singleton and changed_at is distinct from transaction_timestamp();
  return null;
end;
$$;
revoke all on function qbank_private.touch_bank_count_signal() from public, anon, authenticated;
grant execute on function qbank_private.touch_bank_count_signal() to service_role;
create trigger bank_count_changed after insert or delete or update of published,grade,subject,topic,type,difficulty or truncate
on public.questions for each statement execute function qbank_private.touch_bank_count_signal();
alter publication supabase_realtime add table public.bank_count_signal;
