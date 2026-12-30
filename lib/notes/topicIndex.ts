// 筆記課題索引 —— 單一資料源（2026-12-14 列表／科目頁大改）。
//
// 課題次序以詳情頁上下課題為準：詳情頁（NotesSubjectClient）嘅 topics
// 係「topicCatalog 次序 → 筆記獨有課題 → 即時題庫獨有課題」
// （liveTopicLabels）。科目頁索引必須用同一條次序砌出嚟，再經呢度
// 去重，唔可以自己另砌一份（舊版科目頁用筆記 object 次序，同詳情頁
// 上下課題對唔上，就係咁嚟）。
//
// 整合注意（詳情頁 worker）：NotesSubjectClient 嘅 topics useMemo
// 應改為 dedupeNoteTopics(liveTopicLabels(...), studyByTopic)，
// 上下課題先會同科目頁索引完全一致；未改之前，詳情頁仍可能出現
// 同名重複課題，科目頁已去重，兩邊次序只差被合併嗰幾項。
//
// 去重原則：只合併「肯定係同一課題」嘅項 —— 同 id、中文名完全相同、
// 或英文名完全相同（忽略大小寫／空白／標點）。近義但唔完全相同
// （例如「變分法」對「變分」）唔自動刪：可能係兩個真課題，
// findNearDuplicateTopics 只列出嚟俾人手核實，唔改清單。

export interface NoteTopicEntry {
  id: string
  zh: string
  en?: string
  /** 有可閱讀筆記（詳情頁存在）先可以連去 /notes/[subject]/[topic]。 */
  hasNote: boolean
  /** 對應題庫課題 id（目錄項）；筆記獨有、無對應題庫課題時 undefined，
   *  顯示層唔可以因此講「題庫暫未有題目」。 */
  bankId?: string
}

export interface NoteTitleLike {
  titleZh: string
  titleEn: string
}

function normalizeLabel(label: string | undefined): string {
  return (label ?? '').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '')
}

/**
 * 按傳入次序去重，保留第一次出現嘅位置（即詳情頁上下課題次序）。
 * 合併時若後來嗰項先有筆記，連結 id 換成有筆記嗰個，
 * 因為詳情頁只為有筆記嘅 topicId 產生；位置唔變。
 * 兩項都有筆記又同名：保留第一項，第二份筆記唔刪數據，
 * 只係唔喺索引重複出現，須人手核實係咪同一課題再處理內容。
 */
export function dedupeNoteTopics(
  entries: readonly { id: string; zh: string; en?: string; bankId?: string }[],
  notesById: Readonly<Record<string, NoteTitleLike>>,
): NoteTopicEntry[] {
  const out: NoteTopicEntry[] = []
  const byKey = new Map<string, NoteTopicEntry>()
  for (const entry of entries) {
    const hasNote = Boolean(notesById[entry.id])
    const keys = [
      `id:${entry.id}`,
      normalizeLabel(entry.zh) ? `zh:${normalizeLabel(entry.zh)}` : '',
      normalizeLabel(entry.en) ? `en:${normalizeLabel(entry.en)}` : '',
    ].filter(Boolean)
    const existing = keys.map((k) => byKey.get(k)).find(Boolean)
    if (!existing) {
      const created: NoteTopicEntry = { id: entry.id, zh: entry.zh, en: entry.en, hasNote, bankId: entry.bankId }
      out.push(created)
      for (const k of keys) byKey.set(k, created)
      continue
    }
    if (!existing.bankId && entry.bankId) existing.bankId = entry.bankId
    if (!existing.hasNote && hasNote) {
      // 位置同顯示名保留目錄嗰項，連結改去真係有筆記嗰個 id。
      existing.id = entry.id
      existing.hasNote = true
      byKey.set(`id:${entry.id}`, existing)
    }
  }
  return out
}

/**
 * 近義重複候選（唔自動刪）：中文名一個係另一個嘅前綴且長度差 ≤ 2，
 * 例如「變分」／「變分法」。列出嚟等內容核實，唔肯定唔亂刪真課題。
 */
export function findNearDuplicateTopics(
  topics: readonly NoteTopicEntry[],
): { a: NoteTopicEntry; b: NoteTopicEntry }[] {
  const pairs: { a: NoteTopicEntry; b: NoteTopicEntry }[] = []
  for (let i = 0; i < topics.length; i++) {
    for (let j = i + 1; j < topics.length; j++) {
      const a = normalizeLabel(topics[i].zh)
      const b = normalizeLabel(topics[j].zh)
      if (!a || !b || a === b) continue
      const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a]
      if (longer.startsWith(shorter) && longer.length - shorter.length <= 2) {
        pairs.push({ a: topics[i], b: topics[j] })
      }
    }
  }
  return pairs
}
