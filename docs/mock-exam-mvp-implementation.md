# DSE Level Up 模擬卷 MVP：第一階段工程實作紀錄

## 目的與現況

本紀錄對應 DSE Level Up 專案內的 Pilot 模擬試卷資料層與無副作用組卷核心。現存網站是 Next.js 16 App Router、React 19、Supabase Auth／PostgreSQL，並已有 Paper Warrior 確定性紙本組卷；本次不另建 Next.js 14 平行網站，也不降級現有依賴。現有產品決策曾將付款系統移除並定義為免費平台；本需求明確改為有償 Pilot，因此新增資料表使用 `mock_exam_` 命名空間，不修改、刪除或重新啟用舊付款系統。

本次交付是可測試的資料模型、純函數核心及 Stripe server route 程式碼，不是已上線的完整收費產品。用戶表示已連接 Stripe；但目前 sandbox 的 `STRIPE_SECRET_KEY` 和 `STRIPE_WEBHOOK_SECRET` 均未設定，故無法驗證該連接、呼叫 Stripe API、建立商品或真正付款連結。Supabase 亦未在本工作區連線，題庫權利及正式網域仍待核實。

## 技術選擇與邊界

沿用 repository 已運作的 Next.js／TypeScript／Supabase 及其 CI 測試工具，避免維護第二個前端。組卷邏輯是純 TypeScript，不直接依賴資料庫或 React，方便未來由 server-only API 使用；PostgreSQL 負責唯一性、資料完整性、UTC 時間欄位及行級權限。試卷設置由資料列 `section_rules` JSONB 儲存，紙本規格可由後台修改，不藏在前端常數。

新模組位置：

- `lib/mockExam/assembly.ts`：seed 可重現的分層抽題、歷史避重、卷內去重、題目與選項洗牌、答案以穩定 `option_id` 映射、Paper ID、計時加時與期限判斷。
- `supabase/migrations/0040_mock_exam_mvp.sql`：隔離式 MVP 資料模型、CHECK／FK／索引／RLS 與 service-role 權限。
- `supabase/seed/mock_exam_seed.sql`：數學必修卷二、經濟卷一設定及各一條合成範例題。兩卷及範例題預設停用，不可作正式試題。
- `lib/__tests__/mock-exam-assembly.test.mts`：核心單元測試。
- `lib/mockExam/catalog.ts` 與 `lib/mockExam/stripe.ts`：固定 HKD SKU／credit 數目、完成付款資料核對，以及 test/live secret key 模式防呆。
- `app/api/mock-exam/checkout/route.ts`：登入及同源檢查、只按服務端固定 SKU 建立 HKD Checkout Session、記錄待處理購買及 Stripe idempotency key。未啟用 subject／paper 時拒絕建立付款 session。
- `app/api/stripe/mock-exam-webhook/route.ts`：限長 raw body、驗 Stripe signature、只接受已付款／金額與幣別匹配的 `checkout.session.completed`，並按事件 ID／checkout session 去重記錄付款與卷數。
- `lib/api/readJson.ts`：新增有實際 stream byte 上限的 raw body helper，webhook 保留 Stripe 驗簽所需原始 bytes，同時遵守既有 API body 限制。
- `.env.example`：只列出 Stripe server-side 設定名稱，不包含 secret 值。
- `lib/__tests__/mock-exam-stripe-catalog.test.mts`：SKU、價格及 webhook 支付資料驗證測試。
- `lib/__tests__/api-body-limit.test.mts`：raw body bytes 保真及超限回拒 regression test。
- `lib/privacy/userData.ts`：把新增的考生及成績相關個人資料表納入帳戶刪除清單。

## 組卷行為

`section_rules.sections` 定義每部題數及可選難度配額。種子資料的數學測試設定是甲部 30 題（easy 9、medium 15、hard 6）、乙部 15 題（easy 2、medium 8、hard 5），75 分鐘；經濟卷一設定 40 題（easy 12、medium 20、hard 8），60 分鐘。這些均標記「產品自訂模擬卷設定／待核」、`official_alignment_verified=false`，且試卷停用。必須由負責人對照當屆官方資料核實、審批題庫版權及更新設定後，才可啟用。

同一 seed、題庫版本和組卷規則會重現題目次序及選項次序；Paper ID 每次全新產生，並不當作授權憑證。每一題保留原始與洗牌後的穩定選項 ID，以及正確答案的新顯示標籤。若學生未做題不足，會先用未做過題，再按最近作答時間由遠至近選取曾做題；同卷 question ID 永不重複。若全題庫唯一題數不足，系統丟出錯誤，不會以重複題補足卷長。

計時函數支援 standard、SEN +25%、+50% 和 100–300% 自訂模式。`isAttemptExpired()` 以伺服器計算的 started-at timestamp 及 planned duration 為輸入；真正 API 必須在每次寫答案／交卷時重新從資料庫讀取 `started_at`、狀態和有效期，不可信任瀏覽器時鐘。

## 資料庫及隱私

Migration 以 `mock_exam_` 前綴避免覆寫現有 `profiles`、`questions`、`purchases` 等表。非服務端客戶端不能 SELECT 題目本文、答案選項、正解、購買紀錄、卷內正解快照、郵件記錄或 OMR 結果。題庫、購買、卷項目、批改及 email log 僅供服務端使用；RLS 同時按擁有人隔離個人結果。`mock_exam_attempts.paper_identifier` 設 UNIQUE，避免 Paper ID 重用；attempt 使用 `(user_id, idempotency_key)` 唯一索引語意避免建立重複考試。

帳戶刪除功能使用 `lib/privacy/userData.ts` 作唯一資料表登記；新增的個人資料記錄須與 `app/api/account/delete/route.ts` 的刪除流程一併驗證。正式啟用付款前仍須由業主確定依法保留交易記錄的期限，並設計以最少個資保留財務憑證的刪除／匿名化流程；目前沒有部署此保留政策。

## 安裝、測試及遷移

在 repository 根目錄使用 Node 26（repository `package.json` 指定 Node 26）及 lockfile：

```bash
npm ci
npm test
npm run typecheck
npx eslint lib/api/readJson.ts lib/__tests__/api-body-limit.test.mts lib/mockExam/assembly.ts lib/mockExam/catalog.ts lib/mockExam/stripe.ts app/api/mock-exam/checkout/route.ts app/api/stripe/mock-exam-webhook/route.ts --no-warn-ignored
```

完整 repository 測試：

```bash
npm test
```

本次 sandbox 驗證結果：`npm test` 1,620 項通過、0 失敗；`npm run typecheck` 通過；以上相關檔案 ESLint 通過；`git diff --check` 通過。sandbox 使用 Node 22.23.4，而專案 `engines` 指定 Node 26，因此本次沒有宣稱 Node 26 production build 已驗證。

Stripe 測試模式必須提供 `STRIPE_MODE=test`、Stripe test secret key 及該 test webhook endpoint 的 signing secret；webhook URL 為 `/api/stripe/mock-exam-webhook`。正式環境切換 `STRIPE_MODE=live` 會要求 `sk_live_`，但程式碼設定 live mode 不代表已建立產品或已啟用正式收款。Checkout route 回傳價格披露為商戶承擔 Stripe 手續費；前端尚未呈現此資訊。

完整測試如遇 `data/questions/__tests__/summary-parity.test.mts` 的現有 ICT bank version parity 不符，應先由題庫維護流程確認並重新產生摘要，不應在本功能分支自動重寫題庫摘要。新 migration 尚未連到 Supabase 執行；部署前須先於 staging 執行 migration、seed，檢查 RLS advisor，再跑下列整合驗證：匿名使用者無法讀題庫／答案、學生只能讀自己 attempt、服務端可以組卷與批改、帳戶刪除無殘留、付款 webhook 重播不會重複發 credit。

## 尚未實作、不得宣稱已上線的部分

目前尚無下列可部署端到端功能：信用卡付款以外支付方式的帳戶／網域驗證（Apple Pay 是否出現由 Stripe Checkout 與已驗證網域決定）、Stripe Product／Price／Payment Link 實際建立與 dashboard 確認、checkout 成功頁、跨套裝 credit 原子扣帳 RPC、Resend 郵件佇列與 retry worker、pdfmake 雙 PDF renderer 及中文字體、QR API／`/verify/{paperId}`、全螢幕考場頁與答案 autosave、交卷批改 API、匿名同卷百分位計算、參考表現區間、成績報告 PDF、管理後台、分散式付款限流、OMR upload／review endpoints、Storage policies、正式題庫匯入、刪帳號財務保留策略，以及 Vercel／Supabase／Stripe／Resend production 設定。Checkout 與 webhook 目前未以真實 Stripe CLI／Dashboard webhook 呼叫作整合測試，亦未套用 Supabase migration。

下一步實作次序應是：

1. 在 Stripe test dashboard 確認 HKD SKU／price，並設定 `/api/stripe/mock-exam-webhook` test endpoint；以 Stripe CLI 簽名轉送完成付款事件作整合測試。
2. 建立後端 only 的 credit 扣帳 transaction 與 attempt 建立 API，使用 DB idempotency constraint。
3. 連接經審核的題庫版本，API 回傳題目時剔除答案鍵；答案鍵只留於後端快照。
4. 實作伺服器時鐘考場、原子化 autosave、提交與批改及去重郵件 outbox。
5. 加入 PDF／QR、固定版本呈現測試、紙本與網上答案一致性測試。
6. 確認題目權利、官方框架、隱私保留期、服務環境變數與監控後，才在 staging 及正式環境啟用。
