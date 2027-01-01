import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import type { MCQuestion } from '../../../data/questions/types.ts'

const require = createRequire(import.meta.url)
const { loadSubjectQuestions } = require('../../../data/questions/load.ts') as {
  loadSubjectQuestions: (subjectId: string, options?: { skipUpgradeOverlay?: boolean }) => Promise<unknown[]>
}

const OUT = resolve(process.cwd(), process.argv[2] ?? 'data/loop-engineering/pilot-input-2026-12-09.json')
const subjects = [
  'math', 'm1', 'm2', 'physics', 'chemistry', 'biology', 'english', 'chinese',
  'bafs', 'economics', 'geography', 'history', 'chinese-history', 'ict', 'ths',
  'csd', 'ethics-religious', 'technology-living', 'design-tech', 'health-management',
]

const rows: unknown[] = []
for (const subject of subjects) {
  const questions = await loadSubjectQuestions(subject, { skipUpgradeOverlay: true })
  const q = questions.find((item): item is MCQuestion => item.type === 'mc')
  if (!q) throw new Error(`No MC question found for ${subject}`)
  rows.push({
    sourceId: q.id,
    subject,
    topic: q.topic,
    topicZh: q.topicZh,
    difficulty: q.difficulty,
    year: q.year,
    question: q.content,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  })
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify({
  schemaVersion: 'self-review-pilot-input.v1',
  source: 'loadSubjectQuestions(skipUpgradeOverlay=true)',
  count: rows.length,
  items: rows,
}, null, 2) + '\n')
console.log(`Wrote ${rows.length} pilot items to ${OUT}`)
