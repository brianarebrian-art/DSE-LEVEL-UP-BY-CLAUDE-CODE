import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMonthlyReport, hkMonthKey, reportMonths } from '../monthlyReport.ts'
import type { AttemptRecord } from '../progress.ts'

const mk = (ts: number, over: Partial<AttemptRecord> = {}): AttemptRecord => ({
  subjectId: 'math',
  subjectName: '數學',
  topicFilter: null,
  score: 8,
  total: 10,
  grade: '4',
  topicResults: [{ topic: '二次方程', correct: 8, total: 10 }],
  elapsed: 600,
  timestamp: ts,
  ...over,
})

// 2026-12-01 00:30 HKT = 2026-11-30 16:30 UTC
const DEC_1_HKT = Date.UTC(2026, 10, 30, 16, 30)

test('hkMonthKey uses Hong Kong month boundary', () => {
  assert.equal(hkMonthKey(DEC_1_HKT), '2026-12')
  assert.equal(hkMonthKey(DEC_1_HKT - 31 * 60_000), '2026-11')
})

test('monthly report aggregates only the chosen month', () => {
  const attempts = [
    mk(DEC_1_HKT),
    mk(DEC_1_HKT + 864e5, { score: 6, topicResults: [{ topic: '概率', correct: 2, total: 10 }] }),
    mk(DEC_1_HKT - 864e5), // November, excluded
  ]
  const r = buildMonthlyReport(attempts, '2026-12')
  assert.equal(r.sessions, 2)
  assert.equal(r.questions, 20)
  assert.equal(r.correct, 14)
  assert.equal(r.activeDays, 2)
  assert.equal(r.minutes, 20)
  assert.equal(r.subjects[0].accuracy, 0.7)
  assert.equal(r.steadyTopics[0].topic, '二次方程')
  assert.equal(r.revisitTopics[0].topic, '概率')
  assert.deepEqual(reportMonths(attempts), ['2026-12', '2026-11'])
})

test('empty month is honest zeros, no invented topics', () => {
  const r = buildMonthlyReport([], '2026-12')
  assert.equal(r.sessions, 0)
  assert.equal(r.accuracy, 0)
  assert.deepEqual(r.subjects, [])
  assert.deepEqual(r.steadyTopics, [])
})
