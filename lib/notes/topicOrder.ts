// 課題筆記導航嘅單一次序來源（2026-12-14 筆記大改）。
//
// 科目頁索引（lib/notes/topicIndex.dedupeNoteTopics）同詳情頁抽屜／
// 上下課題必須同一套次序同去重：topicCatalog 次序行先，筆記獨有
// 課題跟尾（筆記物件次序）；同 id／同中文名／同英文名合併，位置
// 保留第一次出現，連結 id 用真係有筆記嗰個；只列有筆記課題。
// 近義但唔完全相同（變分法／變分）唔自動刪。

import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import type { StudyNote } from '@/data/notes/types'

export interface NoteTopicNav {
  id: string
  zh: string
  en: string
}

function normalizeTitle(s: string | undefined): string {
  return (s ?? '').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '')
}

export function orderedNoteTopics(
  subjectId: string,
  notes: Record<string, StudyNote>,
  currentId?: string,
): NoteTopicNav[] {
  const labels = TOPIC_LABELS[subjectId] ?? []
  const known = new Set(labels.map((t) => t.id))
  const noteOnly = Object.entries(notes)
    .filter(([id]) => !known.has(id))
    .map(([id, note]) => ({ id, zh: note.titleZh, en: note.titleEn }))

  const out: (NoteTopicNav & { hasNote: boolean })[] = []
  const byKey = new Map<string, (typeof out)[number]>()
  for (const entry of [...labels, ...noteOnly]) {
    const hasNote = Boolean(notes[entry.id])
    const keys = [
      `id:${entry.id}`,
      normalizeTitle(entry.zh) ? `zh:${normalizeTitle(entry.zh)}` : '',
      normalizeTitle(entry.en) ? `en:${normalizeTitle(entry.en)}` : '',
    ].filter(Boolean)
    const existing = keys.map((k) => byKey.get(k)).find(Boolean)
    if (!existing) {
      const created = { id: entry.id, zh: entry.zh, en: entry.en ?? '', hasNote }
      out.push(created)
      for (const k of keys) byKey.set(k, created)
      continue
    }
    if (!existing.hasNote && hasNote) {
      existing.id = entry.id
      existing.hasNote = true
      byKey.set(`id:${entry.id}`, existing)
    }
  }

  const result = out
    .filter((t) => t.hasNote)
    .map(({ id, zh, en }) => ({ id, zh, en }))

  if (currentId && notes[currentId] && !result.some((t) => t.id === currentId)) {
    const note = notes[currentId]
    result.push({ id: currentId, zh: note.titleZh, en: note.titleEn })
  }
  return result
}
