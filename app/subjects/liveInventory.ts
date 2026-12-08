import type { LiveBankCounts } from '@/lib/counts/model'
import type { Topic } from '@/data/questions/types'

/** Catalog labels describe navigation, never the published inventory. */
export type TopicLabel = Pick<Topic, 'id' | 'zh' | 'en' | 'framework' | 'frameworkEn'>

export function subjectInventory(counts: LiveBankCounts | null, subject: string) {
  if (counts === null) return null
  return counts.subjects[subject] ?? { total: 0, mc: 0, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0, topics: {} }
}

export function topicInventory(counts: LiveBankCounts | null, subject: string, topic: string) {
  const inventory = subjectInventory(counts, subject)
  if (inventory === null) return null
  return inventory.topics[topic] ?? { total: 0, mc: 0, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0 }
}

/** Include newly published topic IDs even before a friendly label is added. */
export function liveTopicLabels(labels: readonly TopicLabel[], counts: LiveBankCounts | null, subject: string): TopicLabel[] {
  const known = new Set(labels.map((topic) => topic.id))
  const inventory = subjectInventory(counts, subject)
  return [...labels, ...Object.keys(inventory?.topics ?? {}).filter((id) => !known.has(id)).map((id) => ({ id, zh: id, en: id, framework: '' }))]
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
  return `/practice?subject=${encodeURIComponent(subject)}${topic === null ? '' : `&topic=${encodeURIComponent(topic)}`}${inventory !== null && inventory.mc === 0 && inventory.written > 0 ? '&mode=long' : ''}`
}

export function inventoryStatus(en: boolean): string {
  return en ? 'Live inventory not yet available; question counts are unknown.' : '即時題庫尚未能確認；題數未知。'
}
