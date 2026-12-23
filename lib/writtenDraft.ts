// 書寫題草稿自動儲存（2026-12-23 何善恒 Brian 批准最小修復）。
// 誤撳底部欄離開練習，寫咗半篇唔會唔見；返嚟同一題自動恢復。
// 只存呢部裝置 localStorage，唔入 lib/cloudKeys.ts，永不上雲。
// 提交後清除嗰題草稿。30 日冇更新自動過期，最多留 50 題。
export const WRITTEN_DRAFTS_KEY = 'dse_written_drafts'

export interface WrittenDraft {
  value: string
  table: Record<string, string>
  interactive: Record<string, string>
  written: Record<string, string>
  savedAt: number
}

type DraftMap = Record<string, WrittenDraft>

const MAX_DRAFTS = 50
const MAX_CHARS = 20000
const TTL_MS = 30 * 24 * 60 * 60 * 1000

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function cleanRecord(v: unknown): Record<string, string> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  const out: Record<string, string> = {}
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (typeof val === 'string') out[k] = val.slice(0, MAX_CHARS)
  }
  return out
}

function readMap(now: number): DraftMap {
  const s = storage()
  if (!s) return {}
  try {
    const raw = JSON.parse(s.getItem(WRITTEN_DRAFTS_KEY) ?? '{}') as unknown
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    const out: DraftMap = {}
    for (const [id, d] of Object.entries(raw as Record<string, unknown>)) {
      if (!d || typeof d !== 'object' || Array.isArray(d)) continue
      const rec = d as Record<string, unknown>
      const savedAt = typeof rec.savedAt === 'number' ? rec.savedAt : 0
      if (now - savedAt > TTL_MS) continue
      out[id] = {
        value: typeof rec.value === 'string' ? rec.value.slice(0, MAX_CHARS) : '',
        table: cleanRecord(rec.table),
        interactive: cleanRecord(rec.interactive),
        written: cleanRecord(rec.written),
        savedAt,
      }
    }
    return out
  } catch {
    return {}
  }
}

function writeMap(map: DraftMap): void {
  const s = storage()
  if (!s) return
  try {
    const entries = Object.entries(map)
      .sort((a, b) => b[1].savedAt - a[1].savedAt)
      .slice(0, MAX_DRAFTS)
    if (entries.length === 0) s.removeItem(WRITTEN_DRAFTS_KEY)
    else s.setItem(WRITTEN_DRAFTS_KEY, JSON.stringify(Object.fromEntries(entries)))
  } catch {
    // 存唔到就算，唔好阻住答題
  }
}

export function loadWrittenDraft(questionId: string, now = Date.now()): WrittenDraft | null {
  return readMap(now)[questionId] ?? null
}

export function saveWrittenDraft(
  questionId: string,
  draft: Omit<WrittenDraft, 'savedAt'>,
  now = Date.now(),
): void {
  const map = readMap(now)
  const empty =
    !draft.value.trim() &&
    [draft.table, draft.interactive, draft.written].every(
      (r) => !Object.values(r).some((v) => v.trim()),
    )
  if (empty) delete map[questionId]
  else {
    map[questionId] = {
      value: draft.value.slice(0, MAX_CHARS),
      table: cleanRecord(draft.table),
      interactive: cleanRecord(draft.interactive),
      written: cleanRecord(draft.written),
      savedAt: now,
    }
  }
  writeMap(map)
}

export function clearWrittenDraft(questionId: string, now = Date.now()): void {
  const map = readMap(now)
  if (!(questionId in map)) return
  delete map[questionId]
  writeMap(map)
}
