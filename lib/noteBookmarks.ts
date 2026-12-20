// 筆記收藏（dse-bookmarked-notes）。2026-12-20 起登入＋同意後跟帳戶同步
// （union＋刪除墓碑，見 lib/syncExtra.ts），同題目收藏一致。
// 本機形狀唔變：[{ subjectId, topicId, title, ts }]；舊記錄冇 ts 當 0。
// 刪除墓碑存 dse-bookmarked-notes-deleted，令刪除傳到其他裝置唔復活。

import { markSyncExtraChanged } from '@/lib/syncMark'

export const NOTE_BOOKMARKS_KEY = 'dse-bookmarked-notes'
const DELETED_KEY = 'dse-bookmarked-notes-deleted'

export interface NoteBookmarkItem {
  subjectId: string
  topicId: string
  title: string
  ts?: number
}

function readList<T>(key: string): T[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown
    return Array.isArray(raw) ? (raw as T[]) : []
  } catch {
    return []
  }
}

export function getNoteBookmarks(): NoteBookmarkItem[] {
  if (typeof window === 'undefined') return []
  return readList<NoteBookmarkItem>(NOTE_BOOKMARKS_KEY)
}

/** 回傳新狀態：true＝加咗，false＝刪咗（留墓碑）。 */
export function toggleNoteBookmark(item: Omit<NoteBookmarkItem, 'ts'>): boolean {
  const saved = getNoteBookmarks()
  const exists = saved.some((s) => s.subjectId === item.subjectId && s.topicId === item.topicId)
  const deleted = readList<{ subjectId: string; topicId: string; ts: number }>(DELETED_KEY)
    .filter((t) => !(t.subjectId === item.subjectId && t.topicId === item.topicId))
  const next = exists
    ? saved.filter((s) => !(s.subjectId === item.subjectId && s.topicId === item.topicId))
    : [...saved, { ...item, ts: Date.now() }]
  if (exists) deleted.unshift({ subjectId: item.subjectId, topicId: item.topicId, ts: Date.now() })
  localStorage.setItem(NOTE_BOOKMARKS_KEY, JSON.stringify(next))
  localStorage.setItem(DELETED_KEY, JSON.stringify(deleted.slice(0, 300)))
  markSyncExtraChanged(NOTE_BOOKMARKS_KEY)
  return !exists
}
