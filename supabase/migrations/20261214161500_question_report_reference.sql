-- 報錯回條編號：question_reports.reference（不可猜 UUID）
--
-- 背景（覆審 A7/D18）：舊版回條編號用順序數字 id，狀態查詢又要求
-- UUID 格式，學生手上嘅編號永遠查唔到。改用數字 id 查詢亦唔得：
-- 可以逐個試，摸到其他人嘅報告存唔存在同狀態。
-- 所以加一欄專門做回條編號：資料庫生成、不可猜、唔連任何學生身份。
--
-- 部署次序：呢個 migration 要喺新版 app/api/report（select reference）
-- 上線之前執行。未執行就上線，insert 嘅 select 會出錯，
-- 學生會見到「傳送唔到」並改用電郵，報告唔會靜默唔見，但要避免。
--
-- 舊報告：reference 會補上新 UUID，但學生手上嘅舊數字編號仍然
-- 查唔到（之前都查唔到，唔係今次整爛）。查詢 UI 會講明舊格式
-- 要電郵查詢。
--
-- 權限：沿用 0020，RLS 開啟、anon/authenticated 無權限，
-- 只經 server service role 讀寫。新欄唔開任何 policy。

alter table public.question_reports
  add column if not exists reference uuid;

update public.question_reports
  set reference = gen_random_uuid()
  where reference is null;

alter table public.question_reports
  alter column reference set default gen_random_uuid();

alter table public.question_reports
  alter column reference set not null;

create unique index if not exists question_reports_reference_key
  on public.question_reports (reference);

comment on column public.question_reports.reference is
  '學生回條編號：不可猜 UUID，只用嚟查狀態。唔連帳戶、電郵或 IP。';
