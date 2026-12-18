-- 題庫只准 service_role 直讀（2026-12-19 安全修復記錄）。
-- Live 已核實：questions 只有 questions_service_all policy，
-- anon/authenticated 無 SELECT 權限。學生經 /api/practice/catalog
-- （server service_role）攞題，唔再瀏覽器直連全庫。
-- 本 migration 冪等，確保 repo 同 live 一致，唔好重跑 0016 開返。
drop policy if exists "questions_public_read" on public.questions;
revoke all on public.questions from anon, authenticated;
grant all on public.questions to service_role;
