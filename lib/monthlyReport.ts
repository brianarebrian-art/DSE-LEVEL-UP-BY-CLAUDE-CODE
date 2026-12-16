// 家長月度報告（D16，2026-12-16）：由既有練習紀錄（lib/progress AttemptRecord）
// 按香港時間月份聚合，畀學生／家長列印。唔加新追蹤、唔上傳、唔同其他學生比較、
// 唔做成績預測。紀錄只涵蓋呢部裝置同已同步落嚟嘅資料，頁面要照實寫明。

import type { AttemptRecord } from '@/lib/progress'

export interface MonthlySubjectRow {
  subjectId: string
  subjectName: string
  sessions: number
  questions: number
  correct: number
  accuracy: number // 0–1
}

export interface MonthlyTopicRow {
  topic: string
  correct: number
  total: number
  accuracy: number // 0–1
}

export interface MonthlyReport {
  /** YYYY-MM（香港時間） */
  monthKey: string
  sessions: number
  questions: number
  correct: number
  accuracy: number // 0–1，冇題時 0
  activeDays: number
  /** 練習總分鐘（elapsed 秒加總，四捨五入）；紀錄冇 elapsed 就係 0 */
  minutes: number
  subjects: MonthlySubjectRow[]
  /** 做得最穩嘅課題（最少 5 題先入選），最多 3 個 */
  steadyTopics: MonthlyTopicRow[]
  /** 值得再練嘅課題（最少 5 題、正確率最低），最多 3 個 */
  revisitTopics: MonthlyTopicRow[]
}

const HK_OFFSET_MS = 8 * 60 * 60 * 1000

/** epoch ms → 香港時間 YYYY-MM */
export function hkMonthKey(ts: number): string {
  const d = new Date(ts + HK_OFFSET_MS)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

function hkDayKey(ts: number): string {
  const d = new Date(ts + HK_OFFSET_MS)
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`
}

/** 有紀錄嘅月份，新至舊。 */
export function reportMonths(attempts: AttemptRecord[]): string[] {
  const set = new Set<string>()
  for (const a of attempts) {
    if (Number.isFinite(a?.timestamp)) set.add(hkMonthKey(a.timestamp))
  }
  return [...set].sort().reverse()
}

export function buildMonthlyReport(attempts: AttemptRecord[], monthKey: string): MonthlyReport {
  const inMonth = attempts.filter(
    (a) => Number.isFinite(a?.timestamp) && hkMonthKey(a.timestamp) === monthKey && a.total > 0,
  )
  const subjMap = new Map<string, MonthlySubjectRow>()
  const topicMap = new Map<string, MonthlyTopicRow>()
  const days = new Set<string>()
  let questions = 0
  let correct = 0
  let elapsedSec = 0

  for (const a of inMonth) {
    questions += a.total
    correct += Math.min(a.score, a.total)
    if (Number.isFinite(a.elapsed) && a.elapsed > 0) elapsedSec += a.elapsed
    days.add(hkDayKey(a.timestamp))

    let s = subjMap.get(a.subjectId)
    if (!s) {
      s = { subjectId: a.subjectId, subjectName: a.subjectName || a.subjectId, sessions: 0, questions: 0, correct: 0, accuracy: 0 }
      subjMap.set(a.subjectId, s)
    }
    s.sessions += 1
    s.questions += a.total
    s.correct += Math.min(a.score, a.total)

    for (const t of a.topicResults ?? []) {
      if (!t || typeof t.topic !== 'string' || !(t.total > 0)) continue
      let row = topicMap.get(t.topic)
      if (!row) {
        row = { topic: t.topic, correct: 0, total: 0, accuracy: 0 }
        topicMap.set(t.topic, row)
      }
      row.correct += Math.min(t.correct, t.total)
      row.total += t.total
    }
  }

  const subjects = [...subjMap.values()]
    .map((s) => ({ ...s, accuracy: s.questions > 0 ? s.correct / s.questions : 0 }))
    .sort((a, b) => b.questions - a.questions)

  const topics = [...topicMap.values()]
    .map((t) => ({ ...t, accuracy: t.total > 0 ? t.correct / t.total : 0 }))
    .filter((t) => t.total >= 5)

  // 「較穩」要真係穩（≥80%），「再練」要真係弱（<60%）；中間地帶兩邊都唔入，
  // 唔好為咗填滿清單將 50% 課題講成穩、或者將 90% 講成要再練。
  const steadyTopics = topics
    .filter((t) => t.accuracy >= 0.8)
    .sort((a, b) => b.accuracy - a.accuracy || b.total - a.total)
    .slice(0, 3)
  const revisitTopics = topics
    .filter((t) => t.accuracy < 0.6)
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)
    .slice(0, 3)

  return {
    monthKey,
    sessions: inMonth.length,
    questions,
    correct,
    accuracy: questions > 0 ? correct / questions : 0,
    activeDays: days.size,
    minutes: Math.round(elapsedSec / 60),
    subjects,
    steadyTopics,
    revisitTopics,
  }
}
