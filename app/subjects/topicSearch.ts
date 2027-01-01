import { bestSimilarity, FUZZY_THRESHOLD, normalise } from '@/lib/fuzzy'
import { subjects } from '@/data/subjects'
import { TOPIC_LABELS } from './topicCatalog'
import type { TopicLabel } from './liveInventory'

// 真課題搜尋（2026-12-16）：/subjects 搜尋以前只搜科目名，學生打課題名
// （例如「二次函數」「圓方程」「photosynthesis」）搵唔到嘢。而家同時搜
// topicCatalog 全部課題嘅中文名、英文名同 id 詞，結果直達該課題練習。
// 課題名係目錄標籤；題數由即時 counts 顯示，唔喺呢度估。

export interface TopicHit {
  subjectId: string
  subjectZh: string
  subjectEn: string
  topic: TopicLabel
  score: number
}

const ALL: TopicHit[] = subjects.flatMap((s) =>
  (TOPIC_LABELS[s.id] ?? []).map((topic) => ({
    subjectId: s.id,
    subjectZh: s.name,
    subjectEn: s.nameEn,
    topic,
    score: 0,
  })),
)

/** Matching topics across all subjects, best match first. Empty query: none. */
// Hick＋Miller：最多出 7 個課題，唔俾學生喺長清單入面揀到攰。
export function searchTopics(query: string, limit = 7): TopicHit[] {
  const q = normalise(query)
  if (!q) return []
  return ALL.map((hit) => {
    const slugWords = hit.topic.id.replace(/^m[12]_/, '').replace(/_/g, ' ')
    const fields = [hit.topic.zh, hit.topic.en, slugWords].filter((f): f is string => Boolean(f))
    const exact = fields.some((f) => normalise(f) === q)
    const contains = q.length >= 2 && fields.some((f) => normalise(f).includes(q))
    const score = exact ? 1 : contains ? 0.9 : bestSimilarity(query, fields)
    return { ...hit, score }
  })
    .filter((hit) => hit.score >= FUZZY_THRESHOLD)
    .sort((a, b) => b.score - a.score || a.subjectId.localeCompare(b.subjectId))
    .slice(0, limit)
}
