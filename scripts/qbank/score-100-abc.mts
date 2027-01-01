/**
 * 100-point A/B/C audit across all 25 active subjects (non-destructive dry run).
 * Outputs reports to data/loop-engineering/rubric-100-abc/.
 *
 * Usage: npx tsx scripts/qbank/score-100-abc.mts
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { scoreQuestion100, type QuestionScoreResult } from '../../lib/qbank/rubric-100.ts'

const mod = async <T>(p: string): Promise<T> =>
  await import(p).then((m: Record<string, unknown>) => (m.default ?? m) as T)

const { loadSubjectQuestions } = await mod<{
  loadSubjectQuestions: (id: string) => Promise<Array<Record<string, unknown>>>
}>('../../data/questions/load.ts')
const { subjects } = await mod<{
  subjects: Array<{ id: string; isActive: boolean; topics?: Array<{ id: string }> }>
}>('../../data/subjects.ts')
const { HIDDEN_TOPICS } = await mod<{
  HIDDEN_TOPICS: Readonly<Record<string, readonly string[]>>
}>('../../data/questions/hidden-topics.ts')
const { REVIEWED } = await mod<{
  REVIEWED: Record<string, unknown>
}>('../../data/provenance.ts')

type LedgerRow = { id: string; subject: string; sigma_lift?: number; plus10_structural_pass?: boolean }
const ledgerMap = new Map<string, LedgerRow>()
try {
  const raw = JSON.parse(readFileSync('data/questions/lifecycle/full-upgrade-ledger.json', 'utf8')) as {
    ledger?: LedgerRow[]
  }
  for (const row of raw.ledger ?? []) {
    ledgerMap.set(`${row.subject}\t${row.id}`, row)
  }
} catch {
  // Optional ledger
}

function stemFp(content: unknown): string | null {
  const norm = String(content ?? '').normalize('NFKC').replace(/\s+/g, '').toLowerCase()
  return norm ? createHash('sha256').update(norm).digest('hex').slice(0, 16) : null
}

const outRoot = 'data/loop-engineering/rubric-100-abc'
mkdirSync(`${outRoot}/grades`, { recursive: true })

const activeSubjects = subjects.filter((s) => s.isActive).sort((a, b) => a.id.localeCompare(b.id, 'en'))
const bySubject: Array<{
  subject: string
  total: number
  A: number
  B: number
  C: number
  avgScore: number
}> = []
const cPurge: Array<{ subject: string; id: string; totalScore: number; instantC: string[]; deductions: string[] }> = []
const bHold: Record<string, Array<{ id: string; totalScore: number; deductions: string[] }>> = {}
const instantCCounts: Record<string, number> = {}
let totalAll = 0
let totalA = 0
let totalB = 0
let totalC = 0
let scoreSumAll = 0

for (const subj of activeSubjects) {
  const qs = await loadSubjectQuestions(subj.id)
  const validTopics = new Set((subj.topics ?? []).map((t) => t.id))
  const hiddenTopics = new Set(HIDDEN_TOPICS[subj.id] ?? [])

  const fpCounts = new Map<string, number>()
  const idCounts = new Map<string, number>()
  for (const q of qs) {
    const fp = stemFp(q.content)
    if (fp) fpCounts.set(fp, (fpCounts.get(fp) ?? 0) + 1)
    const id = String(q.id ?? '')
    idCounts.set(id, (idCounts.get(id) ?? 0) + 1)
  }

  const results: QuestionScoreResult[] = []
  let sA = 0
  let sB = 0
  let sC = 0
  let sSum = 0

  for (const q of qs) {
    const id = String(q.id ?? '')
    const fp = stemFp(q.content)
    const res = scoreQuestion100(q, {
      subject: subj.id,
      validTopics,
      hiddenTopics,
      duplicateStem: fp != null && (fpCounts.get(fp) ?? 0) > 1,
      duplicateId: (idCounts.get(id) ?? 0) > 1,
      reviewedByHuman: Boolean(REVIEWED[id]),
      ledgerEntry: ledgerMap.get(`${subj.id}\t${id}`),
    })
    results.push(res)
    sSum += res.totalScore
    if (res.grade === 'A') sA++
    else if (res.grade === 'B') {
      sB++
      ;(bHold[subj.id] ??= []).push({ id: res.id, totalScore: res.totalScore, deductions: res.deductions })
    } else {
      sC++
      cPurge.push({
        subject: subj.id,
        id: res.id,
        totalScore: res.totalScore,
        instantC: res.instantCReasons.map((r) => `${r.category}:${r.code}`),
        deductions: res.deductions,
      })
      for (const r of res.instantCReasons) {
        const k = `${r.category}:${r.code}`
        instantCCounts[k] = (instantCCounts[k] ?? 0) + 1
      }
    }
  }

  totalAll += qs.length
  totalA += sA
  totalB += sB
  totalC += sC
  scoreSumAll += sSum

  bySubject.push({
    subject: subj.id,
    total: qs.length,
    A: sA,
    B: sB,
    C: sC,
    avgScore: qs.length ? Math.round((sSum / qs.length) * 10) / 10 : 0,
  })
  writeFileSync(`${outRoot}/grades/${subj.id}.json`, JSON.stringify(results, null, 2) + '\n')
}

const summary = {
  generatedAt: new Date().toISOString(),
  rubricMax: 100,
  thresholds: { A: '86-100', B: '71-85', C: '0-70 or instant-C' },
  totalQuestions: totalAll,
  byGrade: { A: totalA, B: totalB, C: totalC },
  avgScore: totalAll ? Math.round((scoreSumAll / totalAll) * 10) / 10 : 0,
  instantCCounts,
  bySubject,
}

writeFileSync(`${outRoot}/summary.json`, JSON.stringify(summary, null, 2) + '\n')
writeFileSync(`${outRoot}/c-purge-candidates.json`, JSON.stringify(cPurge, null, 2) + '\n')
writeFileSync(`${outRoot}/b-hold-candidates.json`, JSON.stringify(bHold, null, 2) + '\n')

console.log(JSON.stringify({ totalQuestions: totalAll, byGrade: summary.byGrade, avgScore: summary.avgScore, instantCCounts }, null, 2))
