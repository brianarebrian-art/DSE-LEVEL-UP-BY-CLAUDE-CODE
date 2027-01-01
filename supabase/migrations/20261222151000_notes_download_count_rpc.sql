-- 20261222151000 —— 付費筆記 download_count 原子遞增（B1 修復）
--
-- 舊做法喺 lib/notesPack/entitlements.ts 讀 download_count 加一再寫回，
-- 並發下載會互相覆蓋少計，兼且冇檢查 error 靜默失敗。改做單一
-- UPDATE ... SET download_count = download_count + 1，DB 內原子完成。
-- 只俾 service_role 執行（server 下載路由用 service client 呼叫），
-- anon／authenticated／public 無權，唔可以自己刷計數。
-- 函數回傳遞增後嘅值；entitlement 唔存在回傳 null，caller log 低。

create or replace function public.increment_notes_download_count(
  p_entitlement_id uuid
) returns integer
language sql
security invoker
set search_path = public
as $$
  update public.notes_entitlements
  set download_count = download_count + 1
  where id = p_entitlement_id
  returning download_count;
$$;

revoke all on function public.increment_notes_download_count(uuid)
  from public, anon, authenticated;
grant execute on function public.increment_notes_download_count(uuid)
  to service_role;
