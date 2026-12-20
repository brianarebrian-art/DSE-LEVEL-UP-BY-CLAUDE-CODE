// Cross-device progress sync helpers (client-side, SSR-safe, no React).
//
// Reuses the EXISTING localStorage keys verbatim (防線 A) — the synced blob is just
// a snapshot of `dse_progress`, `dse_free_attempts_total` and `dse_topic_stats`.
// Two extra bookkeeping markers drive the smart-merge:
//   dse_updated_at — wall-clock ms of the last LOCAL change (any device)
//   dse_synced_at  — set once this device has merged with the cloud at least once
// All access is guarded by `typeof window` so it never runs during SSR (防線 B).

import { ACTIVE_SESSION_KEY, type ActiveSession } from '@/lib/sessionResume'
import {
  loadAttempts,
  replaceAttempts,
  type AttemptRecord,
} from '@/lib/progress'
import {
  BOOKMARK_TOMBSTONES_KEY,
  getBookmarkTombstones,
  getBookmarks,
  type Bookmark,
  type BookmarkTombstone,
} from '@/lib/bookmarks'
import {
  collectExtra,
  mergeExtra,
  applyExtra,
  emptyExtra,
  EXTRA_KEYS,
  type ExtraSnapshot,
} from '@/lib/syncExtra'

const KEYS = {
  progress: 'dse_progress',
  counter: 'dse_free_attempts_total',
  topicStats: 'dse_topic_stats',
  reverseLog: 'dse_reverse_log',
  // Elective choices (lib/electives.ts ELECTIVES_KEY). Yuna 2026-09-26, charter §16.E.
  electives: 'dse_electives',
  bookmarks: 'dse_bookmarks',
} as const
// Same value as ELECTIVES_EVENT in lib/electives.ts (which imports this file, so it
// cannot be imported here). Tells ElectiveSelector to re-read after a cloud merge.
const ELECTIVES_EVENT = 'dse-electives'
// 上次同雲端一致嗰一刻嘅課題統計快照。**純本機記帳，永不上傳。**
//
// ⚠️ 佢【唔屬於】§16.E 嘅上雲白名單，亦唔准加入 —— 白名單維持三個 key
//    （dse_progress／dse_topic_stats／dse_active_session＋dse_reverse_log 已批）。
//    本 key 只存在於本機，用嚟計「自從上次同步之後，本機加咗幾多」。
//    迴歸鎖：lib/__tests__/topic-stats-crdt.test.mts 測試 ⑦。
const TOPIC_BASE = 'dse_topic_stats_base'
const UPDATED_AT = 'dse_updated_at'
const SYNCED_AT = 'dse_synced_at'
const SYNC_OWNER = 'dse_sync_owner' // which user id the local data last synced as

/** Window event fired after a LOCAL progress change (drives debounced push + UI). */
export const PROGRESS_EVENT = 'dse:progress-changed'

function isBrowser(): boolean {
  return typeof window !== 'undefined'
}
function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function readNum(key: string): number | null {
  if (!isBrowser()) return null
  try {
    const v = localStorage.getItem(key)
    if (v == null) return null
    const n = Number(v)
    return Number.isFinite(n) ? n : null
  } catch {
    return null
  }
}

export type Snapshot = ExtraSnapshot & {
  dse_progress: unknown[]
  dse_free_attempts_total: number
  /** 逐課題累計（做過／錯咗）。2026-09-07 起重新上傳（憲章 §16.E，2026-09-04 雙簽）。 */
  dse_topic_stats?: Record<string, unknown>
  /**
   * 未完成嗰節練習，包括 `answers[].selectedZh`（＝答案原文）。
   * 2026-09-08 起上傳 —— 憲章 §16.E 約束 5 已修訂，見 snapshotLocal 說明。
   */
  dse_active_session?: ActiveSession | null
  /**
   * 錯因自診紀錄，包括 `selected` / `correct`（＝答案原文）。
   * 2026-09-08 起上傳 —— 同上。
   */
  dse_reverse_log?: unknown[]
  /**
   * Elective units per subject, e.g. { physics: { units: [...], updatedAt } }.
   * Uploaded from 2026-09-26 (Yuna, charter §16.E). A choice, not something written.
   */
  dse_electives?: Record<string, unknown>
  /**
   * 收藏＋刪除墓碑（2026-12-16 批准審計修復）。只存指標（科目＋題 id＋課題
   * 標籤＋資料夾），唔存題目全文。undefined＝舊快照／本機未收藏過，唔郁對方。
   */
  dse_bookmarks?: { items: Bookmark[]; deleted: BookmarkTombstone[] }
  updatedAt: number | null // last local change (device wall-clock ms)
  syncedAt: number | null // last cloud merge on THIS device
  // 2026-12-20 三批 extra key（考試日／筆記收藏／偏好／草稿／日誌等）
  // 形狀同合併規則見 lib/syncExtra.ts；欄名就係 localStorage key 本身。
}

export interface CloudData {
  progress: Snapshot | null
  updated_at: string | null // server timestamptz of the cloud row
}

/**
 * Snapshot the current local progress for upload / comparison.
 *
 * ══ 2026-08-26 資料邊界修正（P0，Brian／Yuna 批准）══
 *
 * 【剔走 dse_active_session】——「答案原文」唔可以離開部機。
 * 該物件嘅 `answers[].selectedZh` 係學生揀嗰個選項嘅【文字內容】，之前會連同
 * user_id 一齊 upsert 入 Supabase `user_progress.progress_data`。三份安全文件
 * 都明文禁止（「作答內容」「答案原文」「人工閱讀個人作答」）。
 *
 * 點解係整個剔走，而唔係淨係剝走 `selectedZh`：
 *   · `answers[]` 入面【冇】questionId 欄位（題目 id 喺平行陣列 `questionIds`），
 *     所以「只保留 questionId」呢個做法喺呢個結構度做唔到。
 *   · `isCorrect` 剝唔得 —— PracticeSession.tsx:552 靠佢計分
 *     （`newAnswers.filter(a => a?.isCorrect).length`）。剝咗，跨機續做嘅學生
 *     會見到一個【靜靜計錯咗】嘅分數，比私隱問題更差。
 *   · `selectedZh` 亦剝唔得 —— PracticeSession.tsx:592 喺節末要用佢砌
 *     `/api/result/verify` 嘅覆核 payload；剝咗，之前答過嗰啲題會被當成冇作答。
 *   → 所以唯一唔會整錯分數、又完全止血嘅做法，就係唔上傳。
 *
 * 犧牲咗嘅：喺【另一部機】接住做未完成嗰節。同一部機續做完全冇影響
 * （localStorage 一個字都冇郁），做完嘅結果亦照樣經 `dse_progress` 同步。
 *
 * 【dse_topic_stats 已於 2026-09-07 重新加入】—— 2026-08-25 曾經剔走，
 * 但憲章 §16.E 已於 2026-09-04 由 Brian ＋ Yuna 雙簽【明文批准】此 key 上雲
 * （執行第 1 點：「已批准：dse_progress、dse_free_attempts_total、
 * dse_topic_stats」）。代碼一直未跟，形成憲章同實作漂移 ——
 * 條文批准咗，學生換部機雷達圖依然由零開始。此處補回。
 *
 * §16.E 七條約束全部維持：只限用戶本人查閱（/api/progress 已按
 * session user_id 綁定）、禁止third party、禁止跨用戶比較、唔做付費牆。
 *
 * ⚠️ 空物件唔上傳 —— 見下面 topicStats 段。`applyLocal` 用
 * `if (s.dse_topic_stats)` 判斷，而 `{}` 喺 JS 係 truthy，所以一部
 * 【未累積過】嘅新機一旦上傳 `{}`，就會將雲端已有嘅雷達數據洗白。
 * 只喺有內容時先帶呢個欄位，`undefined` 對 applyLocal 嚟講＝「唔好郁」。
 *
 * ══ 2026-09-08 修訂：答案原文改為上雲（憲章 §16.E 約束 5 已修訂）══
 *
 * 【dse_active_session ＋ dse_reverse_log 現在會上傳】，兩者都含答案原文
 * （前者 `answers[].selectedZh`，後者 `selected` / `correct`）。
 *
 * 裁決：Yuna（COO）2026-09-08 就本條單獨開題並選定「選項 C：整個上傳」，
 * 理由係跨裝置連續性 —— 手機做到一半，返到屋企用 iPad 接唔返，對焦慮症
 * 同 SEN 學生造成嘅打擊，大過答案原文留喺 server 嘅風險。
 * 憲章 §1.1「學生成效與長期信任為最高原則」。
 * ✅ Brian（CEO）2026-09-09 副署 —— 雙簽完成，正式生效（docs/charter.md §16.E 約束 5）。
 *   （原本寫住「⬜ 待 Brian 副署」，副署之後冇人返嚟改。2026-09-25 另一份外部審查
 *   就係讀咗呢句，建議「Brian 補簽或者先暫停上雲」—— 一句過期註釋，差啲令一個
 *   已經生效嘅決定被當成未生效而停咗。以憲章為準。）
 * 修訂全文：docs/charter-amendment-2026-09-08.md
 *
 * 【點解之前禁】（保留存檔，唔好當佢消失咗）：2026-08-26 修正嘅起因，係
 * `selectedZh` 曾經【冇人為呢件事做過決定】就連同 user_id upsert 咗上雲。
 * 今次唔同嘅唔係風險大細，係【有冇人決定過】—— 前者係漏，後者係簽咗名嘅取捨。
 *
 * 【同時生效嘅約束】：
 *   · 只限用戶本人查閱 —— /api/progress 按 session user_id 綁定，
 *     admin 面板明文唔掂呢兩個 key（見 app/api/admin/users/stats/route.ts 檔頭）
 *   · 禁止向任何第三方提供、禁止跨用戶匯總比較（§16.E 約束 2／3 不變）
 *   · 私隱頁必須同步講明 —— 已改（app/privacy/PrivacyClient.tsx）
 *   · active session 交卷即 `clearActiveSession()`，所以係短暫嘅；
 *     reverse log 有 CAP 200（lib/reverseLog.ts:33），唔會無限增長
 *
 * ⚠️ 空陣列／空物件唔上傳 —— `applyLocal` 用 truthy 判斷，
 * 一部未累積過嘅新機一旦上傳空值，就會將雲端已有嘅嘢洗白，而且冇聲。
 */
export function snapshotLocal(): Snapshot {
  // 只喺真係累積過先帶呢個欄位 —— 空物件會經 applyLocal 洗走雲端已有嘅雷達。
  const topicStats = readJSON<Record<string, unknown>>(KEYS.topicStats, {})
  const hasTopicStats = topicStats && Object.keys(topicStats).length > 0
  // `null` 同「個 key 根本唔存在」係兩件事：前者代表「嗰節喺呢部機做完咗」，
  // 要傳上去叫其他機清走；後者代表「呢部機冇資料」，唔應該覆蓋雲端。
  // 所以要睇 raw string，唔可以只睇 parse 完嘅值。
  const rawActive = typeof localStorage !== 'undefined' ? localStorage.getItem(ACTIVE_SESSION_KEY) : null
  const activeSession = rawActive === null ? undefined : readJSON<ActiveSession | null>(ACTIVE_SESSION_KEY, null)
 const reverseLog = readJSON<unknown[]>(KEYS.reverseLog, [])
 const electives = readJSON<Record<string, unknown>>(KEYS.electives, {})
  const hasElectives = electives && typeof electives === 'object' && Object.keys(electives).length > 0
  const bookmarkItems = getBookmarks()
  const bookmarkDeleted = getBookmarkTombstones()
  const hasBookmarks = bookmarkItems.length > 0 || bookmarkDeleted.length > 0
  return {
    // C1: progress lives in memory (lib/progress.ts), not localStorage.
    dse_progress: loadAttempts() as unknown[],
    dse_free_attempts_total: readNum(KEYS.counter) ?? 0,
    ...(hasTopicStats ? { dse_topic_stats: topicStats } : {}),
    // `null` 有意義（＝嗰節喺呢部機做完咗，要通知其他機清走），所以照帶。
    ...(activeSession !== undefined ? { dse_active_session: activeSession } : {}),
    ...(reverseLog.length > 0 ? { dse_reverse_log: reverseLog } : {}),
    // Only when there is a choice: an empty object would not wipe the cloud copy
    // (mergeElectives keeps both sides), but there is no reason to send it.
    ...(hasElectives ? { dse_electives: electives } : {}),
    // 空收藏唔上傳：一部未收藏過嘅新機唔可以洗走雲端收藏。刪到一條都冇嗰陣
    // 墓碑非空，照上傳，刪除先傳得到去其他機。
    ...(hasBookmarks ? { dse_bookmarks: { items: bookmarkItems, deleted: bookmarkDeleted } } : {}),
    // 2026-12-20 三批：考試日、筆記收藏、偏好、休息日、複習完成、草稿、日誌。
    // collectExtra 有空值保護：本機冇又未改過嘅 key 唔帶，新機唔洗雲端。
    ...collectExtra(),
    updatedAt: readNum(UPDATED_AT),
    syncedAt: readNum(SYNCED_AT),
  }
}

// ── 逐課題統計嘅 CRDT 合併 —— 2026-09-11 ────────────────────────────────────
//
// 決策：2026-09-11 簽署「實作基於 Timestamp 的增量 Union 策略」。
// 此前呢個欄位刻意跟贏家，scripts/sync-conflict-repro.mts 情境 4 長期留紅。
//
// ══ 點解唔可以就咁相加或者取 max ══
// 每部機嘅 { total, wrong } 係【該機對累積歷史嘅視角】，唔係增量：
//   · 相加   → 共同歷史被雙計（兩部機都見過嗰 20 題會變成 40 題）
//   · 取 max → 掉失較細嗰邊嘅增量
//   · 跟贏家 → 掉失輸嗰邊全部
//
// ══ 實際做法：三方合併（3-way merge）══
// 本機額外記住一個【基準】—— 上次同雲端一致嗰一刻嘅數字。於是：
//
//     本機自上次同步之後嘅增量 = local − base
//     合併結果 = cloud + 嗰個增量
//
// 共同歷史已經包含喺 cloud 入面，所以只加一次，唔會雙計；
// 而另一部機嘅增量亦已經喺 cloud 入面，所以唔會掉失。
// 呢個就係「基於時間點基準嘅增量 union」—— 基準嘅時間點由 markTopicBase()
// 喺每次成功 push 或 applyLocal 之後蓋章。
//
// ══ 兩個保護 ══
// ① `Math.max(…, lv)` 唔係裝飾：一個喺 base 入面、但已經唔喺 cloud 入面嘅
//    課題（雲端行被一部冇該課題嘅機覆蓋過），delta 會扣走 base 嗰部分，
//    結果反而細過本機現有值。夾住本機值就保證合併【永不倒退】。
// ② 冇基準嗰陣（第一次同步、或者舊裝置未蓋過章）退回【逐欄取 max】。
//    保守：寧可少計一部機嘅未同步增量，都唔可以雙計 ——
//    雙計會令學生嘅雷達顯示佢做過根本冇做過嘅題數，而且冇辦法事後分辨。
interface TopicStatEntry {
  total?: number
  wrong?: number
  [k: string]: unknown
}
type TopicStatMap = Record<string, TopicStatEntry>

/** 非負有限數先算數；其餘（NaN／負數／字串）一律當 0。 */
const statNum = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0

/** 讀本機基準。冇、壞、或者喺 server 上一律回 null（＝退回取 max）。 */
function readTopicBase(): TopicStatMap | null {
  if (!isBrowser()) return null
  try {
    const raw = localStorage.getItem(TOPIC_BASE)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as TopicStatMap)
      : null
  } catch {
    return null
  }
}

/**
 * 蓋章：記低「本機同雲端而家一致」嗰一刻嘅課題統計。
 *
 * ⚠️ 成功 push 之後【一定要】叫 —— push 會令雲端等於本機，基準唔跟住郁嘅話，
 *    下次合併計出嚟嘅 delta 會包含雲端【已經有】嘅部分，即係雙計。
 *    applyLocal 亦會自己蓋章（合併完之後本機就係新基準）。
 */
export function markTopicBase(stats: unknown): void {
  if (!isBrowser()) return
  try {
    if (stats && typeof stats === 'object' && !Array.isArray(stats)) {
      localStorage.setItem(TOPIC_BASE, JSON.stringify(stats))
    }
  } catch {
    /* quota / private mode —— 冇基準只會退回取 max，唔會出錯數 */
  }
}

/**
 * 三方合併逐課題統計。`base` 為 null 時退回逐欄取 max（保守，永不雙計）。
 * export 出嚟純為咗測試同 repro 腳本可以注入基準。
 */
export function mergeTopicStats(
  local: TopicStatMap | undefined,
  cloud: TopicStatMap | undefined,
  base: TopicStatMap | null,
): TopicStatMap | undefined {
  if (!local && !cloud) return undefined
  const L = local ?? {}
  const C = cloud ?? {}
  const out: TopicStatMap = {}
  for (const key of new Set([...Object.keys(L), ...Object.keys(C)])) {
    const l = L[key]
    const c = C[key]
    // 標籤等中繼資料：本機較新者優先，雲端補底。
    const meta: TopicStatEntry = { ...(c ?? {}), ...(l ?? {}) }
    const fold = (f: 'total' | 'wrong'): number => {
      const lv = statNum(l?.[f])
      const cv = statNum(c?.[f])
      if (base == null) return Math.max(lv, cv) // 保護 ②
      const delta = Math.max(0, lv - statNum(base[key]?.[f]))
      return Math.max(cv + delta, lv) // 保護 ①
    }
    const total = fold('total')
    // 答錯數永遠唔可以多過做過數 —— 兩個欄位各自合併，理論上有機會撞穿，
    // 而一個 wrong > total 嘅課題會令正確率變成負數（recalibrate 嘅衛生閘會剔走佢，
    // 即係嗰個課題喺雷達上直接消失）。喺呢度夾住，唔好留畀下游執。
    out[key] = { ...meta, total, wrong: Math.min(fold('wrong'), total) }
  }
  return out
}

// "Completeness" score — bigger means more effort to preserve (防線 E 情境 B,
// "數值較大者 / 較完整者"). Attempts dominate; topic volume and the counter break ties.
function score(s: Snapshot): number {
  const attempts = Array.isArray(s.dse_progress) ? s.dse_progress.length : 0
  let topicTotal = 0
  for (const v of Object.values(s.dse_topic_stats || {})) {
    const t = (v as { total?: number } | null)?.total
    if (typeof t === 'number') topicTotal += t
  }
  const counter = Number(s.dse_free_attempts_total) || 0
  // ⚠️ 未完成嗰節同錯因自診【一定要計入】。
  //    2026-09-10 實測（lib/__tests__/cross-device-e2e.test.mts ①）：
  //    學生喺手機做到第 5 題，跳去一部【從未同步過】嘅機（新電腦、學校電腦、
  //    重灌完個瀏覽器），兩邊 score 都係 0，而防線 B 嘅平手判本機贏 ——
  //    嗰半節就【靜靜哋冇咗】，學生要由第一題重做。
  //
  //    佢哋刻意擺喺 attempts 以下同一個檔次（同 topicTotal / counter 一齊）：
  //    做完嘅節永遠重過未完成嘅節，所以呢個改動只會喺原本平手嗰啲情況度分到勝負，
  //    唔會令一份較少嘅快照贏過一份較多嘅。
  const inflight = Array.isArray(s.dse_active_session?.answers) ? s.dse_active_session.answers.length : 0
  const diagnosed = Array.isArray(s.dse_reverse_log) ? s.dse_reverse_log.length : 0
  return attempts * 1000 + topicTotal + counter + inflight + diagnosed
}

/**
 * Smart merge (防線 E). Returns the winning snapshot — never blindly wipes effort:
 *  - A: no cloud row yet → keep local (it gets pushed up).
 *  - B: this device has never synced (no `syncedAt`) → the more COMPLETE side wins.
 *  - C: this device has synced before → the NEWER change wins (by wall-clock).
 */
export function mergeSnapshots(
  local: Snapshot,
  cloud: CloudData,
  /** 課題統計嘅基準。唔傳就由本機讀 —— 測試同 repro 腳本靠呢個參數注入。 */
  topicBase?: TopicStatMap | null,
): Snapshot {
  const cloudSnap = cloud.progress
  if (!cloudSnap) return local // A

  // ── 邊一邊「贏」———————————————————————————————————————————————————
  // 呢段邏輯逐字不變（防線 A／B／C）。贏家決定嗰啲【唔可以合併】嘅欄位：
  // active session（一節就係一節，冇得合併）、topic stats（見下面）、時間戳。
  let winner: Snapshot
  if (local.syncedAt == null) {
    // B — avoid clobbering: take whichever side has more data.
    winner = score(local) >= score(cloudSnap) ? local : cloudSnap
  } else {
    // C — both ends are established; newest local change wins.
    const localT = local.updatedAt ?? 0
    const cloudT = cloudSnap.updatedAt ?? (cloud.updated_at ? Date.parse(cloud.updated_at) : 0)
    winner = localT >= cloudT ? local : cloudSnap
  }

  // ── 2026-09-10：append-only 嘅欄位改為【union】而唔係跟贏家 ────────────────
  //
  // 點解要改：原本成個函數 `return local` 或者 `return cloudSnap`，即係整份
  // 快照二選一。輸嗰邊嘅 `dse_progress` 陣列連同入面所有節，一次過被丟棄。
  //
  // 實測重現（scripts/sync-conflict-repro.mts，4 個情境跑咗 3 個掉失）：
  //   · 兩部機各自離線做題 → 掉失一節
  //   · 三裝置並行（Mobile→iPad→Desktop）→ 掉失一節
  //
  // 點解一直冇人察覺：單一裝置用戶永遠撞唔到；兩部機順序使用亦撞唔到，
  // 因為較新嗰邊本身已經包含較舊嗰邊。只有【兩邊各自離線做過題】先會掉。
  //
  // 點解 union 係安全嘅：`dse_progress` 同 `dse_reverse_log` 都係 append-only
  // 而且每條記錄自帶時間戳（AttemptRecord.timestamp / ReverseLogEntry.ts）。
  // Union 只會【加返】被丟棄嘅記錄，數學上唔可能刪走任何一條 ——
  // 即係最壞情況等於改動前，唔存在「改完之後掉多咗」呢個可能。
  //
  // ⚠️ `dse_topic_stats` 由 2026-09-11 起行【三方增量合併】，唔再跟贏家 ——
  //    見上面 mergeTopicStats 嘅說明。情境 4 因此轉綠。
  const mergedProgress = unionBy(
    asArray(local.dse_progress),
    asArray(cloudSnap.dse_progress),
    (r) => `${(r as { timestamp?: number })?.timestamp ?? ''}|${(r as { subjectId?: string })?.subjectId ?? ''}`,
    (a, b) => ((a as { timestamp?: number })?.timestamp ?? 0) - ((b as { timestamp?: number })?.timestamp ?? 0), // push 順序＝舊到新
  )
  // reverse log 用 unshift 寫入（新到舊），並有 CAP 200（lib/reverseLog.ts:33）。
  // Union 之後照樣新到舊排並截 200，唔可以無視個 CAP —— 否則同步會令本機
  // 嘅日誌長過本機自己寫得出嘅上限。
  const mergedReverse = unionBy(
    asArray(local.dse_reverse_log),
    asArray(cloudSnap.dse_reverse_log),
    (r) => `${(r as { ts?: number })?.ts ?? ''}|${(r as { questionId?: string })?.questionId ?? ''}`,
    (a, b) => ((b as { ts?: number })?.ts ?? 0) - ((a as { ts?: number })?.ts ?? 0), // unshift 順序＝新到舊
  ).slice(0, REVERSE_LOG_CAP)

  const out: Snapshot = {
    ...winner,
    dse_progress: mergedProgress,
    // 計數器唔可以跟贏家 —— 贏家嗰邊嘅數可能細過合併後嘅實際節數。
    // 取三者最大值，保證同步之後永遠唔會倒退。
    dse_free_attempts_total: Math.max(
      Number(local.dse_free_attempts_total) || 0,
      Number(cloudSnap.dse_free_attempts_total) || 0,
      mergedProgress.length,
    ),
  }
  // `undefined` 同「空陣列」係兩件事：前者代表舊快照冇呢個欄位，applyLocal
  // 見到 undefined 會【唔郁】本機資料。所以合併結果為空就唔好帶呢個欄位出去，
  // 否則會把一部有日誌嘅機洗成空白（同 snapshotLocal 嗰個空物件陷阱同源）。
  if (mergedReverse.length > 0) out.dse_reverse_log = mergedReverse
  else if (winner.dse_reverse_log !== undefined) out.dse_reverse_log = winner.dse_reverse_log

  // 逐課題統計：三方增量合併（2026-09-11 簽署）。同 reverse log 一樣，
  // 合併唔出嘢就唔好帶呢個欄位出去 —— `undefined` 代表「唔郁本機」，
  // 而 `{}` 會把一部有雷達數據嘅機洗成空白。
  const mergedTopics = mergeTopicStats(
    local.dse_topic_stats as TopicStatMap | undefined,
    cloudSnap.dse_topic_stats as TopicStatMap | undefined,
    topicBase === undefined ? readTopicBase() : topicBase,
  )
  if (mergedTopics && Object.keys(mergedTopics).length > 0) out.dse_topic_stats = mergedTopics
  else if (winner.dse_topic_stats !== undefined) out.dse_topic_stats = winner.dse_topic_stats

  const mergedBookmarks = mergeBookmarks(local.dse_bookmarks, cloudSnap.dse_bookmarks)
  if (mergedBookmarks) out.dse_bookmarks = mergedBookmarks
  else delete out.dse_bookmarks

  const mergedElectives = mergeElectives(local.dse_electives, cloudSnap.dse_electives)
  if (Object.keys(mergedElectives).length > 0) out.dse_electives = mergedElectives
  else delete out.dse_electives

  // 2026-12-20 三批 extra：逐類合併（跟較新／union＋墓碑，見 lib/syncExtra.ts）。
  // 先清走 winner 帶入嚟嘅 extra 原值，再放合併結果，避免輸嗰邊殘留。
  for (const k of EXTRA_KEYS) delete out[k]
  Object.assign(out, mergeExtra(local, cloudSnap, winner === local))

  return out
}

/** 雲端收藏逐條驗形：server 只做 key 白名單，內容形狀由呢度把關。 */
function cleanBookmarks(v: unknown): { items: Bookmark[]; deleted: BookmarkTombstone[] } | undefined {
  if (!v || typeof v !== 'object') return undefined
  const o = v as { items?: unknown; deleted?: unknown }
  const str = (x: unknown, max: number) => typeof x === 'string' && x.length > 0 && x.length <= max
  const items = (Array.isArray(o.items) ? o.items : []).filter((b): b is Bookmark => {
    const x = b as Partial<Bookmark>
    return str(x?.subjectId, 64) && str(x?.questionId, 100) && typeof x?.ts === 'number' && Number.isFinite(x.ts)
  }).map((b) => ({
    subjectId: b.subjectId, questionId: b.questionId,
    topic: typeof b.topic === 'string' ? b.topic.slice(0, 128) : '',
    folder: typeof b.folder === 'string' && b.folder ? b.folder.slice(0, 20) : '未分類',
    ts: b.ts,
  })).slice(0, 300)
  const deleted = (Array.isArray(o.deleted) ? o.deleted : []).filter((t): t is BookmarkTombstone => {
    const x = t as Partial<BookmarkTombstone>
    return str(x?.subjectId, 64) && str(x?.questionId, 100) && typeof x?.ts === 'number' && Number.isFinite(x.ts)
  }).slice(0, 300)
  return { items, deleted }
}

/**
 * 收藏合併：兩邊 union，同一題以 ts 較新者為準（改分類會更新 ts）；
 * 墓碑 ts >= 收藏 ts 就刪走，之後重新收藏（ts 更新）會贏返墓碑。
 */
export function mergeBookmarks(
  local: { items: Bookmark[]; deleted: BookmarkTombstone[] } | undefined,
  cloud: { items: Bookmark[]; deleted: BookmarkTombstone[] } | undefined,
): { items: Bookmark[]; deleted: BookmarkTombstone[] } | undefined {
  const L = cleanBookmarks(local)
  const C = cleanBookmarks(cloud)
  if (!L && !C) return undefined
  const key = (x: { subjectId: string; questionId: string }) => `${x.subjectId}|${x.questionId}`
  const items = new Map<string, Bookmark>()
  for (const b of [...(C?.items ?? []), ...(L?.items ?? [])]) {
    const prev = items.get(key(b))
    if (!prev || b.ts >= prev.ts) items.set(key(b), b)
  }
  const deleted = new Map<string, BookmarkTombstone>()
  for (const t of [...(C?.deleted ?? []), ...(L?.deleted ?? [])]) {
    const prev = deleted.get(key(t))
    if (!prev || t.ts >= prev.ts) deleted.set(key(t), t)
  }
  for (const [k, t] of deleted) {
    const b = items.get(k)
    if (b && t.ts >= b.ts) items.delete(k)
    else if (b) deleted.delete(k) // 重新收藏贏咗，墓碑冇存在意義
  }
  return {
    items: [...items.values()].sort((a, b) => b.ts - a.ts).slice(0, 300),
    deleted: [...deleted.values()].sort((a, b) => b.ts - a.ts).slice(0, 300),
  }
}

/**
 * Elective choices: per subject, the newer choice wins (its own updatedAt; a choice
 * without one counts as oldest). A tie keeps this device's choice. A subject chosen
 * on only one side is kept, so choosing physics on the phone and BAFS on the laptop
 * ends with both.
 */
export function mergeElectives(
  local: Record<string, unknown> | undefined,
 cloud: Record<string, unknown> | undefined,
): Record<string, unknown> {
  const L = local && typeof local === 'object' ? local : {}
  const C = cloud && typeof cloud === 'object' ? cloud : {}
  const at = (v: unknown) => {
    const t = (v as { updatedAt?: unknown } | null)?.updatedAt
    return typeof t === 'number' && Number.isFinite(t) ? t : 0
  }
  const out: Record<string, unknown> = {}
  for (const subject of new Set([...Object.keys(L), ...Object.keys(C)])) {
    const l = L[subject]
    const c = C[subject]
    out[subject] = l === undefined ? c : c === undefined ? l : at(c) > at(l) ? c : l
  }
  return out
}

/** reverse log 上限，同 lib/reverseLog.ts 嘅 CAP 一致。 */
const REVERSE_LOG_CAP = 200

const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : [])

/**
 * 兩個 append-only 陣列嘅聯集，按 `key` 去重，再按 `cmp` 排序。
 *
 * 去重鍵用「時間戳 ＋ 識別欄」而唔係整條記錄 JSON：同一條記錄喺兩部機之間
 * 來回同步之後，欄位次序或者 optional 欄可能唔完全一樣（例如 `topicEn`
 * 係 2026-08-23 之後先加），JSON 比對會當佢哋係兩條而造成重複。
 */
function unionBy(
  a: unknown[],
  b: unknown[],
  key: (r: unknown) => string,
  cmp: (x: unknown, y: unknown) => number,
): unknown[] {
  const seen = new Set<string>()
  const out: unknown[] = []
  for (const r of [...a, ...b]) {
    const k = key(r)
    if (seen.has(k)) continue
    seen.add(k)
    out.push(r)
  }
  return out.sort(cmp)
}

/** Write a winning snapshot back to local storage + stamp the sync markers. */
export function applyLocal(s: Snapshot): void {
  if (!isBrowser()) return
  try {
    // C1: never persist attempt history to localStorage.
    replaceAttempts(
      Array.isArray(s.dse_progress) ? (s.dse_progress as AttemptRecord[]) : [],
    )
    // Purge any legacy long-lived key left from pre-rebuild builds.
    try {
      localStorage.removeItem(KEYS.progress)
    } catch {
      /* ignore */
    }
    localStorage.setItem(KEYS.counter, String(Number(s.dse_free_attempts_total) || 0))
    // ⚠️ 唔可以寫成 `s.dse_topic_stats ?? {}` —— 而家 snapshotLocal 唔再帶呢個欄位，
    // 一律 `?? {}` 會將本機累積咗嘅課題統計【洗成空白】。同 active session 一樣：
    // 有值先覆蓋，`{}`（換用戶嘅乾淨石板）先清走，`undefined` 就唔郁。
    if (s.dse_topic_stats) {
      localStorage.setItem(KEYS.topicStats, JSON.stringify(s.dse_topic_stats))
      // 合併完之後，本機就係新嘅基準 —— 下次合併由呢一點起計增量。
      markTopicBase(s.dse_topic_stats)
    }
    // In-progress run: adopt the winner's. An explicit null means the run was finished
    // (or abandoned) on the winning device, so clear it here too. `undefined` means the
    // snapshot predates this field — leave whatever this device has untouched.
    if (s.dse_active_session) {
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(s.dse_active_session))
    } else if (s.dse_active_session === null) {
      // ⚠️ 寫 'null'，唔係 removeItem。
      //    removeItem 之後，呢部機下次 snapshotLocal 會出 `undefined`（＝「呢部機
      //    冇資料，唔好郁雲端」），於是「嗰節做完咗」呢個訊號就喺佢手上斷咗 ——
      //    一部由頭到尾離線嘅第三部機，永遠等唔到通知，會一路 offer 一節
      //    其實已經交咗卷嘅練習。寫 'null' 令個訊號一路傳得落去。
      localStorage.setItem(ACTIVE_SESSION_KEY, 'null')
    }
    // 錯因自診紀錄。同 topic stats 一樣：有值先覆蓋，`undefined` 就唔郁 ——
    // 唔可以 `?? []`，否則一部舊快照就會將本機累積咗嘅自診記錄洗走。
    if (Array.isArray(s.dse_reverse_log)) {
      localStorage.setItem(KEYS.reverseLog, JSON.stringify(s.dse_reverse_log))
    }
    // 收藏：有值先覆蓋（包括空 items＝另一部機刪晒／換用戶乾淨石板）；
    // undefined＝舊快照冇呢欄，唔郁本機。普通事件通知 UI，唔觸發再上傳。
    const cleanBm = cleanBookmarks(s.dse_bookmarks)
    if (cleanBm) {
      localStorage.setItem(KEYS.bookmarks, JSON.stringify(cleanBm.items))
      localStorage.setItem(BOOKMARK_TOMBSTONES_KEY, JSON.stringify(cleanBm.deleted))
      window.dispatchEvent(new Event('dse-bookmarks'))
    }
    if (s.dse_electives && typeof s.dse_electives === 'object') {
      localStorage.setItem(KEYS.electives, JSON.stringify(s.dse_electives))
      window.dispatchEvent(new Event(ELECTIVES_EVENT))
    }
    // 2026-12-20 三批 extra 寫返本機（有欄先郁，舊快照冇欄唔郁）。
    applyExtra(s)
    const now = Date.now()
    localStorage.setItem(UPDATED_AT, String(now))
    localStorage.setItem(SYNCED_AT, String(now))
  } catch {
    /* quota / private mode — soft sync, ignore */
  }
}

/** An empty snapshot — used to give a different user a clean local slate. */
export function emptySnapshot(): Snapshot {
  return {
    dse_progress: [],
    dse_free_attempts_total: 0,
    dse_topic_stats: {},
    dse_active_session: null,
    dse_electives: {},
    dse_bookmarks: { items: [], deleted: [] },
    // 換用戶乾淨石板：extra 全部清走，唔漏上一個用戶嘅草稿／日誌／偏好。
    ...emptyExtra(),
    updatedAt: null,
    syncedAt: null,
  }
}

/** The user id this device's local data last synced as (null if never). */
/**
 * True when this device may hold learning data newer than the last successful cloud merge.
 * Used on logout (D5／S5): try sync first; if still dirty, force an explicit abandon choice.
 */
export function hasUnsyncedLocalProgress(): boolean {
  if (!isBrowser()) return false
  const updated = readNum(UPDATED_AT)
  const synced = readNum(SYNCED_AT)
  if (updated != null && (synced == null || updated > synced)) return true
  // Tab-memory attempts (C1) that never bumped UPDATED_AT still count as local effort.
  try {
    if (loadAttempts().length > 0 && synced == null) return true
  } catch {
    /* ignore */
  }
  return false
}

export function getSyncOwner(): string | null {
  if (!isBrowser()) return null
  try {
    return localStorage.getItem(SYNC_OWNER)
  } catch {
    return null
  }
}
export function setSyncOwner(id: string): void {
  if (!isBrowser()) return
  try {
    localStorage.setItem(SYNC_OWNER, id)
  } catch {
    /* ignore */
  }
}

/**
 * Call after any LOCAL progress write (quiz finished, counter incremented, etc.).
 * Stamps the local change time and pings the sync layer (debounced push + reactive
 * re-render). SSR-safe no-op on the server.
 */
export function notifyProgressChanged(): void {
  if (!isBrowser()) return
  try {
    localStorage.setItem(UPDATED_AT, String(Date.now()))
    window.dispatchEvent(new Event(PROGRESS_EVENT))
  } catch {
    /* ignore */
  }
}
