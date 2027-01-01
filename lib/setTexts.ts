// 中國語文指定文言篇章（十二篇）按篇練習 —— 科目頁入口、練習路由、
// catalog 篩選同題數統計共用同一份定義，唔好各處自己寫一份篇名表。
//
// 篇目本身沿用 lib/conceptNet.ts 的 CONCEPT_TEXTS（考評局指定文言經典
// 學習材料十二篇）。一條題屬於邊一篇，題庫冇專門欄位標註，所以同概念網
// 一樣由題幹出現的篇名辨認；分別係呢度要認得齊生產格式
// 「出處：《論語·學而》」「出處：《論仁、論孝、論君子》（《論語》）」
// 兩種寫法，所以論語一篇用「論語」做辨認字。
//
// 跨篇比較題同時提到兩篇，就同時屬於兩篇 —— 按篇練習兩邊都出到，
// 題數亦兩邊都計。UI 需如實說明，唔好扮十二篇題數加埋等於課題總數。
//
// 辨認只應該套用喺 reading_classical 課題的題目；其他課題提到篇名
// （例如寫作題引用《岳陽樓記》）唔代表佢係指定篇章練習題。

import { CONCEPT_TEXTS, type ConceptText } from './conceptNet'

export const SET_TEXTS: ConceptText[] = CONCEPT_TEXTS

/** 指定文言篇章題目喺題庫的課題 id。 */
export const SET_TEXT_TOPIC = 'reading_classical'

/** 按篇練習可選的題型：混合（MC＋短答＋長答）或純一種。 */
export type SetTextQType = 'mixed' | 'mc' | 'text' | 'long'

export const SET_TEXT_QTYPES: SetTextQType[] = ['mixed', 'mc', 'text', 'long']

export const SET_TEXT_QTYPE_LABELS: Record<SetTextQType, { zh: string; en: string }> = {
  mixed: { zh: '混合', en: 'Mixed' },
  mc: { zh: '純 MC', en: 'MC only' },
  text: { zh: '純短答', en: 'Short answer only' },
  long: { zh: '純長答', en: 'Long answer only' },
}

/** 每節題數。短答較快做完一條，所以比長答多；混合同 MC 一節 10 題。 */
export const SET_TEXT_SESSION_SIZE: Record<SetTextQType, number> = {
  mixed: 10,
  mc: 10,
  text: 5,
  long: 3,
}

export function isSetTextId(value: string | null | undefined): value is string {
  return typeof value === 'string' && SET_TEXTS.some((t) => t.id === value)
}

export function setTextById(id: string | null | undefined): ConceptText | null {
  return SET_TEXTS.find((t) => t.id === id) ?? null
}

export function parseSetTextQType(value: string | null | undefined): SetTextQType | null {
  return value === 'mixed' || value === 'mc' || value === 'text' || value === 'long'
    ? value
    : null
}

/**
 * 篇名辨認式。用最短而唯一的片段，寧可漏認都唔可以認錯 ——
 * 認錯會令學生揀咗《師說》卻做到《六國論》的題。
 * 「元夕」唔單獨收：青玉案的出處寫法係《青玉案·元夕》，已有「青玉案」命中；
 * 單用「元夕」會誤認其他提到元夕節日的題。
 */
const SET_TEXT_PATTERNS: Record<string, RegExp> = {
  lunyu: /論語|論仁|論孝|論君子/,
  yuwo: /魚我所欲也/,
  xiaoyao: /逍遙遊/,
  quanxue: /勸學/,
  lianpo: /廉頗藺相如|藺相如/,
  chushi: /出師表/,
  shishuo: /師說/,
  liuguo: /六國論/,
  xishan: /始得西山|西山宴遊/,
  yueyang: /岳陽樓記/,
  tangshi: /山居秋暝|月下獨酌|登樓|唐詩三首/,
  songci: /念奴嬌|赤壁懷古|聲聲慢|青玉案|詞三首/,
}

/** 篇名 pattern 原文（DB 抽題／數題 RPC 用，同上面辨認式單一來源）。 */
export const SET_TEXT_PATTERN_SOURCES: Record<string, string> = Object.fromEntries(
  Object.entries(SET_TEXT_PATTERNS).map(([id, re]) => [id, re.source]),
)

export function setTextPatternSource(textId: string): string | null {
  return SET_TEXT_PATTERN_SOURCES[textId] ?? null
}

/** 一條題觸及邊幾篇。回傳按十二篇次序排列的篇 id，冇命中就係空陣列。 */
export function setTextsInQuestion(
  ...blobs: (string | null | undefined)[]
): string[] {
  const blob = blobs
    .filter((b): b is string => typeof b === 'string' && b.length > 0)
    .join('\n')
  if (!blob) return []
  return SET_TEXTS.filter((t) => SET_TEXT_PATTERNS[t.id]?.test(blob)).map((t) => t.id)
}

export function questionBelongsToSetText(
  question: { content?: string | null; topicZh?: string | null },
  textId: string,
): boolean {
  const pattern = SET_TEXT_PATTERNS[textId]
  if (!pattern) return false
  return pattern.test(question.content ?? '') || pattern.test(question.topicZh ?? '')
}

/** 按篇練習的練習頁連結。科目頁、概念網、練習收結頁共用。 */
export function setTextPracticeHref(textId: string, qtype: SetTextQType): string {
  const q = new URLSearchParams({
    subject: 'chinese',
    topic: SET_TEXT_TOPIC,
    text: textId,
    qtype,
  })
  return `/practice?${q.toString()}`
}

export interface SetTextTypeCounts {
  mc: number
  text: number
  long: number
  total: number
}

export interface SetTextCounts {
  /** 每篇的題數（跨篇題同時計入相關篇章）。 */
  texts: Record<string, SetTextTypeCounts>
  /** reading_classical 課題總題數（每題只計一次）。 */
  topicTotal: number
  /** 課題內認唔到屬於邊一篇的題數 —— 如實顯示，唔好靜靜雞唔見咗。 */
  unclassified: SetTextTypeCounts
}

const blankCounts = (): SetTextTypeCounts => ({ mc: 0, text: 0, long: 0, total: 0 })

/**
 * 由題池計每篇題數。呼叫方負責先篩好 reading_classical 課題；
 * 呢度只按題幹篇名分類。題型只認 mc／text／long，其他值唔計。
 */
export function countSetTextQuestions(
  questions: readonly { type: string; content?: string | null; topicZh?: string | null }[],
): SetTextCounts {
  const texts: Record<string, SetTextTypeCounts> = {}
  for (const t of SET_TEXTS) texts[t.id] = blankCounts()
  const unclassified = blankCounts()
  let topicTotal = 0
  for (const q of questions) {
    if (q.type !== 'mc' && q.type !== 'text' && q.type !== 'long') continue
    topicTotal++
    const hits = setTextsInQuestion(q.content, q.topicZh)
    if (hits.length === 0) {
      unclassified[q.type]++
      unclassified.total++
      continue
    }
    for (const id of hits) {
      texts[id][q.type]++
      texts[id].total++
    }
  }
  return { texts, topicTotal, unclassified }
}
