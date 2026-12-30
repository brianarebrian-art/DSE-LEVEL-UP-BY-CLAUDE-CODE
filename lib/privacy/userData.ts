// 用戶資料登記表 —— 每一張帶 `user_id`（或 profiles.id）嘅表，喺呢度登記一次。
//
// ══ 點解要有呢個檔 ══
// 2026-08-20 查證發現 /api/account/delete 只刪 `user_progress` 同 `profiles`。
// 但 `user_settings`（當時 114 行）、`wall_posts`、`wall_likes` 一樣帶 user_id，
// 一律冇刪。即係「你可以刪除自己嘅資料」呢句承諾，當時係假嘅。
//
// 呢類 bug 唔會由一次 code review 捉到：刪除路由同「新增一張表」呢兩件事，
// 永遠唔會喺同一個 PR 出現。所以唯一守得住嘅辦法係一張【單一登記表】+ 一條
// 測試，去比對 migrations 入面實際 create 咗、又未 drop 嘅表。
//
// 加新表帶 user_id？加落嚟。唔加 → lib/__tests__/user-data-erasure.test.mts 會紅。

/** 儲存該用戶自己資料、刪帳號時必須清走嘅表。 */
export const USER_SCOPED_TABLES = [
  'user_progress', // 舊雲端練習進度 blob（遷移來源；仍可能有列）
  'user_settings', // 無障礙同介面偏好
  'profiles', // 顯示名稱同電郵（PK = auth.users.id，刪除用 id 欄）
  'user_sessions', // 每日「開過 app」紀錄
  'privacy_consents',
  'learning_profiles',
  'learning_progress',
  'practice_attempts',
  'auth_identity_map',
  'mock_exam_students',
  'mock_exam_purchases',
  'mock_exam_attempts',
  'mock_exam_student_question_history',
  'mock_exam_topic_performance',
  'mock_exam_email_logs',
  'mock_exam_profiles',
  'notes_entitlements', // 收費筆記下載權；刪帳號即清走，唔保留下載資格
  'print_paper_credits', // 列印卷額度；刪帳號即清走
  'print_paper_history', // 我的列印卷歷史快照；刪帳號即清走
  'referral_codes', // 推薦碼；刪帳號即清走，唔保留推薦資格
] as const

/**
 * 刻意【唔】刪嘅表，每個必須有理由。
 * 冇理由嘅豁免遲早會變成「加咗落去就算」，到時個測試等於冇。
 */
export const NOT_USER_SCOPED = [
  {
    table: 'notes_orders',
    why: '收費筆記訂單係付款紀錄。私隱政策已寫明付款紀錄只保留會計、退款或爭議所需時間；' +
      '刪帳號唔即時刪訂單，否則退款同爭議無從核對。下載權（notes_entitlements）則照刪。',
  },
  {
    table: 'print_paper_ledger',
    why: '列印卷額度帳本係付款同退款紀錄。私隱政策已寫明付款紀錄只保留會計、退款或爭議所需時間；' +
      '刪帳號唔即時刪帳本，否則退款同爭議無從核對。額度（print_paper_credits）則照刪。',
  },
  {
    table: 'review_decisions',
    why: '題目審批紀錄。`reviewer_email` 係內部審題人（Brian／Yuna），唔係學生資料；' +
      '而且係學術問責紀錄，刪咗就無法交代邊條題由邊個批過。',
  },
  {
    table: 'fsrs_cards',
    why: '只存在於 0035 草稿，生產庫未有此表。套用該遷移的同一個改動必須把此表移入 USER_SCOPED_TABLES，否則刪帳號會留下複習卡。',
  },
  {
    table: 'fsrs_reviews',
    why: '只存在於 0035 草稿，生產庫未有此表。套用該遷移的同一個改動必須把此表移入 USER_SCOPED_TABLES，否則刪帳號會留下複習紀錄。',
  },
] as const

/**
 * 用加鹽雜湊鍵儲存嘅用戶表。刪帳號時 server 用同一 secret 重算鍵刪除，
 * 唔可以用 user_id 直接刪。secret 未設時刪除必須報失敗，唔可以扮成功。
 */
export const HASHED_USER_TABLES = [
  'practice_cohort', // cohort 量度；cohort_key = HMAC(user_id)，保留 30 日
] as const

export type UserScopedTable = (typeof USER_SCOPED_TABLES)[number]

/** Column used to scope a user-owned row. New `profiles` uses `id` = auth.uid(). */
export function userScopeKey(table: UserScopedTable): 'user_id' | 'id' {
  return table === 'profiles' || table === 'mock_exam_profiles' ? 'id' : 'user_id'
}
