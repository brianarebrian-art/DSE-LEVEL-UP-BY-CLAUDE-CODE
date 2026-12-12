-- 0027 —— 列印練習卷額度（免費試 1 份 + 付費額度，Stripe 沙盒先行）
--
-- Ho 2026-12-12 拍板：每帳戶免費試 1 份；之後單份 HK$12（+1 份額度）
-- 或套裝 HK$79（+10 份額度，每份 $7.9）。基本功能維持免費、冇廣告，
-- 收費只限列印練習卷。
--
-- 設計：
--   print_paper_credits  一個帳戶一行：試用用咗未、剩餘付費額度。
--   print_paper_ledger   每一筆試用／扣額／加額／退款扣回，帶
--                        idempotency_key unique，防重複扣／重複加。
--   三個 RPC 做原子操作（row lock + ledger 唯一鍵），server 只經
--   service role 呼叫；anon / authenticated 零權限（跟 0019 慣例，
--   Supabase default privileges 會自動 grant，必須顯式 revoke）。
--
-- 未登入唔可以試用：裝置計數一清 cookie 就重置，唔安全；試用同額度
-- 一律綁 Supabase Auth 帳戶（auth.users.id）。

create table if not exists public.print_paper_credits (
  user_id     uuid        primary key,
  trial_used  boolean     not null default false,
  credits     integer     not null default 0 check (credits >= 0),
  updated_at  timestamptz not null default timezone('utc', now())
);

create table if not exists public.print_paper_ledger (
  id                       bigint generated always as identity primary key,
  user_id                  uuid        not null,
  kind                     text        not null check (kind in ('trial', 'consume', 'grant', 'refund')),
  delta                    integer     not null,
  idempotency_key          text        not null unique,
  stripe_session_id        text,
  stripe_payment_intent_id text,
  amount_hkd_cents         integer,
  created_at               timestamptz not null default timezone('utc', now())
);

create index if not exists print_paper_ledger_user_idx
  on public.print_paper_ledger (user_id, created_at desc);
create index if not exists print_paper_ledger_pi_idx
  on public.print_paper_ledger (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

comment on table public.print_paper_credits is
  '列印練習卷額度：每帳戶免費試 1 份（trial_used），付費額度 credits。只經 service role RPC 讀寫。';
comment on table public.print_paper_ledger is
  '列印練習卷額度帳本：trial/consume/grant/refund，idempotency_key unique 防重複。';

revoke all on public.print_paper_credits from anon, authenticated;
revoke all on public.print_paper_ledger from anon, authenticated;
alter table public.print_paper_credits enable row level security;
alter table public.print_paper_ledger enable row level security;
-- 零 policy = deny-all；唯一入口係 service role。

-- ── 扣一份：先試用，後額度；同一 idempotency_key 重入唔重扣 ──────────
create or replace function public.consume_print_paper(p_user uuid, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.print_paper_ledger%rowtype;
  v_row public.print_paper_credits%rowtype;
begin
  select * into v_existing from public.print_paper_ledger where idempotency_key = p_key;
  if found then
    if v_existing.user_id <> p_user then
      return jsonb_build_object('ok', false, 'reason', 'key_conflict');
    end if;
    select * into v_row from public.print_paper_credits where user_id = p_user;
    return jsonb_build_object('ok', true, 'duplicate', true, 'source', v_existing.kind,
      'credits_remaining', coalesce(v_row.credits, 0), 'trial_used', coalesce(v_row.trial_used, true));
  end if;

  insert into public.print_paper_credits (user_id) values (p_user)
    on conflict (user_id) do nothing;
  select * into v_row from public.print_paper_credits where user_id = p_user for update;

  -- lock 之後再查一次，防兩個並行請求用同一 key
  select * into v_existing from public.print_paper_ledger where idempotency_key = p_key;
  if found then
    return jsonb_build_object('ok', true, 'duplicate', true, 'source', v_existing.kind,
      'credits_remaining', v_row.credits, 'trial_used', v_row.trial_used);
  end if;

  if not v_row.trial_used then
    update public.print_paper_credits
      set trial_used = true, updated_at = timezone('utc', now()) where user_id = p_user;
    insert into public.print_paper_ledger (user_id, kind, delta, idempotency_key)
      values (p_user, 'trial', 0, p_key);
    return jsonb_build_object('ok', true, 'duplicate', false, 'source', 'trial',
      'credits_remaining', v_row.credits, 'trial_used', true);
  end if;

  if v_row.credits >= 1 then
    update public.print_paper_credits
      set credits = credits - 1, updated_at = timezone('utc', now()) where user_id = p_user;
    insert into public.print_paper_ledger (user_id, kind, delta, idempotency_key)
      values (p_user, 'consume', -1, p_key);
    return jsonb_build_object('ok', true, 'duplicate', false, 'source', 'credit',
      'credits_remaining', v_row.credits - 1, 'trial_used', true);
  end if;

  return jsonb_build_object('ok', false, 'reason', 'no_credit',
    'credits_remaining', 0, 'trial_used', true);
end;
$$;

-- ── 加額：付款成功（webhook 或回跳核實），session id 唯一防重複加 ────
create or replace function public.grant_print_papers(
  p_user uuid, p_papers integer, p_key text,
  p_session text, p_payment_intent text, p_amount_cents integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.print_paper_credits%rowtype;
begin
  if p_papers is null or p_papers < 1 or p_papers > 100 then
    return jsonb_build_object('ok', false, 'reason', 'invalid_papers');
  end if;
  insert into public.print_paper_credits (user_id) values (p_user)
    on conflict (user_id) do nothing;
  select * into v_row from public.print_paper_credits where user_id = p_user for update;

  if exists (select 1 from public.print_paper_ledger where idempotency_key = p_key) then
    return jsonb_build_object('ok', true, 'duplicate', true, 'credits_remaining', v_row.credits);
  end if;

  update public.print_paper_credits
    set credits = credits + p_papers, updated_at = timezone('utc', now()) where user_id = p_user;
  insert into public.print_paper_ledger
    (user_id, kind, delta, idempotency_key, stripe_session_id, stripe_payment_intent_id, amount_hkd_cents)
    values (p_user, 'grant', p_papers, p_key, p_session, p_payment_intent, p_amount_cents);
  return jsonb_build_object('ok', true, 'duplicate', false,
    'credits_remaining', v_row.credits + p_papers);
end;
$$;

-- ── 退款扣回：只扣未用額度，唔追討已用嘅卷；p_key 唯一防重複扣 ──────
-- p_target_revoked = 按退款比例應扣回嘅總份數（全額退款 = 購買份數）。
create or replace function public.refund_print_papers(
  p_payment_intent text, p_key text, p_target_revoked integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_grant public.print_paper_ledger%rowtype;
  v_already integer;
  v_deduct integer;
  v_row public.print_paper_credits%rowtype;
begin
  select * into v_grant from public.print_paper_ledger
    where stripe_payment_intent_id = p_payment_intent and kind = 'grant'
    order by id limit 1;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'grant_not_found');
  end if;

  insert into public.print_paper_credits (user_id) values (v_grant.user_id)
    on conflict (user_id) do nothing;
  select * into v_row from public.print_paper_credits where user_id = v_grant.user_id for update;

  if exists (select 1 from public.print_paper_ledger where idempotency_key = p_key) then
    return jsonb_build_object('ok', true, 'duplicate', true, 'credits_remaining', v_row.credits);
  end if;

  select coalesce(sum(-delta), 0) into v_already from public.print_paper_ledger
    where stripe_payment_intent_id = p_payment_intent and kind = 'refund';
  v_deduct := least(v_row.credits, greatest(0, least(p_target_revoked, v_grant.delta) - v_already));

  if v_deduct > 0 then
    update public.print_paper_credits
      set credits = credits - v_deduct, updated_at = timezone('utc', now())
      where user_id = v_grant.user_id;
  end if;
  insert into public.print_paper_ledger
    (user_id, kind, delta, idempotency_key, stripe_session_id, stripe_payment_intent_id)
    values (v_grant.user_id, 'refund', -v_deduct, p_key,
            v_grant.stripe_session_id, p_payment_intent);
  return jsonb_build_object('ok', true, 'duplicate', false, 'deducted', v_deduct,
    'credits_remaining', v_row.credits - v_deduct);
end;
$$;

revoke all on function public.consume_print_paper(uuid, text) from public, anon, authenticated;
revoke all on function public.grant_print_papers(uuid, integer, text, text, text, integer) from public, anon, authenticated;
revoke all on function public.refund_print_papers(text, text, integer) from public, anon, authenticated;
grant execute on function public.consume_print_paper(uuid, text) to service_role;
grant execute on function public.grant_print_papers(uuid, integer, text, text, text, integer) to service_role;
grant execute on function public.refund_print_papers(text, text, integer) to service_role;
