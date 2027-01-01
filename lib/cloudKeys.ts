// 上雲 key 的唯一清單（憲章 §16.E）。client（StoredDataInspector、信任中心、私隱頁）
// 與 server（/api/progress 的白名單過濾）共用。新增任何一個 key 仍須創辦人明確決定。
/**
 * 登入後會上傳到 Supabase 嘅 key。
 *
 * ⚠️ 有【兩條】獨立同步通道，一開始只計到第一條就會向學生講漏嘢：
 *   ① 進度   —— lib/sync.ts snapshotLocal() → POST /api/progress → user_progress
 *   ② 設定   —— lib/settingsSync.ts pushSettings() → user_settings
 * 兩條都要列。有測試把關，加咗新 key 而冇更新呢度就會 fail。
 */
export const CLOUD_PROGRESS_KEYS = [
  'dse_progress',
  'dse_free_attempts_total',
  'dse_topic_stats',
  'dse_active_session',
  'dse_reverse_log',
  'dse_electives', // 2026-09-26, Yuna: elective choices follow the student to another device
  'dse_bookmarks', // 2026-12-16, 何善恒 Brian 批准嚴格審計修復：收藏跟帳戶同步（只存題目指標＋刪除墓碑）
  // ── 2026-12-20 何善恒 Brian 批准 B（三批全做）──────────────────────────
  // 第一批（低風險）：考試日、筆記收藏、介面偏好、休息日、複習完成。
  // 考試日 prefs 含出發／目的地名、planner 含學生寫嘅備忘，私隱頁有明文。
  'dse_exam_day_prefs',
  'dse_exam_planner_v1',
  'dse_exam_countdown',
  'dse-bookmarked-notes', // 筆記收藏（union＋刪除墓碑，同題目收藏一致）
  'dse-theme',
  'dse_locale',
  'dse_timer_choice',
  'dse_question_timer',
  'dse_session_timer',
  'dse_answer_sound',
  'dse_quiet_mode',
  'dse_rest_days',
  'dse_review_done',
  // 計劃漏列嘅同類介面偏好（2026-12-20 審計 localStorage 實名後加入）：
  'dse-notes-font-scale',
  'dse_no_motion',
  'dse_focus_light',
  'dse_contrast_more',
  'dse_explain_always_full',
  'dse_sensei_prefs',
  // 第二批（學生文字，何善恒 Brian 批准 B）：同意閘版本已 bump，
  // 未同意新版之前唔會上傳舊草稿／日誌。刪除有墓碑，唔會復活。
  'dse_writing_draft',
  'dse_logic_log',
] as const

export const CLOUD_SETTINGS_KEYS = [
  'dse_easy_font',
  'dse_reading_ruler',
  'dse_hide_timer',
  'dse_font_size',
  'dse_line_height',
  'dse_letter_spacing',
  'dse_relax_sensory_pref',
] as const

export const CLOUD_KEYS = [...CLOUD_PROGRESS_KEYS, ...CLOUD_SETTINGS_KEYS] as const

/** 上雲 key 總數。私隱頁標題同登入說明（components/SignInNote.tsx）用同一個數。 */
export const CLOUD_COUNT = CLOUD_KEYS.length
