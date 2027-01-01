-- 列印卷真歷史表（何善恒 Brian 2026-12-30 批准）：生成成功存快照，
-- 關頁再入、題庫改版後仍搵返同一份。快照存題目 id 次序、選項次序同
-- 完整投影內容（題目版 + 答案版），唔靠 seed 重建。
-- RLS：只本人可讀；寫入只經 service role（server 先查登入、擁有權、
-- 私隱同意）。anon 零權限。
create table if not exists public.print_paper_history (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null,
  paper_code    text not null,
  spec          jsonb not null,
  snapshot      jsonb not null,
  question_ids  jsonb not null default '[]'::jsonb,
  option_orders jsonb not null default '[]'::jsonb,
  content_hash  text not null,
  charge_key    text not null,
  status        text not null default 'pending'
                check (status in ('pending','active','refunded','deleted')),
  created_at    timestamptz not null default timezone('utc', now()),
  updated_at    timestamptz not null default timezone('utc', now()),
  deleted_at    timestamptz,
  refunded_at   timestamptz,
  unique (user_id, charge_key)
);
create index if not exists print_paper_history_user_idx
  on public.print_paper_history (user_id, created_at desc);
create index if not exists print_paper_history_code_idx
  on public.print_paper_history (user_id, paper_code);
comment on table public.print_paper_history is
  '我的列印卷歷史：卷號、規格、題目快照同內容 hash。只本人讀，service role 寫。刪帳戶一併刪。';
revoke all on public.print_paper_history from anon, authenticated;
grant select on public.print_paper_history to authenticated;
alter table public.print_paper_history enable row level security;
drop policy if exists print_paper_history_select_own on public.print_paper_history;
create policy print_paper_history_select_own
  on public.print_paper_history for select to authenticated
  using (auth.uid() = user_id);
