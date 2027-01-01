import type { LiveBankCounts } from '@/lib/counts/model'
import type { Topic } from '@/data/questions/types'
import { resolveTopicAlias, topicBelongsToFrontendSubject } from '@/lib/practice/subjectMap'

/** Catalog labels describe navigation, never the published inventory. */
export type TopicLabel = Pick<Topic, 'id' | 'zh' | 'en' | 'framework' | 'frameworkEn'>

export function subjectInventory(counts: LiveBankCounts | null, subject: string) {
  if (counts === null) return null
  return counts.subjects[subject] ?? { total: 0, mc: 0, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0, topics: {} }
}

export function topicInventory(counts: LiveBankCounts | null, subject: string, topic: string) {
  const inventory = subjectInventory(counts, subject)
  if (inventory === null) return null
  // 筆記舊 slug（例如 probability）要先經 alias 解析做題庫 slug
  // （more_about_probability）先查題數，否則 24/25 數學筆記錯顯無題。
  const bankTopic = resolveTopicAlias(subject, topic) ?? topic
  return inventory.topics[bankTopic] ?? { total: 0, mc: 0, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0 }
}

/** Include newly published topic IDs even before a friendly label is added. */
// 課題中文名以 topicCatalog 為準（已對齊 DB 全部 303 課題）。
// 未有目錄標籤嘅即時課題（將來新課題）：唔可以將原始 slug（例如 m1_second_derivative）
// 直接當標籤顯示。先查下面中文對照；冇對照就將 slug 拆成可讀英文詞，
// 等新課題入目錄（topicCatalog）補正式中文名為止。只改呈現，唔改題庫數據。
const TOPIC_ZH_FALLBACK: Record<string, string> = {
  second_derivative: '二階導數',
  binomial_theorem: '二項式定理',
  binomial_expansion: '二項式展開',
  conditional_probability: '條件概率',
  trapezoidal_rule: '梯形法則',
  mathematical_induction: '數學歸納法',
  odd_even_functions: '奇函數與偶函數',
  exponential_logarithmic_functions: '指數函數與對數函數',
  derivative_of_a_function: '函數的導數',
  differentiation_of_a_function: '函數微分',
  definite_integration: '定積分',
  vectors_3d: '三維向量',
}

function fallbackTopicLabel(id: string): TopicLabel {
  const bare = id.replace(/^m[12]_/, '')
  const en = bare
    .split('_')
    .filter(Boolean)
    .map((w) => (w === '3d' ? '3-D' : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
  return { id, zh: TOPIC_ZH_FALLBACK[bare] ?? en, en, framework: '' }
}

/** M1／M2 課題唔混入必修數學（反之亦然）：按課題 id 前綴篩走，唔改數據。 */
function topicBelongsToSubject(subject: string, topicId: string): boolean {
  // 同題池同一規則（subjectMap）：m1 只收 m1_、m2 只收 m2_、math 篩走延伸。
  return topicBelongsToFrontendSubject(subject, topicId)
}

export function liveTopicLabels(labels: readonly TopicLabel[], counts: LiveBankCounts | null, subject: string): TopicLabel[] {
  const known = new Set(labels.map((topic) => topic.id))
  const inventory = subjectInventory(counts, subject)
  const catalogue = labels.filter((topic) => topicBelongsToSubject(subject, topic.id))
  const live = Object.keys(inventory?.topics ?? {})
    .filter((id) => !known.has(id) && topicBelongsToSubject(subject, id))
    .map(fallbackTopicLabel)
  return [...catalogue, ...live]
}

export function inventoryTopics(labels: readonly TopicLabel[], counts: LiveBankCounts | null, subject: string): Topic[] | null {
  if (counts === null) return null
  return liveTopicLabels(labels, counts, subject).map((label) => {
    const inventory = topicInventory(counts, subject, label.id)!
    return { ...label, emoji: '', count: inventory.total, mcCount: inventory.mc, writtenCount: inventory.written }
  })
}

export function livePracticePath(subject: string, topic: string | null, counts: LiveBankCounts | null): string {
  const inventory = topic === null ? subjectInventory(counts, subject) : topicInventory(counts, subject, topic)
  const bankTopic = topic === null ? null : (resolveTopicAlias(subject, topic) ?? topic)
  return `/practice?subject=${encodeURIComponent(subject)}${bankTopic === null ? '' : `&topic=${encodeURIComponent(bankTopic)}`}${inventory !== null && inventory.mc === 0 && inventory.written > 0 ? '&mode=long' : ''}`
}

export function inventoryStatus(en: boolean): string {
  return en ? 'Live inventory not yet available; question counts are unknown.' : '即時題庫尚未能確認；題數未知。'
}
