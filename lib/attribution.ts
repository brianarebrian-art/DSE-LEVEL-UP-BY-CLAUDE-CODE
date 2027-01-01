// 聚合量度（2026-12-21 A 量度優先，何善恒 Brian 批准）。
//
// 紅線：
// - 對外連結只用 https://www.dselevelup.com，唔加路徑、唔加 UTM。
//   舊版將入站 UTM 傳播去站內連結，呢版停用：withAttribution 原樣返回。
// - 事件只送白名單事件名同類別屬性，唔送帳戶、電郵、題目、答案、付款資料。
// - 共用屬性只有兩樣：登入狀態類別同 referrer 來源類別
//   （google／threads／instagram／none／other）。來源即時由 document.referrer
//   分類，唔寫 localStorage／sessionStorage／cookie，唔儲存原始 referrer。
//   App 內開連結可能冇 referrer，會歸 none，呢個係已知限制。
// - 登入狀態由 AuthProvider 寫入本檔記憶體變數，唔落任何儲存。
// - Vercel Web Analytics script 只喺 production 載入（app/layout.tsx），
//   preview／本機唔載，內部測試唔污染學生數字。

export const SITE_LINK = 'https://www.dselevelup.com'

/** 對外連結一律根域名。保留舊名，值全部收斂去 SITE_LINK。 */
export const BIO_LINKS = {
  threads: SITE_LINK,
  instagram: SITE_LINK,
  share: SITE_LINK,
} as const

/**
 * 已停用 UTM 傳播（2026-12-21）。保留簽名俾現有呼叫點，
 * 原樣返回 href，唔再附加任何 utm_* 參數。
 */
export function withAttribution(href: string, search?: string): string {
  void search
  return href
}

export function currentSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search
}

/** 事件白名單：唔喺名單入面嘅事件一律唔送。 */
export const AGGREGATE_EVENTS = [
  'practice_start_click',
  'share_practice_click',
  'practice_start',
  'practice_question_answered',
  'practice_complete',
  'practice_exit',
  'signup_prompt_view',
  'signup_prompt_dismiss',
  'print_entry_click',
] as const

export type AggregateEvent = (typeof AGGREGATE_EVENTS)[number]

const EVENT_SET = new Set<string>(AGGREGATE_EVENTS)

/** placement 白名單：入口／提示位置類別，唔接受自由文字。 */
const PLACEMENTS = new Set([
  'home_hero',
  'home_quick',
  'home_demo',
  'subjects_card',
  'subjects_topic',
  'subjects_recent',
  'subject_combined',
  'subject_written',
  'subject_topic',
  'subject_topic_written',
  'subject_timed',
  'site',
  'practice_back',
  'enough_today',
  'guest_gate',
  'practice_sync_invite',
  'subjects_guest_banner',
  'result_signup_prompt',
  'result',
  'subjects_header',
  'home_print',
  'dashboard_next',
  'start_nav',
  'continue',
])

const FORMATS = new Set(['mc', 'written', 'mixed'])
const SECONDARY_ACTIONS = new Set(['close', 'result', 'notes'])
const ANSWERED_BUCKETS = new Set(['0', '1', '2_4', '5_9', '10plus'])

/** 已答題數分桶：只送範圍，唔送逐人精確行為序列以外嘅嘢。 */
export function answeredBucket(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return '0'
  if (count === 1) return '1'
  if (count <= 4) return '2_4'
  if (count <= 9) return '5_9'
  return '10plus'
}

export type AuthStateCategory = 'signed_in' | 'guest' | 'unknown'
export type SourceCategory = 'google' | 'threads' | 'instagram' | 'none' | 'other'

// 登入狀態只放記憶體。AuthProvider 每次狀態變化時更新，唔儲存。
let authStateCategory: AuthStateCategory = 'unknown'

export function setAggregateAuthState(status: 'loading' | 'authenticated' | 'unauthenticated'): void {
  authStateCategory =
    status === 'authenticated' ? 'signed_in' : status === 'unauthenticated' ? 'guest' : 'unknown'
}

/** referrer 即時分類。空、本站、解析唔到一律 none；唔儲存原始值。 */
export function classifyReferrer(referrer: string, ownHost?: string): SourceCategory {
  if (!referrer) return 'none'
  let host: string
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return 'none'
  }
  if (!host) return 'none'
  if (ownHost && host === ownHost.toLowerCase()) return 'none'
  if (host === 'dselevelup.com' || host === 'www.dselevelup.com') return 'none'
  if (host === 'threads.net' || host.endsWith('.threads.net') || host === 'threads.com' || host.endsWith('.threads.com')) {
    return 'threads'
  }
  if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram'
  if (/(^|\.)google\.[a-z.]+$/.test(host)) return 'google'
  return 'other'
}

const SUBJECT_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/
const QUESTION_INDEX_PATTERN = /^([1-9]|[12][0-9]|3[0-9]|40)$/

/**
 * 屬性白名單清洗：只留已知鍵同已知類別值。
 * auth_state／source_category 由系統加，呼叫者傳入嘅同名鍵會被覆寫。
 * 回傳 null 表示事件唔喺白名單，唔應該送出。
 */
export function sanitizeAggregateEvent(
  name: string,
  data: Record<string, string> = {},
  shared: { authState: AuthStateCategory; sourceCategory: SourceCategory },
): { name: AggregateEvent; data: Record<string, string> } | null {
  if (!EVENT_SET.has(name)) return null
  const safe: Record<string, string> = {}
  if (data.placement && PLACEMENTS.has(data.placement)) safe.placement = data.placement
  if (data.subject && SUBJECT_PATTERN.test(data.subject)) safe.subject = data.subject
  if (data.format && FORMATS.has(data.format)) safe.format = data.format
  if (data.question_index && QUESTION_INDEX_PATTERN.test(data.question_index)) {
    safe.question_index = data.question_index
  }
  if (data.answered_bucket && ANSWERED_BUCKETS.has(data.answered_bucket)) {
    safe.answered_bucket = data.answered_bucket
  }
  if (data.secondary_action && SECONDARY_ACTIONS.has(data.secondary_action)) {
    safe.secondary_action = data.secondary_action
  }
  safe.auth_state = shared.authState
  safe.source_category = shared.sourceCategory
  return { name: name as AggregateEvent, data: safe }
}

type VaFn = (command: string, payload?: Record<string, unknown>) => void

/** 總數事件：只送白名單事件名同類別屬性，唔送帳戶、電郵或題目內容。 */
export function trackAggregateEvent(name: AggregateEvent, data: Record<string, string> = {}): void {
  if (typeof window === 'undefined') return
  const payload = sanitizeAggregateEvent(name, data, {
    authState: authStateCategory,
    sourceCategory: classifyReferrer(document.referrer, window.location.hostname),
  })
  if (!payload) return
  const w = window as typeof window & { va?: VaFn; vaq?: unknown[] }
  if (typeof w.va !== 'function') {
    w.va = (...args: unknown[]) => { (w.vaq = w.vaq || []).push(args) }
  }
  w.va('event', payload)
}
