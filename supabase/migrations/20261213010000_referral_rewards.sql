-- 推薦獎勵碼（Ho 2026-12-13 拍板：雙向各送 5 份列印卷額度）
-- 原理跟 Muse 邀請碼：每人專屬碼，新帳戶註冊後 48 小時內兌換一次，
-- 邀請人同受邀者各 +5 份。唔係開通碼，冇碼照用基本功能。
-- 防濫用：唔可以自邀、每帳戶只兌換一次（redeemer PK）、
-- 每組碼上限 20 次成功兌換、48 小時窗由 server 傳入帳戶建立時間核實。
-- 全部經 service role RPC 原子操作，anon/authenticated 零權限。

create table if not exists public.referral_codes (
  user_id    uuid        primary key,
  code       text        not null unique check (code ~ '^[A-Z2-9]{8}$'),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.referral_redemptions (
  redeemer_id uuid        primary key,
  referrer_id uuid        not null,
  code        text        not null,
  created_at  timestamptz not null default timezone('utc', now()),
  check (redeemer_id <> referrer_id)
);

create index if not exists referral_redemptions_referrer_idx
  on public.referral_redemptions (referrer_id);

comment on table public.referral_codes is
  '推薦獎勵碼：每帳戶一組專屬 8 位碼。只經 service role RPC 讀寫。';
comment on table public.referral_redemptions is
  '推薦兌換記錄：每帳戶一生只兌換一次（PK），雙向各 +5 份列印卷額度。';

revoke all on public.referral_codes from anon, authenticated;
revoke all on public.referral_redemptions from anon, authenticated;
alter table public.referral_codes enable row level security;
alter table public.referral_redemptions enable row level security;

-- 帳本加 referral 種類
alter table public.print_paper_ledger
  drop constraint if exists print_paper_ledger_kind_check;
alter table public.print_paper_ledger
  add constraint print_paper_ledger_kind_check
  check (kind in ('trial', 'consume', 'grant', 'refund', 'referral'));

-- ── 攞自己專屬碼（冇就即場生成，撞碼重試）──────────────────────────
create or replace function public.get_or_create_referral_code(p_user uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  i integer;
begin
  select code into v_code from public.referral_codes where user_id = p_user;
  if found then
    return jsonb_build_object('ok', true, 'code', v_code, 'created', false);
  end if;
  for attempt in 1..20 loop
    v_code := '';
    for i in 1..8 loop
      v_code := v_code || substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1);
    end loop;
    begin
      insert into public.referral_codes (user_id, code) values (p_user, v_code);
      return jsonb_build_object('ok', true, 'code', v_code, 'created', true);
    exception when unique_violation then
      -- 可能係並行請求已幫自己建咗碼，先查自己
      select code into v_code from public.referral_codes where user_id = p_user;
      if found then
        return jsonb_build_object('ok', true, 'code', v_code, 'created', false);
      end if;
      -- 否則係撞人哋個碼，重試
    end;
  end loop;
  return jsonb_build_object('ok', false, 'reason', 'code_generation_failed');
end;
$$;

-- ── 兌換：48 小時窗、唔自邀、只兌換一次、每碼上限 20、雙向各 +5 ────
create or replace function public.redeem_referral_code(
  p_redeemer uuid, p_code text, p_account_created_at timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_referrer uuid;
  v_count integer;
  v_credits integer;
begin
  if p_account_created_at is null
     or timezone('utc', now()) - p_account_created_at > interval '48 hours' then
    return jsonb_build_object('ok', false, 'reason', 'window_expired');
  end if;

  select user_id into v_referrer from public.referral_codes
    where code = upper(trim(p_code)) for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'code_not_found');
  end if;
  if v_referrer = p_redeemer then
    return jsonb_build_object('ok', false, 'reason', 'self_referral');
  end if;
  if exists (select 1 from public.referral_redemptions where redeemer_id = p_redeemer) then
    return jsonb_build_object('ok', false, 'reason', 'already_redeemed');
  end if;
  select count(*) into v_count from public.referral_redemptions
    where referrer_id = v_referrer;
  if v_count >= 20 then
    return jsonb_build_object('ok', false, 'reason', 'code_cap_reached');
  end if;

  insert into public.referral_redemptions (redeemer_id, referrer_id, code)
    values (p_redeemer, v_referrer, upper(trim(p_code)));

  insert into public.print_paper_credits (user_id, credits) values (p_redeemer, 5)
    on conflict (user_id) do update
      set credits = public.print_paper_credits.credits + 5,
          updated_at = timezone('utc', now());
  insert into public.print_paper_credits (user_id, credits) values (v_referrer, 5)
    on conflict (user_id) do update
      set credits = public.print_paper_credits.credits + 5,
          updated_at = timezone('utc', now());

  insert into public.print_paper_ledger (user_id, kind, delta, idempotency_key)
    values (p_redeemer, 'referral', 5, 'referral:redeemer:' || p_redeemer::text);
  insert into public.print_paper_ledger (user_id, kind, delta, idempotency_key)
    values (v_referrer, 'referral', 5, 'referral:referrer:' || p_redeemer::text);

  select credits into v_credits from public.print_paper_credits where user_id = p_redeemer;
  return jsonb_build_object('ok', true, 'reward', 5, 'credits_remaining', v_credits);
end;
$$;

revoke all on function public.get_or_create_referral_code(uuid) from anon, authenticated;
revoke all on function public.redeem_referral_code(uuid, text, timestamptz) from anon, authenticated;
