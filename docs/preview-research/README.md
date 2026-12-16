# 預覽問卷後端（未套用正式庫）

這份後端只在預覽環境存在。正式網站 `www.dselevelup.com` 的 `/dev/research` 會回 404。

## 儲存

回應寫入本機目錄 `.data/preview-research/responses.json`（已 gitignore）。沒有姓名、電郵、學校或帳戶欄位。可選文字會先刪去電郵、電話和姓名句式。

`VERCEL=1` 時不寫入。預覽部署和正式站共用同一個 Supabase 專案，不能把這張表套用到正式庫來「暫時保存」。因此掛在 Vercel 的預覽網址會顯示問卷，但送出時回 `storage_not_provisioned`，不會改動學生練習資料。

本機預覽：`npm run dev`，然後開 `http://localhost:3001/dev/research`。

## 權限

送出問卷不需要登入，避免用 Google 帳戶把回應連回一個人。檢視和刪除只接受已驗證的創辦人 Google 登入（`requireFounder`：電郵在程式內的創辦人清單，而且 Google sub 對到 `FOUNDER_GOOGLE_SUB`）。匿名角色沒有讀取路徑。

草稿 `0040_preview_research_responses.DRAFT.sql` 描述日後若有獨立資料庫時的 RLS：啟用 RLS、不建 policy、收回 `anon` 和 `authenticated` 的全部權限、沒有指向學生表的外鍵。**不要把它放進 `supabase/migrations/`，也不要在正式專案執行。**

## 尚未完成

- 同意文字不是法律意見，真實收集前要另作覆核。
- 沒有做真實用家測試，也不應把連結發給學生。
- 創辦人批准獨立資料庫之前，沒有可跨機器保存的雲端儲存。
