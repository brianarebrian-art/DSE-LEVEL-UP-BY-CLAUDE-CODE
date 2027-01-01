// 雲端同步三批（2026-12-20，何善恒 Brian 批准 B）嘅額外 key：
// 考試日、筆記收藏、介面偏好、休息日、複習完成、寫作草稿、邏輯日誌。
//
// 通道：沿用 user_progress 快照（lib/sync.ts），唔開新表、唔使 migration。
// 同意閘：SyncProvider 只喺同意現行私隱政策版本（2026-12-20.v1，含草稿／
// 日誌文字上雲明文）之後先同步，未同意唔會靜默上載舊文字。
//
// 合併規則逐類：
//   · 偏好／考試日／草稿：跟較新（wrapper { v, ts }，ts 係本機改動時間，
//     見 lib/syncMark.ts）。刪除＝v:null＋新 ts（墓碑），舊副本唔會復活。
//   · 筆記收藏：union＋刪除墓碑（同題目收藏 dse_bookmarks 一致）。
//   · 邏輯日誌：逐日 union，每日跟較新，刪除逐日墓碑。
//   · 複習完成：逐題 union，日期較後者贏（冇刪除 UI，唔使墓碑）。
//   · 空值保護：本機冇呢個 key 又冇改動時間戳＝唔帶呢欄（undefined），
//     新機唔可以洗走雲端。舊資料（有值冇時間戳）ts=0，雲端有時間戳就贏。
//
// 本機形狀唔變：UI 照讀原本 localStorage key。墓碑／時間戳係額外本機記帳：
//   dse_sync_extra_ts（lib/syncMark.ts）、dse-bookmarked-notes-deleted、
//   dse_logic_log_ts、dse_logic_log_deleted。呢啲唔係獨立 cloud key，
//   內容隨對應欄位嘅 wrapper 上雲。

import { CLOUD_EXTRA_EVENT, SYNC_EXTRA_TS_KEY, readSyncExtraTs } from '@/lib/syncMark'

export interface TimedValue {
  v: unknown
  ts: number
}

export interface NoteBookmark {
  subjectId: string
  topicId: string
  title: string
  ts: number
}
export interface NoteBookmarkTombstone {
  subjectId: string
  topicId: string
  ts: number
}
export interface NoteBookmarksSync {
  items: NoteBookmark[]
  deleted: NoteBookmarkTombstone[]
}
export interface LogicLogSync {
  notes: Record<string, string>
  ts: Record<string, number>
  deleted: Record<string, number>
}

/** 跟較新嘅 key（wrapper { v, ts }）。v 係本機原始值嘅清洗版。 */
export const EXTRA_LWW_KEYS = [
  'dse_exam_day_prefs',
  'dse_exam_planner_v1',
  'dse_exam_countdown',
  'dse-theme',
  'dse_locale',
  'dse_timer_choice',
  'dse_question_timer',
  'dse_session_timer',
  'dse_answer_sound',
  'dse_quiet_mode',
  'dse_rest_days',
  'dse-notes-font-scale',
  'dse_no_motion',
  'dse_focus_light',
  'dse_contrast_more',
  'dse_explain_always_full',
  'dse_sensei_prefs',
  'dse_writing_draft',
] as const

export const EXTRA_KEYS = [
  ...EXTRA_LWW_KEYS,
  'dse-bookmarked-notes',
  'dse_review_done',
  'dse_logic_log',
] as const

export type ExtraKey = (typeof EXTRA_KEYS)[number]
export type ExtraSnapshot = Partial<Record<ExtraKey, unknown>>

const NOTE_BM_KEY = 'dse-bookmarked-notes'
const NOTE_BM_DELETED_KEY = 'dse-bookmarked-notes-deleted'
const LOGIC_TS_KEY = 'dse_logic_log_ts'
const LOGIC_DELETED_KEY = 'dse_logic_log_deleted'

const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const tsNum = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0
const flag = (v: unknown) => (v === '1' || v === true ? '1' : v === '0' || v === false ? '0' : null)
const oneOf = (v: unknown, allowed: readonly string[]) =>
  typeof v === 'string' && allowed.includes(v) ? v : null

/** 逐 key 清洗值。唔合格回 null（＝呢欄唔成立，合併時當冇呢邊）。 */
export function cleanExtraValue(key: string, v: unknown): unknown {
  switch (key) {
    case 'dse_exam_day_prefs': {
      if (!isObj(v)) return null
      const num = (x: unknown, d: number) =>
        typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 240 ? Math.round(x) : d
      const place = (x: unknown) => {
        if (!isObj(x)) return null
        const g = (k: string) => str(x[k], 80)
        const c = (k: string, lo: number, hi: number) =>
          typeof x[k] === 'number' && Number.isFinite(x[k]) && (x[k] as number) >= lo && (x[k] as number) <= hi ? (x[k] as number) : null
        if (!g('nameZh') && !g('nameEn')) return null
        return {
          nameZh: g('nameZh'), nameEn: g('nameEn'), districtZh: g('districtZh'), districtEn: g('districtEn'),
          addressZh: g('addressZh'), addressEn: g('addressEn'),
          ...(str(x.detailZh, 160) ? { detailZh: str(x.detailZh, 160) } : {}),
          ...(str(x.detailEn, 160) ? { detailEn: str(x.detailEn, 160) } : {}),
          lat: c('lat', 22, 23), lng: c('lng', 113, 115),
          source: x.source === 'landsd' ? 'landsd' : 'als',
        }
      }
      const fromPlace = place(v.fromPlace)
      const toPlace = place(v.toPlace)
      const examTime = /^\d{2}:\d{2}$/.test(str(v.examTime, 5)) ? str(v.examTime, 5) : ''
      // 未確認草稿唔同步：缺已確認地點、座標或開考時間，呢欄當唔成立，
      // 唔可以覆蓋另一部機已確認資料。
      if (!fromPlace || !toPlace || fromPlace.lat === null || fromPlace.lng === null ||
          toPlace.lat === null || toPlace.lng === null || !examTime) return null
      return {
        examAt: str(v.examAt, 40),
        examKey: str(v.examKey, 40),
        examTime,
        mode: oneOf(v.mode, ['mtr', 'bus', 'self']) ?? 'mtr',
        from: str(v.from, 40),
        to: str(v.to, 40),
        fromPlace,
        toPlace,
        toStation: num(v.toStation, 10),
        toVenue: num(v.toVenue, 8),
        doorToDoor: num(v.doorToDoor, 45),
      }
    }
    case 'dse_exam_planner_v1': {
      if (!isObj(v)) return null
      const checks: Record<string, boolean> = {}
      if (isObj(v.checks)) {
        for (const [k, x] of Object.entries(v.checks).slice(0, 100)) {
          if (typeof x === 'boolean') checks[k.slice(0, 64)] = x
        }
      }
      return {
        subjects: Array.isArray(v.subjects)
          ? [...new Set(v.subjects.filter((s): s is string => typeof s === 'string').map((s) => s.slice(0, 64)))].slice(0, 40)
          : [],
        checks,
        memo: str(v.memo, 2000),
      }
    }
    case 'dse_exam_countdown':
    case 'dse_timer_choice':
    case 'dse_answer_sound':
    case 'dse_quiet_mode':
    case 'dse_no_motion':
    case 'dse_focus_light':
    case 'dse_contrast_more':
    case 'dse_explain_always_full':
      return flag(v)
    case 'dse-theme':
      return oneOf(v, ['auto', 'light', 'cyber'])
    case 'dse_locale':
      return oneOf(v, ['zh', 'en'])
    case 'dse_question_timer':
      return oneOf(String(v), ['0', '60', '90'])
    case 'dse_session_timer':
      return oneOf(String(v), ['0', '600', '1200', '1800', '2400'])
    case 'dse-notes-font-scale':
      return oneOf(String(v), ['0', '1', '2'])
    case 'dse_rest_days':
      return Array.isArray(v)
        ? [...new Set(v.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
        : null
    case 'dse_sensei_prefs': {
      if (!isObj(v)) return null
      return {
        oneAtATime: v.oneAtATime === true,
        conclusionFirst: v.conclusionFirst === true,
        showChecklist: v.showChecklist === true,
        greeting: v.greeting !== false,
      }
    }
    case 'dse_writing_draft':
      return typeof v === 'string' ? v.slice(0, 200_000) : null
    default:
      return null
  }
}

function cleanTimed(key: string, v: unknown): TimedValue | undefined {
  if (!isObj(v)) return undefined
  const ts = tsNum(v.ts)
  if (v.v === null) return { v: null, ts } // 刪除墓碑
  const clean = cleanExtraValue(key, v.v)
  return clean === null ? undefined : { v: clean, ts }
}

/** 跟較新合併。平手跟 preferLocal（快照贏家嗰邊），避免來回跳。 */
export function mergeTimed(
  key: string,
  local: unknown,
  cloud: unknown,
  preferLocalOnTie = true,
): TimedValue | undefined {
  const L = cleanTimed(key, local)
  const C = cleanTimed(key, cloud)
  if (!L) return C
  if (!C) return L
  if (L.ts !== C.ts) return L.ts > C.ts ? L : C
  return preferLocalOnTie ? L : C
}

function cleanNoteBookmarks(v: unknown): NoteBookmarksSync | undefined {
  if (!isObj(v)) return undefined
  const items = (Array.isArray(v.items) ? v.items : [])
    .filter((b): b is Record<string, unknown> => isObj(b) && !!str(b.subjectId, 64) && !!str(b.topicId, 128))
    .map((b) => ({
      subjectId: str(b.subjectId, 64),
      topicId: str(b.topicId, 128),
      title: str(b.title, 200),
      ts: tsNum(b.ts),
    }))
    .slice(0, 300)
  const deleted = (Array.isArray(v.deleted) ? v.deleted : [])
    .filter((b): b is Record<string, unknown> => isObj(b) && !!str(b.subjectId, 64) && !!str(b.topicId, 128))
    .map((b) => ({ subjectId: str(b.subjectId, 64), topicId: str(b.topicId, 128), ts: tsNum(b.ts) }))
    .slice(0, 300)
  return { items, deleted }
}

export function mergeNoteBookmarks(
  local: unknown,
  cloud: unknown,
): NoteBookmarksSync | undefined {
  const L = cleanNoteBookmarks(local)
  const C = cleanNoteBookmarks(cloud)
  if (!L && !C) return undefined
  const key = (x: { subjectId: string; topicId: string }) => `${x.subjectId}|${x.topicId}`
  const items = new Map<string, NoteBookmark>()
  for (const b of [...(C?.items ?? []), ...(L?.items ?? [])]) {
    const prev = items.get(key(b))
    if (!prev || b.ts >= prev.ts) items.set(key(b), b)
  }
  const deleted = new Map<string, NoteBookmarkTombstone>()
  for (const t of [...(C?.deleted ?? []), ...(L?.deleted ?? [])]) {
    const prev = deleted.get(key(t))
    if (!prev || t.ts >= prev.ts) deleted.set(key(t), t)
  }
  for (const [k, t] of deleted) {
    const b = items.get(k)
    if (b && t.ts >= b.ts) items.delete(k)
    else if (b) deleted.delete(k)
  }
  return {
    items: [...items.values()].slice(0, 300),
    deleted: [...deleted.values()].sort((a, b) => b.ts - a.ts).slice(0, 300),
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function cleanLogicLog(v: unknown): LogicLogSync | undefined {
  if (!isObj(v) || !isObj(v.notes)) return undefined
  const notes: Record<string, string> = {}
  const ts: Record<string, number> = {}
  const deleted: Record<string, number> = {}
  for (const [d, note] of Object.entries(v.notes).slice(0, 400)) {
    if (DATE_RE.test(d) && typeof note === 'string' && note) notes[d] = note.slice(0, 50)
  }
  if (isObj(v.ts)) {
    for (const [d, t] of Object.entries(v.ts)) if (DATE_RE.test(d) && tsNum(t)) ts[d] = tsNum(t)
  }
  if (isObj(v.deleted)) {
    for (const [d, t] of Object.entries(v.deleted)) {
      if (DATE_RE.test(d) && tsNum(t)) deleted[d] = tsNum(t)
    }
  }
  return { notes, ts, deleted }
}

/** 邏輯日誌逐日合併：每日跟較新，刪除墓碑贏過較舊嘅備註，唔會復活。 */
export function mergeLogicLog(local: unknown, cloud: unknown): LogicLogSync | undefined {
  const L = cleanLogicLog(local)
  const C = cleanLogicLog(cloud)
  if (!L && !C) return undefined
  const notes: Record<string, string> = {}
  const ts: Record<string, number> = {}
  const deleted: Record<string, number> = {}
  const dates = new Set([
    ...Object.keys(L?.notes ?? {}), ...Object.keys(C?.notes ?? {}),
    ...Object.keys(L?.deleted ?? {}), ...Object.keys(C?.deleted ?? {}),
  ])
  for (const d of dates) {
    const delTs = Math.max(L?.deleted[d] ?? 0, C?.deleted[d] ?? 0)
    const lTs = L?.ts[d] ?? 0
    const cTs = C?.ts[d] ?? 0
    const noteTs = Math.max(lTs, cTs)
    const hasNote = L?.notes[d] !== undefined || C?.notes[d] !== undefined
    if (hasNote && noteTs >= delTs && !(delTs > 0 && noteTs === delTs)) {
      // 較新嗰邊嘅文字；平手本機優先（同 mergeTimed 一致）
      notes[d] = (lTs >= cTs ? L?.notes[d] : C?.notes[d]) ?? L?.notes[d] ?? C?.notes[d] ?? ''
      if (noteTs) ts[d] = noteTs
    } else if (delTs) {
      deleted[d] = delTs
    }
  }
  return { notes, ts, deleted }
}

function cleanReviewDone(v: unknown): Record<string, string> | undefined {
  if (!isObj(v)) return undefined
  const out: Record<string, string> = {}
  for (const [k, d] of Object.entries(v).slice(0, 2000)) {
    if (typeof d === 'string' && DATE_RE.test(d)) out[k.slice(0, 128)] = d
  }
  return out
}

/** 複習完成逐題 union，日期較後者贏。 */
export function mergeReviewDone(
  local: unknown,
  cloud: unknown,
): Record<string, string> | undefined {
  const L = cleanReviewDone(local)
  const C = cleanReviewDone(cloud)
  if (!L && !C) return undefined
  const out: Record<string, string> = { ...(C ?? {}) }
  for (const [k, d] of Object.entries(L ?? {})) {
    if (!out[k] || d > out[k]) out[k] = d
  }
  return out
}

/** 合併成個 extra 部分。preferLocalOnTie 由快照贏家決定。 */
export function mergeExtra(
  local: ExtraSnapshot,
  cloud: ExtraSnapshot,
  preferLocalOnTie = true,
): ExtraSnapshot {
  const out: ExtraSnapshot = {}
  for (const key of EXTRA_LWW_KEYS) {
    const merged = mergeTimed(key, local[key], cloud[key], preferLocalOnTie)
    if (merged) out[key] = merged
  }
  const nb = mergeNoteBookmarks(local[NOTE_BM_KEY], cloud[NOTE_BM_KEY])
  if (nb) out[NOTE_BM_KEY] = nb
  const rd = mergeReviewDone(local.dse_review_done, cloud.dse_review_done)
  if (rd && Object.keys(rd).length) out.dse_review_done = rd
  const ll = mergeLogicLog(local.dse_logic_log, cloud.dse_logic_log)
  if (ll) out.dse_logic_log = ll
  return out
}

// ── 本機讀寫 ────────────────────────────────────────────────────────────────

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function readJSON(key: string): unknown {
  const raw = readRaw(key)
  if (raw == null) return undefined
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return undefined
  }
}

/** 本機現狀 → 快照 extra 部分。冇值又冇時間戳嘅 key 唔帶（空值保護）。 */
export function collectExtra(): ExtraSnapshot {
  if (typeof window === 'undefined') return {}
  const stamps = readSyncExtraTs()
  const out: ExtraSnapshot = {}
  for (const key of EXTRA_LWW_KEYS) {
    const ts = stamps[key] ?? 0
    const raw = readRaw(key)
    if (raw == null) {
      // 本機冇咗但改過（刪除／關閉）→ 墓碑，令刪除傳到其他機。
      if (ts > 0) out[key] = { v: key === 'dse_writing_draft' ? null : clearedValue(key), ts }
      continue
    }
    const parsed =
      key === 'dse_exam_day_prefs' || key === 'dse_exam_planner_v1' ||
      key === 'dse_rest_days' || key === 'dse_sensei_prefs'
        ? readJSON(key)
        : raw
    const clean = cleanExtraValue(key, parsed)
    if (clean === null) continue
    // 空草稿同刪除同義：唔帶文字，帶墓碑（有時間戳先算，否則當未寫過）。
    if (key === 'dse_writing_draft' && clean === '') {
      if (ts > 0) out[key] = { v: null, ts }
      continue
    }
    out[key] = { v: clean, ts }
  }
  // 筆記收藏
  const nbItems = readJSON(NOTE_BM_KEY)
  const nbDeleted = readJSON(NOTE_BM_DELETED_KEY)
  const nb = cleanNoteBookmarks({
    items: Array.isArray(nbItems) ? nbItems : [],
    deleted: Array.isArray(nbDeleted) ? nbDeleted : [],
  })
  if (nb && (nb.items.length || nb.deleted.length)) out[NOTE_BM_KEY] = nb
  // 複習完成
  const rd = cleanReviewDone(readJSON('dse_review_done'))
  if (rd && Object.keys(rd).length) out.dse_review_done = rd
  // 邏輯日誌
  const ll = cleanLogicLog({
    notes: isObj(readJSON('dse_logic_log')) ? readJSON('dse_logic_log') : {},
    ts: isObj(readJSON(LOGIC_TS_KEY)) ? readJSON(LOGIC_TS_KEY) : {},
    deleted: isObj(readJSON(LOGIC_DELETED_KEY)) ? readJSON(LOGIC_DELETED_KEY) : {},
  })
  if (ll && (Object.keys(ll.notes).length || Object.keys(ll.deleted).length)) {
    out.dse_logic_log = ll
  }
  return out
}

/** key 被清走之後嘅「關閉／空」值（草稿用 null 墓碑，唔入呢度）。 */
function clearedValue(key: string): unknown {
  if (key === 'dse_rest_days') return []
  if (key === 'dse_exam_day_prefs') return cleanExtraValue(key, {})
  if (key === 'dse_exam_planner_v1') return cleanExtraValue(key, {})
  if (key === 'dse_sensei_prefs') return cleanExtraValue(key, {})
  if (key === 'dse-theme') return 'auto'
  if (key === 'dse_locale') return 'zh'
  if (key === 'dse_question_timer' || key === 'dse_session_timer' || key === 'dse-notes-font-scale') return '0'
  return '0'
}

/** 換用戶乾淨石板：全部 extra 明確清走（ts=0，唔會贏過新用戶雲端真資料）。 */
export function emptyExtra(): ExtraSnapshot {
  const out: ExtraSnapshot = {}
  for (const key of EXTRA_LWW_KEYS) {
    out[key] = { v: key === 'dse_writing_draft' ? null : clearedValue(key), ts: 0 }
  }
  out[NOTE_BM_KEY] = { items: [], deleted: [] }
  out.dse_review_done = {}
  out.dse_logic_log = { notes: {}, ts: {}, deleted: {} }
  return out
}

function writeRaw(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* 私隱模式：同步套唔到唔應該搞爛功能 */
  }
}

/**
 * 合併結果寫返本機。有欄先郁，冇欄（舊雲端快照）唔郁本機。
 * 寫完派事件令各頁重讀；唔派 progress-changed，唔會反彈上傳。
 */
export function applyExtra(extra: ExtraSnapshot): void {
  if (typeof window === 'undefined') return
  const stamps = readSyncExtraTs()
  let touched = false
  for (const key of EXTRA_LWW_KEYS) {
    if (!(key in extra)) continue
    const timed = cleanTimed(key, extra[key])
    if (!timed) continue
    touched = true
    if (timed.ts > 0) stamps[key] = timed.ts
    else delete stamps[key]
    if (timed.v === null) {
      writeRaw(key, null) // 草稿刪除墓碑
    } else if (
      key === 'dse_exam_day_prefs' || key === 'dse_exam_planner_v1' ||
      key === 'dse_rest_days' || key === 'dse_sensei_prefs'
    ) {
      // 休息日空陣列同本機慣例一致：冇 key＝冇休息日
      if (key === 'dse_rest_days' && Array.isArray(timed.v) && timed.v.length === 0) writeRaw(key, null)
      else writeRaw(key, JSON.stringify(timed.v))
    } else if (key === 'dse_exam_countdown' && timed.v === '0') {
      writeRaw(key, null) // 同 setExamCountdown(false) 一致
    } else {
      writeRaw(key, String(timed.v))
    }
  }
  if (NOTE_BM_KEY in extra) {
    const nb = cleanNoteBookmarks(extra[NOTE_BM_KEY])
    if (nb) {
      touched = true
      writeRaw(NOTE_BM_KEY, JSON.stringify(nb.items))
      writeRaw(NOTE_BM_DELETED_KEY, JSON.stringify(nb.deleted))
    }
  }
  if ('dse_review_done' in extra) {
    const rd = cleanReviewDone(extra.dse_review_done)
    if (rd) {
      touched = true
      writeRaw('dse_review_done', JSON.stringify(rd))
    }
  }
  if ('dse_logic_log' in extra) {
    const ll = cleanLogicLog(extra.dse_logic_log)
    if (ll) {
      touched = true
      writeRaw('dse_logic_log', JSON.stringify(ll.notes))
      writeRaw(LOGIC_TS_KEY, JSON.stringify(ll.ts))
      writeRaw(LOGIC_DELETED_KEY, JSON.stringify(ll.deleted))
    }
  }
  if (!touched) return
  writeRaw(SYNC_EXTRA_TS_KEY, JSON.stringify(stamps))
  for (const ev of [CLOUD_EXTRA_EVENT, 'dse-a11y', 'dse-rest-day', 'dse-exam-countdown', 'dse-exam-planner']) {
    window.dispatchEvent(new Event(ev))
  }
}

/** 本機刪除一個同步 key 之前留墓碑（StoredDataInspector 用）。 */
export function tombstoneLocalDelete(key: string): void {
  try {
    if (key === 'dse_logic_log') {
      const notes = readJSON(key)
      const deleted: Record<string, number> = {}
      if (isObj(notes)) for (const d of Object.keys(notes)) deleted[d] = Date.now()
      writeRaw(LOGIC_DELETED_KEY, JSON.stringify(deleted))
      writeRaw(LOGIC_TS_KEY, '{}')
    }
    if (key === NOTE_BM_KEY) {
      const items = readJSON(key)
      const list = Array.isArray(items) ? items : []
      writeRaw(NOTE_BM_DELETED_KEY, JSON.stringify(
        list.filter(isObj).map((i) => ({ subjectId: i.subjectId, topicId: i.topicId, ts: Date.now() })),
      ))
    }
  } catch { /* 墓碑寫唔到都照刪本機 */ }
}
