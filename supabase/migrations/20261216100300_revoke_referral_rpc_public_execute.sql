-- 推薦 RPC 收緊 EXECUTE 權限（Ho 2026-12-16 批准即刻修高風險部署）
-- 20261213010000_referral_rewards 只 revoke anon, authenticated，
-- 未 revoke PUBLIC，兩個 SECURITY DEFINER function 仍可經 PostgREST
-- 以 anon/authenticated 身份直接呼叫（PUBLIC EXECUTE 預設權限）。
-- 修正：revoke public, anon, authenticated，只 grant service_role。
-- 唔改 function 內容、唔改表、唔改帳本。

revoke execute on function public.get_or_create_referral_code(uuid)
  from public, anon, authenticated;
revoke execute on function public.redeem_referral_code(uuid, text, timestamptz)
  from public, anon, authenticated;

grant execute on function public.get_or_create_referral_code(uuid)
  to service_role;
grant execute on function public.redeem_referral_code(uuid, text, timestamptz)
  to service_role;
