import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { gateRow } = require('../_gate.mjs')
const { getSubjectTopics } = require('../../../data/questions/index.ts')

const inputPath = resolve(process.argv[2] ?? 'data/loop-engineering/pilot-results-v2-2026-12-09.json')
const outputPath = resolve(process.argv[3] ?? 'data/loop-engineering/pilot-structural-gate-2026-12-09.json')
const input = JSON.parse(await readFile(inputPath, 'utf8'))
const accepted = []
const rejected = []
const DIFF = { easy: 'basic', medium: 'intermediate', hard: 'hard' }

for (const item of input.items) {
  const out = item.output
  if (!out || item.pipelineStatus !== 'ELIGIBLE_DRAFT') {
    rejected.push({ sourceId: item.sourceId, subject: item.subject, reasons: ['不是 pilot eligible draft；不進 structural gate'] })
    continue
  }
  const r = out.rewritten
  const topics = getSubjectTopics(item.subject)
  const topicText = String(r.topic ?? '').trim()
  const topic = topics.find((t) => t.id === topicText || t.zh === topicText || t.en === topicText)
  const reasons = []
  if (!topic) reasons.push(`topic 無法對應已註冊課題：${topicText}`)
  const s = out.scores
  const sum = s.curriculum_alignment + s.originality_copyright + s.logic_correctness + s.difficulty_realism + s.randomization_anti_memorization + s.sen_emotional_safety + s.ux_exam_realism + s.verifiability
  if (s.total < 95) reasons.push(`模型總分低於 95：${s.total}`)
  if (sum !== s.total) reasons.push(`八項分數合計 ${sum} 不等於 total ${s.total}`)
  for (const [name, pass] of Object.entries(out.gates ?? {})) if (pass !== true) reasons.push(`hard gate ${name} 未通過`)
  const row = {
    id: `selfrev-v2-${item.sourceId}`,
    type: 'mc',
    topicId: topic?.id ?? '',
    topic: topic?.zh ?? topicText,
    difficulty: DIFF[r.difficulty] ?? r.difficulty,
    question: r.question,
    options: r.options,
    correctIndex: r.correctIndex,
    explanation: r.explanation,
  }
  if (!reasons.length) reasons.push(...gateRow(row, item.subject))
  if (reasons.length) {
    rejected.push({ sourceId: item.sourceId, subject: item.subject, reasons })
    continue
  }
  accepted.push({ ...row, sourceId: item.sourceId, modelScore: s.total, modelEvidence: out.evidence })
}

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, JSON.stringify({
  schemaVersion: 'pilot-structural-gate.v1', source: inputPath, generatedAt: new Date().toISOString(),
  inputCount: input.items.length, acceptedCount: accepted.length, rejectedCount: rejected.length,
  accepted, rejected,
}, null, 2) + '\n')
console.log(JSON.stringify({ outputPath, input: input.items.length, accepted: accepted.length, rejected: rejected.length }, null, 2))
