/**
 * 由在練題重算 rubric-100-v1。不連線資料庫，不改題庫，不更新 question_bank_versions。
 * 不讀舊方法分數，不套用全庫升級覆疊，不推送題庫。
 * 輸出不含題幹。
 *
 *   npm run loop:rubric-100-v1
 *   npm run loop:rubric-100-v1 -- --check
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { visualLength as gateVisualLength } from '../qbank/_gate.mjs'

const checkOnly = process.argv.includes('--check')

const mod = async <T>(specifier: string): Promise<T> =>
  await import(specifier).then((loaded: Record<string, unknown>) => (loaded.default ?? loaded) as T)

const { loadSubjectQuestions } = await mod<{
  loadSubjectQuestions: (id: string) => Promise<Array<{ id: string }>>
}>('../../data/questions/load.ts')
const { getSubjectQuestions } = await mod<{
  getSubjectQuestions: (id: string) => Array<{ id: string }>
}>('../../data/questions/index.ts')
const { subjects } = await mod<{ subjects: Array<{ id: string; isActive: boolean }> }>('../../data/subjects.ts')
const { TOTAL_QUESTIONS } = await mod<{ TOTAL_QUESTIONS: number }>('../../data/questions/summary.generated.ts')
const rubric = await import('../../lib/loop-engineering/rubric-100-v1.ts')

assertVisualLengthMatchesGate()

const root = 'data/loop-engineering/rubric-100-v1'
const gradesDir = `${root}/grades`
const syllabus = rubric.parseSyllabusMap(readFileSync('docs/topic-syllabus-map-2027.md', 'utf8'))
const withdrawn = JSON.parse(readFileSync('data/questions/withdrawn.json', 'utf8')) as Record<
  string,
  Record<string, { reason?: string }>
>
const archiveKeys = new Set<string>()
for (const file of [
  'data/questions/archive/objective-c-math-2026-11-27.json',
  'data/questions/archive/objective-c-known-2026-12-03.json',
]) {
  const archive = JSON.parse(readFileSync(file, 'utf8')) as {
    withdrawReason?: string
    items: Array<{ id: string; subject: string }>
  }
  if (archive.withdrawReason !== 'DUPLICATE_STEM') {
    throw new Error(`known C archive withdraw reason drifted: ${file}`)
  }
  for (const item of archive.items) archiveKeys.add(`${item.subject}\t${item.id}`)
}
for (const item of rubric.CONFIRMED_WITHDRAWN_C) {
  const entry = withdrawn[item.subject]?.[item.id]
  if (!entry || entry.reason !== 'DUPLICATE_STEM') {
    throw new Error(`known C is not withdrawn as DUPLICATE_STEM: ${item.subject}/${item.id}`)
  }
  if (!archiveKeys.has(`${item.subject}\t${item.id}`)) {
    throw new Error(`known C missing from archive: ${item.subject}/${item.id}`)
  }
}

const active = subjects
  .filter((subject) => subject.isActive)
  .map((subject) => subject.id)
  .sort((a, b) => a.localeCompare(b, 'en'))

type Loaded = rubric.RubricSourceItem & { id: string }

const fingerprintCounts = new Map<string, number>()
const loadedBySubject = new Map<string, Loaded[]>()

for (const subjectId of active) {
  if (!/^[a-z0-9-]+$/.test(subjectId)) throw new Error(`unsafe subject id: ${subjectId}`)
  const loaded = await loadSubjectQuestions(subjectId) as Loaded[]
  const published = getSubjectQuestions(subjectId)
  assertSameIds(subjectId, loaded, published)
  loadedBySubject.set(subjectId, loaded)
  for (const item of loaded) {
    for (const key of rubric.fingerprintKeys(item)) {
      fingerprintCounts.set(key, (fingerprintCounts.get(key) ?? 0) + 1)
    }
  }
}

const bySubject: Array<{
  subject: string
  itemCount: number
  A: number
  B: number
  C: number
  ungraded: number
}> = []
const reasonCounts: Record<string, number> = {}
const candidates: Array<{
  id: string
  subject: string
  itemType: string
  topic: string
  total: number | null
  reasonCodes: string[]
  immediateFailReasons: string[]
}> = []
const ungraded: Array<{
  id: string
  subject: string
  itemType: string
  topic: string
  unscoredDimensions: string[]
  reasonCodes: string[]
}> = []
const servedKeys = new Set<string>()
let servedCount = 0
let week58 = 0
let verifiedTeacherReviewedA = 0

for (const subjectId of active) {
  const loaded = loadedBySubject.get(subjectId) ?? []
  const idCounts = new Map<string, number>()
  for (const item of loaded) idCounts.set(item.id ?? '', (idCounts.get(item.id ?? '') ?? 0) + 1)
  const indexed = loaded.map((item, index) => ({ item, index }))
  indexed.sort((a, b) => a.item.id.localeCompare(b.item.id, 'en') || a.index - b.index)

  const rows: rubric.GradeFileRow[] = []
  const tally = { subject: subjectId, itemCount: 0, A: 0, B: 0, C: 0, ungraded: 0 }
  for (const { item } of indexed) {
    const keys = rubric.fingerprintKeys(item)
    const duplicateStem = keys.some((key) => (fingerprintCounts.get(key) ?? 0) > 1)
    const duplicateId = (idCounts.get(item.id) ?? 0) > 1
    const signals = rubric.extractSignals(item, {
      subject: subjectId,
      duplicateStem,
      duplicateId,
      syllabusClass: rubric.lookupSyllabus(syllabus, subjectId, item.topic ?? ''),
      optionShufflePolicyKnown: rubric.PLATFORM_SHUFFLES_MC_DISPLAY,
    })
    if (signals.teacherReviewed) throw new Error(`teacher review was set on ${subjectId}/${item.id}`)
    const assessed = rubric.assessSignals(signals)
    if (assessed.scored.appliedToStudentPool || assessed.scored.verifiedDsePlus10 || assessed.scored.officialStatistic) {
      throw new Error(`serving flag drifted on ${subjectId}/${item.id}`)
    }
    if (assessed.scored.teacherReviewed && assessed.scored.grade === 'A') verifiedTeacherReviewedA += 1
    const row = assessed.fileRow
    rows.push(row)
    tally[row.grade] += 1
    tally.itemCount += 1
    servedKeys.add(`${subjectId}\t${row.id}`)
    if (row.id.startsWith(rubric.WEEK58_ID_PREFIX)) {
      if (subjectId !== 'math') throw new Error(`week58 id outside math: ${row.id}`)
      week58 += 1
    }
    for (const reason of row.reasonCodes) reasonCounts[reason] = (reasonCounts[reason] ?? 0) + 1
    if (row.grade === 'C') {
      candidates.push({
        id: row.id,
        subject: row.subject,
        itemType: row.itemType,
        topic: row.topic,
        total: row.total,
        reasonCodes: row.reasonCodes,
        immediateFailReasons: assessed.scored.immediateFailReasons,
      })
    }
    if (row.grade === 'ungraded') {
      ungraded.push({
        id: row.id,
        subject: row.subject,
        itemType: row.itemType,
        topic: row.topic,
        unscoredDimensions: assessed.scored.unscoredDimensions,
        reasonCodes: row.reasonCodes,
      })
    }
  }
  if (rows.length !== loaded.length) throw new Error(`${subjectId}: graded rows do not cover the loader`)
  servedCount += rows.length
  bySubject.push(tally)
  writeOrCheck(`${gradesDir}/${subjectId}.json`, rubric.serialiseJson(rows))
  loadedBySubject.delete(subjectId)
}

if (servedCount !== TOTAL_QUESTIONS) {
  throw new Error(`served set ${servedCount} does not match TOTAL_QUESTIONS ${TOTAL_QUESTIONS}`)
}
if (week58 !== rubric.WEEK58_EXPECTED_COUNT) {
  throw new Error(`week58 drafts ${week58} do not match ${rubric.WEEK58_EXPECTED_COUNT}`)
}
for (const item of rubric.CONFIRMED_WITHDRAWN_C) {
  if (servedKeys.has(`${item.subject}\t${item.id}`)) {
    throw new Error(`withdrawn C is still served: ${item.subject}/${item.id}`)
  }
}

const byGrade = { A: 0, B: 0, C: 0, ungraded: 0 }
for (const subject of bySubject) {
  byGrade.A += subject.A
  byGrade.B += subject.B
  byGrade.C += subject.C
  byGrade.ungraded += subject.ungraded
}
if (byGrade.A + byGrade.B + byGrade.C + byGrade.ungraded !== servedCount) {
  throw new Error('rubric-100 counts do not add up to the served set')
}
if (candidates.length !== byGrade.C || ungraded.length !== byGrade.ungraded) {
  throw new Error('candidate or ungraded rows do not match the summary')
}

const poolImpact = rubric.describePoolImpact({
  served: servedCount,
  byGrade,
  verifiedTeacherReviewedA,
})
const summary = {
  methodVersion: rubric.METHOD_VERSION,
  policyDate: rubric.POLICY_DATE,
  unverified: true,
  teacherReviewed: false,
  verifiedDsePlus10: false,
  officialStatistic: false,
  appliedToStudentPool: false,
  servedSet: {
    itemCount: servedCount,
    subjectCount: bySubject.length,
    week58ServedDrafts: week58,
    definitionZh: rubric.SERVED_SET_DEFINITION_ZH,
  },
  byGrade,
  bySubject,
  reasonCounts: sortRecord(reasonCounts),
  syllabusMap: {
    source: syllabus.source,
    reviewedOn: syllabus.reviewedOn,
    unverified: true,
    topicCount: syllabus.topicCount,
    subjectCount: syllabus.subjects.length,
    noteZh: rubric.SYLLABUS_NOTE_ZH,
  },
  confirmedWithdrawnC: {
    count: rubric.CONFIRMED_WITHDRAWN_C.length,
    inServedSet: 0,
    remainWithdrawn: rubric.CONFIRMED_WITHDRAWN_C.map((item) => ({ id: item.id, subject: item.subject })),
    noteZh: '已確認收起。本輪沒有重做收起，也沒有放回練習池。',
  },
  immediateC: {
    candidateCount: candidates.length,
    writtenToWithdrawn: false,
    noteZh: '新候選 C，包含分數落在 C 與即時不合格。沒有寫入 withdrawn.json。',
  },
  poolImpact,
  unverifiedCeiling: 80,
  ceilingNoteZh: '未經驗證時八維上限合計 80，低於 A 的 86。教師審核為 false 時，機器不把未驗證分數標成已驗證 A。',
  historyNoteZh: rubric.HISTORY_NOTE_ZH,
  disclaimerZh: rubric.DISCLAIMER_ZH,
}

writeOrCheck(`${root}/summary.json`, rubric.serialiseJson(summary))
writeOrCheck(`${root}/ungraded.json`, rubric.serialiseJson({
  methodVersion: rubric.METHOD_VERSION,
  unverified: true,
  teacherReviewed: false,
  appliedToStudentPool: false,
  itemCount: ungraded.length,
  noteZh: '證據未完成。不是 B，仍然可練習。',
  items: ungraded,
}))
writeOrCheck(`${root}/immediate-c-candidates.json`, rubric.serialiseJson({
  methodVersion: rubric.METHOD_VERSION,
  unverified: true,
  teacherReviewed: false,
  appliedToStudentPool: false,
  writtenToWithdrawn: false,
  noteZh: '新候選 C。沒有題幹。沒有從練習池移除，也沒有寫入 withdrawn.json。',
  itemCount: candidates.length,
  items: candidates,
}))

console.log(`方法 ${summary.methodVersion}`)
console.log(`政策日期 ${summary.policyDate}`)
console.log(`在練題 ${summary.servedSet.itemCount}`)
console.log(`A ${summary.byGrade.A}`)
console.log(`B ${summary.byGrade.B}`)
console.log(`C ${summary.byGrade.C}`)
console.log(`未評 ${summary.byGrade.ungraded}`)
console.log(`已確認收起 C ${summary.confirmedWithdrawnC.count}`)
console.log(`新候選 C ${summary.immediateC.candidateCount}`)
console.log(`week58 ${summary.servedSet.week58ServedDrafts}`)
console.log(`已驗證 A ${summary.poolImpact.verifiedTeacherReviewedA}`)
console.log(summary.poolImpact.noteZh)
if (checkOnly) console.log('已核對，沒有改寫。')

function assertSameIds(
  subjectId: string,
  loaded: Array<{ id: string }>,
  published: Array<{ id: string }>,
): void {
  const left = loaded.map((item) => item.id).sort((a, b) => a.localeCompare(b, 'en'))
  const right = published.map((item) => item.id).sort((a, b) => a.localeCompare(b, 'en'))
  if (left.length === right.length && left.every((id, index) => id === right[index])) return
  const leftSet = new Set(left)
  const rightSet = new Set(right)
  const onlyLoader = [...leftSet].filter((id) => !rightSet.has(id)).slice(0, 8)
  const onlyPublished = [...rightSet].filter((id) => !leftSet.has(id)).slice(0, 8)
  throw new Error(
    `${subjectId}: loader ids ${left.length} differ from published ids ${right.length}; ` +
      `loader-only ${onlyLoader.join(',') || '-'}; published-only ${onlyPublished.join(',') || '-'}`,
  )
}

function assertVisualLengthMatchesGate(): void {
  const gate = gateVisualLength as (value: string) => number
  for (const sample of ['$\\frac{1}{9}$', '0.111', 'plain text']) {
    if (gate(sample) !== rubric.visualLength(sample)) {
      throw new Error('visual length drifted from the longest-option gate')
    }
  }
}

function sortRecord(record: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.entries(record).sort((a, b) => a[0].localeCompare(b[0], 'en')))
}

function writeOrCheck(path: string, body: string): void {
  if (/"content"\s*:|"explanation"\s*:|"referenceAnswer"\s*:/.test(body)) {
    throw new Error(`artifact contains a prose field: ${path}`)
  }
  if (checkOnly) {
    const current = readFileSync(path, 'utf8')
    if (current !== body) throw new Error(`rubric-100 artifact drifted: ${path}`)
    return
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, body)
}
