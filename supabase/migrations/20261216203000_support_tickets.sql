-- 意見回饋支援工單（2026-12-16）
-- 匿名提交，唔使登入。只存用戶主動填嘅內容同可選回覆電郵。
-- 冇 user_id、IP、裝置、瀏覽器欄位。附件放私人 bucket，唔公開。
-- RLS 開啟且唔設 policy；anon/authenticated 無權限，只經 server service role。

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  reference uuid not null unique default gen_random_uuid(),
  category text not null check (category in (
    'question_error', 'notes', 'print_payment', 'account_login',
    'accessibility', 'suggestion', 'safety_privacy', 'other'
  )),
  audience text not null check (audience in ('student', 'parent', 'teacher', 'other')),
  locale text not null check (locale in ('zh', 'en')),
  message text not null check (char_length(message) between 10 and 2000),
  contact_email text check (contact_email is null or char_length(contact_email) <= 254),
  attachment_path text,
  attachment_mime text check (
    attachment_mime is null or attachment_mime in ('image/jpeg', 'image/png', 'image/webp')
  ),
  attachment_size integer check (
    attachment_size is null or (attachment_size > 0 and attachment_size <= 1048576)
  ),
  fingerprint text not null,
  status text not null default 'received' check (
    status in ('received', 'checking', 'waiting_user', 'resolved', 'closed')
  ),
  public_reply text check (public_reply is null or char_length(public_reply) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (attachment_path is null and attachment_mime is null and attachment_size is null)
    or (attachment_path is not null and attachment_mime is not null and attachment_size is not null)
  )
);

alter table public.support_tickets enable row level security;
revoke all on table public.support_tickets from public;
revoke all on table public.support_tickets from anon, authenticated;

create index if not exists support_tickets_status_created_idx
  on public.support_tickets (status, created_at desc);
create index if not exists support_tickets_category_created_idx
  on public.support_tickets (category, created_at desc);
create index if not exists support_tickets_fingerprint_created_idx
  on public.support_tickets (fingerprint, created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'support-attachments',
  'support-attachments',
  false,
  1048576,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = 1048576,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

comment on table public.support_tickets is
  'Anonymous feedback/support tickets. No account, IP or device fields. Optional reply email and private screenshot only when the sender chooses them.';
