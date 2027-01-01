import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { Rubric100GradePreview } from '../../components/loop/Rubric100GradePreview.tsx'
import { BANK_DISCLOSURE_ZH, DIFFICULTY_DISCLOSURE_ZH, PREVIEW_ITEM_LABEL_ZH } from '../loop-engineering/disclosure.ts'
import {
  CONFIRMED_WITHDRAWN_C,
  MACHINE_POINTS,
  METHOD_VERSION,
  PLATFORM_SHUFFLES_MC_DISPLAY,
  applyUnverifiedCap,
  assessSignals,
  bandFromTotal,
  correctIsUniqueLongest,
  displayedCorrectIsUniqueLongest,
  extractSignals,
  hasNumericContradiction,
  hasOfficialPaperMarker,
  hasOfficialStatisticClaim,
  hasPositionalOptionReference,
  isRubric100GradeRouteHidden,
  parseSyllabusMap,
  rejectDefaultSubjectGrade,
  scoreItem,
  summarise,
  visualLength,
  type RubricSignals,
} from '../loop-engineering/rubric-100-v1.ts'
import { shouldNoIndex } from '../seoPolicy.ts'

const read = (path: string) => readFileSync(path, 'utf8')

const FULL_UNVERIFIED = {
  curriculumAlignment: 16,
  originalityCopyright: 16,
  logicAndAnswer: 14,
  difficultyAuthenticity: 9,
  randomization: 8,
  senSafety: 4,
  uxPresence: 4,
  dataVerifiability: 4,
}

function complete(overrides: Record<string, unknown> = {}) {
  return {
    id: 'fixture_ok',
    subject: 'biology',
    itemType: 'mc',
    topic: 'cells',
    dimensionScores: { ...FULL_UNVERIFIED },
    ...overrides,
  }
}

function cleanSignals(overrides: Partial<RubricSignals> = {}): RubricSignals {
  return {
    id: 'fixture_clean',
    subject: 'biology',
    itemType: 'mc',
    topic: 'cells',
    syllabusClass: 'compulsory',
    offSyllabusTopic: false,
    originalityChecked: true,
    duplicateStem: false,
    duplicateId: false,
    officialPaperMarker: false,
    copyrightRegisterHit: false,
    missingStem: false,
    missingOptions: false,
    invalidOrDuplicateAnswer: false,
    missingAnswer: false,
    missingExplanation: false,
    unknownItemType: false,
    figureReferencedWithoutAsset: false,
    figureMissingAlt: false,
    unbalancedMath: false,
    stemCharCount: 120,
    subpartCount: 0,
    asksExplanation: false,
    hasConditional: false,
    marks: 1,
    uniqueLongestCorrect: false,
    positionalRationale: false,
    hasOptionNotes: false,
    optionShufflePolicyKnown: true,
    parameterizedVariant: false,
    senChecked: true,
    harmfulContent: false,
    privacyLeak: false,
    claimsOfficialStatistic: false,
    numericClaim: false,
    numericContradiction: false,
    teacherReviewed: false,
    ...overrides,
  }
}

test('method id and eight confirmed withdrawn C ids', () => {
  assert.equal(METHOD_VERSION, 'rubric-100-v1')
  assert.equal(CONFIRMED_WITHDRAWN_C.length, 8)
  const keys = CONFIRMED_WITHDRAWN_C.map((row) => `${row.subject}/${row.id}`).sort()
  assert.deepEqual(keys, [
    'chinese/zh_ch_106',
    'chinese/zh_ch_110',
    'chinese/zh_ch_112',
    'chinese/zh_ch_120',
    'english/en_gr_1',
    'english/en_gr_2',
    'math/math_fl_ns04',
    'math/mb_n1_5_2',
  ])
})

test('bands: 86 A, 85 B, 71 B, 70 C with flag, 69 C', () => {
  assert.deepEqual(bandFromTotal(100), { grade: 'A', reasonCodes: [] })
  assert.deepEqual(bandFromTotal(86), { grade: 'A', reasonCodes: [] })
  assert.deepEqual(bandFromTotal(85), { grade: 'B', reasonCodes: [] })
  assert.deepEqual(bandFromTotal(71), { grade: 'B', reasonCodes: [] })
  assert.deepEqual(bandFromTotal(70), { grade: 'C', reasonCodes: ['score_70_banded_as_C'] })
  assert.deepEqual(bandFromTotal(69), { grade: 'C', reasonCodes: [] })
  assert.deepEqual(bandFromTotal(0), { grade: 'C', reasonCodes: [] })
})

test('forbids first-pass whole-subject default B', () => {
  assert.throws(
    () => rejectDefaultSubjectGrade({ reasonCodes: ['pending_subject_baseline'] }),
    /pending_subject_baseline/,
  )
  assert.throws(
    () => rejectDefaultSubjectGrade({ defaultWholeSubjectTo: 'B' }),
    /whole subject/,
  )
  assert.throws(
    () => scoreItem(complete({ reasonCodes: ['pending_subject_baseline'] })),
    /pending_subject_baseline/,
  )
})

test('non-math subject with incomplete curriculum evidence is ungraded, not B', () => {
  const row = scoreItem(complete({
    subject: 'history',
    id: 'hist_fixture_1',
    dimensionScores: { ...FULL_UNVERIFIED, curriculumAlignment: null },
  }))
  assert.equal(row.grade, 'ungraded')
  assert.equal(row.total, null)
  assert.deepEqual(row.unscoredDimensions, ['curriculumAlignment'])
  assert.equal(row.servingAction, 'stay_practiceable')
  assert.equal(row.appliedToStudentPool, false)

  const assessed = assessSignals(cleanSignals({ subject: 'history', id: 'hist_fixture_2', syllabusClass: null }))
  assert.equal(assessed.fileRow.grade, 'ungraded')
  assert.equal(assessed.fileRow.total, null)
  assert.equal((assessed.reasonCodes as readonly string[]).includes('pending_subject_baseline'), false)
  assert.equal(assessed.reasonCodes.includes('syllabus_topic_unmapped'), true)
  assert.equal(assessed.scored.servingAction, 'stay_practiceable')
})

test('unverified caps prevent minting A from unchecked official +10% or unchecked correctness', () => {
  assert.equal(applyUnverifiedCap('difficultyAuthenticity', 15, false), 9)
  assert.equal(applyUnverifiedCap('logicAndAnswer', 20, false), 14)
  assert.equal(applyUnverifiedCap('curriculumAlignment', 20, false), 16)
  const almost = scoreItem(complete({
    dimensionScores: {
      curriculumAlignment: 20,
      originalityCopyright: 20,
      logicAndAnswer: 20,
      difficultyAuthenticity: 15,
      randomization: 10,
      senSafety: 5,
      uxPresence: 5,
      dataVerifiability: 5,
    },
  }))
  assert.equal(almost.total, 80)
  assert.equal(almost.grade, 'B')
  assert.equal(almost.dimensions.difficultyAuthenticity.capApplied, true)
  assert.equal(almost.dimensions.difficultyAuthenticity.unverified, true)
  assert.equal(almost.verifiedDsePlus10, false)
})

test('teacher review does not lift the difficulty cap without a verified official metric', () => {
  const row = scoreItem(complete({
    teacherReviewed: true,
    dimensionScores: {
      curriculumAlignment: 20,
      originalityCopyright: 20,
      logicAndAnswer: 20,
      difficultyAuthenticity: 15,
      randomization: 10,
      senSafety: 5,
      uxPresence: 5,
      dataVerifiability: 5,
    },
  }))
  assert.equal(row.dimensions.difficultyAuthenticity.score, 9)
  assert.equal(row.dimensions.difficultyAuthenticity.capApplied, true)
  assert.equal(row.dimensions.difficultyAuthenticity.unverified, true)
  assert.equal(row.total, 94)
  assert.equal(row.grade, 'A')
  assert.equal(row.verifiedDsePlus10, false)
  assert.equal(row.appliedToStudentPool, false)
})

test('refuses to claim a verified official +10% metric', () => {
  assert.throws(
    () => scoreItem(complete({ verifiedOfficialPlus10: true })),
    /does not exist/,
  )
})

test('immediate fail overrides a numeric total that would have been A', () => {
  const row = scoreItem(complete({
    dimensionScores: {
      curriculumAlignment: 16,
      originalityCopyright: 16,
      logicAndAnswer: 14,
      difficultyAuthenticity: 9,
      randomization: 10,
      senSafety: 5,
      uxPresence: 5,
      dataVerifiability: 5,
    },
    immediateFailReasons: ['wrong_answer'],
  }))
  assert.equal(row.grade, 'C')
  assert.deepEqual(row.immediateFailReasons, ['wrong_answer'])
  assert.deepEqual(row.bandReasonCodes, ['immediate_fail'])
  assert.equal(row.servingAction, 'candidate_only_no_serving_change')
})

test('copyright immediate fail still records already-withdrawn C as remain_withdrawn', () => {
  const row = scoreItem(complete({
    id: 'zh_ch_106',
    subject: 'chinese',
    immediateFailReasons: ['copyright'],
  }))
  assert.equal(row.grade, 'C')
  assert.equal(row.alreadyWithdrawn, true)
  assert.equal(row.servingAction, 'remain_withdrawn')
})

test('complete scores land in A / B as specified', () => {
  const scored = scoreItem(complete({
    teacherReviewed: true,
    dimensionScores: {
      curriculumAlignment: 18,
      originalityCopyright: 18,
      logicAndAnswer: 18,
      difficultyAuthenticity: 9,
      randomization: 8,
      senSafety: 5,
      uxPresence: 5,
      dataVerifiability: 5,
    },
  }))
  assert.equal(scored.total, 86)
  assert.equal(scored.grade, 'A')
  assert.equal(scored.dimensions.difficultyAuthenticity.unverified, true)
  assert.equal(scored.verifiedDsePlus10, false)
  assert.equal(scored.appliedToStudentPool, false)

  const middle = scoreItem(complete())
  assert.equal(middle.total, 75)
  assert.equal(middle.grade, 'B')
})

test('week58-like draft is included and stays unverified', () => {
  const row = scoreItem(complete({
    id: 'math_w58_fixture',
    subject: 'math',
    topic: 'algebra',
  }))
  assert.equal(row.grade, 'B')
  assert.equal(row.unverified, true)
  assert.equal(row.teacherReviewed, false)
  assert.equal(row.appliedToStudentPool, false)
})

test('summary does not treat unverified scores as published or teacher-reviewed', () => {
  const rows = [
    scoreItem(complete({ id: 'a', dimensionScores: { ...FULL_UNVERIFIED } })),
    scoreItem(complete({ id: 'b', dimensionScores: { ...FULL_UNVERIFIED, senSafety: null } })),
    scoreItem(complete({ id: 'en_gr_1', subject: 'english', immediateFailReasons: ['ambiguity'] })),
  ]
  const summary = summarise(rows)
  assert.equal(summary.itemCount, 3)
  assert.equal(summary.byGrade.B, 1)
  assert.equal(summary.byGrade.ungraded, 1)
  assert.equal(summary.byGrade.C, 1)
  assert.equal(summary.appliedToStudentPool, false)
  assert.equal(summary.teacherReviewed, false)
  assert.equal(summary.officialStatistic, false)
  assert.equal(summary.confirmedWithdrawnCRecorded, 1)
})

test('機器證據層不把齊全的必修選擇題預設成 B 或 A', () => {
  const plain = assessSignals(cleanSignals())
  const expected = MACHINE_POINTS.curriculum.compulsory +
    MACHINE_POINTS.originalityPass +
    MACHINE_POINTS.logicComplete +
    MACHINE_POINTS.difficultyMid +
    MACHINE_POINTS.randomizationMc +
    MACHINE_POINTS.senClear +
    MACHINE_POINTS.uxClear +
    MACHINE_POINTS.dataReasonable
  assert.equal(plain.fileRow.total, expected)
  assert.equal(expected, 68)
  assert.equal(plain.fileRow.grade, 'C')
  assert.equal((plain.reasonCodes as readonly string[]).includes('pending_subject_baseline'), false)
  assert.equal(plain.scored.verifiedDsePlus10, false)

  const structured = assessSignals(cleanSignals({ subpartCount: 2, asksExplanation: true }))
  assert.equal(structured.fileRow.dimensions.difficultyAuthenticity, MACHINE_POINTS.difficultyIntegrated)
  assert.equal(structured.fileRow.total, 71)
  assert.equal(structured.fileRow.grade, 'B')
  assert.equal(structured.scored.appliedToStudentPool, false)

  const reviewed = assessSignals(cleanSignals({ teacherReviewed: true }))
  assert.equal(reviewed.fileRow.grade, 'C')
  assert.equal(reviewed.fileRow.total, 68)
})

test('數學超綱不套用到其他科；缺對照就未評', () => {
  const math = assessSignals(cleanSignals({
    id: 'math_calc_fixture',
    subject: 'math',
    topic: 'calculus',
    syllabusClass: null,
    offSyllabusTopic: true,
  }))
  assert.equal(math.fileRow.grade, 'C')
  assert.equal(math.fileRow.dimensions.curriculumAlignment, 0)
  assert.equal(math.reasonCodes.includes('off_syllabus_topic'), true)

  const physics = assessSignals(cleanSignals({
    id: 'phys_calc_fixture',
    subject: 'physics',
    topic: 'calculus',
    syllabusClass: null,
    offSyllabusTopic: false,
  }))
  assert.equal(physics.fileRow.grade, 'ungraded')
  assert.equal(physics.reasonCodes.includes('off_syllabus_topic'), false)
  assert.equal(physics.reasonCodes.includes('syllabus_topic_unmapped'), true)
})

test('來源旗標、重複題幹、最長選項與位置指稱會拉低分數', () => {
  assert.equal(hasPositionalOptionReference('第二項因素'), false)
  assert.equal(hasPositionalOptionReference('第二個選項'), true)
  assert.equal(hasPositionalOptionReference('the second option'), true)
  assert.equal(hasOfficialPaperMarker('不是考評局試題'), false)
  assert.equal(hasOfficialPaperMarker('此題是 DSE 試題'), true)
  assert.equal(hasOfficialStatisticClaim('這不是根據考評局統計'), false)
  assert.equal(hasOfficialStatisticClaim('根據考評局統計考生表現'), true)
  assert.equal(hasNumericContradiction('已知 x = 2，同時 x = 5'), true)
  assert.equal(hasNumericContradiction('已知 x = 2，同時 x = 2'), false)
  assert.equal(correctIsUniqueLongest(['$\\frac{1}{9}$', '0.111', '0.5', '1'], 0), false)
  assert.equal(correctIsUniqueLongest(['a', 'bb', 'ccc', 'dddd'], 3), true)
  assert.equal(displayedCorrectIsUniqueLongest(['aa', 'bb', 'cc', 'dd'], ['a', 'bb', 'ccc', 'dddd'], 3), true)
  assert.equal(displayedCorrectIsUniqueLongest(['aa', 'bb', 'cc', 'dd'], ['only'], 0), false)
  const englishOnly = extractSignals({
    id: 'en_long_fixture',
    topic: 'cells',
    type: 'mc',
    content: 'alpha beta gamma delta epsilon zeta eta theta iota kappa longer stem',
    options: ['aa', 'bb', 'cc', 'dd'],
    optionsEn: ['a', 'bb', 'ccc', 'dddd'],
    correctIndex: 3,
    explanation: 'because the stored note does not name a position',
  }, {
    subject: 'biology',
    duplicateStem: false,
    duplicateId: false,
    syllabusClass: 'compulsory',
    optionShufflePolicyKnown: true,
  })
  assert.equal(englishOnly.uniqueLongestCorrect, true)
  assert.ok(visualLength('$\\frac{1}{9}$') < visualLength('0.111'))

  const duplicate = assessSignals(cleanSignals({ duplicateStem: true }))
  assert.equal(duplicate.fileRow.dimensions.originalityCopyright, 0)
  assert.equal(duplicate.fileRow.grade, 'C')
  assert.equal(duplicate.reasonCodes.includes('duplicate_stem'), true)
  assert.equal(duplicate.scored.immediateFailReasons.includes('copyright'), false)

  const longest = assessSignals(cleanSignals({ uniqueLongestCorrect: true }))
  assert.equal(longest.fileRow.dimensions.randomization, MACHINE_POINTS.randomizationUniqueLongest)
  assert.equal(longest.reasonCodes.includes('unique_longest_correct'), true)

  const harm = assessSignals(cleanSignals({ harmfulContent: true }))
  assert.equal(harm.fileRow.grade, 'C')
  assert.deepEqual(harm.scored.immediateFailReasons, ['security'])
  assert.equal(harm.scored.servingAction, 'candidate_only_no_serving_change')
})

test('抽訊號不看難度標籤，也不把教師審核打開', () => {
  const item = {
    id: 'sig_1',
    topic: 'cells',
    type: 'mc',
    content: 'alpha beta gamma delta epsilon zeta eta theta iota kappa longer stem',
    options: ['one', 'two', 'three', 'four'],
    correctIndex: 0,
    explanation: 'because the stored note does not name a position',
    difficulty: 'easy',
  }
  const easy = extractSignals(item, {
    subject: 'biology',
    duplicateStem: false,
    duplicateId: false,
    syllabusClass: 'compulsory',
    optionShufflePolicyKnown: true,
  })
  const hard = extractSignals({ ...item, difficulty: 'hard' }, {
    subject: 'biology',
    duplicateStem: false,
    duplicateId: false,
    syllabusClass: 'compulsory',
    optionShufflePolicyKnown: true,
  })
  assert.equal(easy.teacherReviewed, false)
  assert.deepEqual(easy, hard)
  const physics = extractSignals({ ...item, id: 'sig_phys', topic: 'calculus' }, {
    subject: 'physics',
    duplicateStem: false,
    duplicateId: false,
    syllabusClass: null,
    optionShufflePolicyKnown: true,
  })
  assert.equal(physics.offSyllabusTopic, false)
  const math = extractSignals({ ...item, id: 'sig_math', topic: 'calculus' }, {
    subject: 'math',
    duplicateStem: false,
    duplicateId: false,
    syllabusClass: null,
    optionShufflePolicyKnown: true,
  })
  assert.equal(math.offSyllabusTopic, true)
})

test('課題對照能分辨必修、未見，以及 M2 的微分', () => {
  const map = parseSyllabusMap(read('docs/topic-syllabus-map-2027.md'))
  assert.equal(map.byTopic.get('math\tquadratic_equations'), 'compulsory')
  assert.equal(map.byTopic.get('m2\tdifferentiation'), 'compulsory')
  assert.equal(map.byTopic.get('ethics-religious\treligion_philosophy'), 'unseen')
  assert.equal(map.byTopic.get('physics\tcalculus'), undefined)
  assert.equal(map.unverified, true)
})

test('選擇題洗牌仍在練習路徑，最長選項閘沒有放寬', () => {
  assert.equal(PLATFORM_SHUFFLES_MC_DISPLAY, true)
  assert.match(read('lib/practice/publicQuestion.ts'), /shuffle\(q\.options\.map\(\(_, i\) => i\), random\)/)
  assert.match(read('scripts/qbank/_gate.mjs'), /export const SHAPE_MARGIN_LIMIT = 6/)
  const scorer = read('lib/loop-engineering/rubric-100-v1.ts')
  assert.equal(scorer.includes('classifyBaseline'), false)
  assert.equal(scorer.includes('proxyScoreCurrent'), false)
  assert.equal(scorer.includes('BASELINE_PROFILES'), false)
})

test('正式環境隱藏 100 分預覽，preview 不隱藏', () => {
  assert.equal(isRubric100GradeRouteHidden({ VERCEL_ENV: 'production', NODE_ENV: 'production' }), true)
  assert.equal(isRubric100GradeRouteHidden({ VERCEL_ENV: 'production', NODE_ENV: 'development' }), true)
  assert.equal(isRubric100GradeRouteHidden({ VERCEL_ENV: 'preview', NODE_ENV: 'production' }), false)
  assert.equal(isRubric100GradeRouteHidden({ VERCEL_ENV: 'preview', NODE_ENV: 'development' }), false)
  assert.equal(isRubric100GradeRouteHidden({ NODE_ENV: 'production' }), true)
  assert.equal(isRubric100GradeRouteHidden({ NODE_ENV: 'development' }), false)
  assert.equal(shouldNoIndex('/dev/rubric-100-grades'), true)

  const page = read('app/dev/rubric-100-grades/page.tsx')
  assert.match(page, /isRubric100GradeRouteHidden\(\)/)
  assert.match(page, /notFound\(\)/)
  assert.match(page, /force-dynamic/)
  assert.match(page, /BANK_DISCLOSURE_ZH|disclosure/)
  assert.match(page, /BANK_DISCLOSURE_ZH/)
  assert.match(page, /DIFFICULTY_DISCLOSURE_ZH/)
  assert.match(page, /PREVIEW_ITEM_LABEL_ZH/)
  assert.match(read('lib/pageOrder.ts'), /'\/dev\/rubric-100-grades':/)
  assert.match(read('scripts/integration-guard.mjs'), /'\/dev\/rubric-100-grades':/)
  assert.match(read('package.json'), /"loop:rubric-100-v1":/)
  assert.equal(read('lib/loop-engineering/disclosure.ts').includes('rubric-100-v1'), false)
})

test('載入器與練習路徑不讀 100 分分級', () => {
  const allow = new Set([
    'lib/loop-engineering/rubric-100-v1.ts',
    'app/dev/rubric-100-grades/page.tsx',
    'components/loop/Rubric100GradePreview.tsx',
  ])
  const hits: string[] = []
  for (const root of ['app', 'components', 'data/questions', 'lib']) {
    for (const path of sourceFiles(root)) {
      if (allow.has(path)) continue
      if (read(path).includes('rubric-100-v1')) hits.push(path)
    }
  }
  assert.deepEqual(hits, [])
  const script = read('scripts/loop-engineering/build-rubric-100-v1.mts')
  assert.match(script, /loadSubjectQuestions/)
  assert.match(script, /getSubjectQuestions/)
  assert.match(script, /assessSignals\(/)
  assert.equal(script.includes('skipUpgradeOverlay: false'), false)
  assert.equal(script.includes('sync-questions'), false)
  assert.equal(script.includes('first-pass-abc'), false)
  assert.equal(script.includes('classifyBaseline'), false)
  assert.equal(script.includes('--push'), false)
})

test('沒有選項順序政策時維持未評，不填成 B', () => {
  const row = assessSignals(cleanSignals({
    optionShufflePolicyKnown: false,
    itemType: 'mc',
  }))
  assert.equal(row.fileRow.grade, 'ungraded')
  assert.equal(row.fileRow.dimensions.randomization, null)
  assert.equal(row.reasonCodes.includes('option_order_policy_unknown'), true)
  assert.equal(row.scored.servingAction, 'stay_practiceable')
})

test('產物：分級檔覆蓋彙總，而且沒有題幹', async () => {
  const summary = JSON.parse(read('data/loop-engineering/rubric-100-v1/summary.json'))
  const ungraded = JSON.parse(read('data/loop-engineering/rubric-100-v1/ungraded.json'))
  const candidates = JSON.parse(read('data/loop-engineering/rubric-100-v1/immediate-c-candidates.json'))
  assert.equal(summary.methodVersion, METHOD_VERSION)
  assert.equal(summary.policyDate, '2026-12-03')
  assert.equal(summary.unverified, true)
  assert.equal(summary.teacherReviewed, false)
  assert.equal(summary.verifiedDsePlus10, false)
  assert.equal(summary.officialStatistic, false)
  assert.equal(summary.appliedToStudentPool, false)
  const { TOTAL_QUESTIONS } = await import('../../data/questions/summary.generated.ts')
  assert.equal(summary.servedSet.itemCount, TOTAL_QUESTIONS)
  assert.equal(summary.byGrade.A + summary.byGrade.B + summary.byGrade.C + summary.byGrade.ungraded, TOTAL_QUESTIONS)
  assert.equal(summary.servedSet.week58ServedDrafts, 200)
  assert.equal(summary.confirmedWithdrawnC.count, 8)
  assert.equal(summary.confirmedWithdrawnC.inServedSet, 0)
  assert.equal(summary.immediateC.candidateCount, summary.byGrade.C)
  assert.equal(summary.immediateC.writtenToWithdrawn, false)
  assert.equal(summary.poolImpact.verifiedTeacherReviewedA, 0)
  assert.equal(summary.poolImpact.wouldRemainIfOnlyVerifiedA, 0)
  assert.equal(summary.poolImpact.wouldLeavePracticeIfOnlyVerifiedA, TOTAL_QUESTIONS)
  assert.equal(ungraded.itemCount, summary.byGrade.ungraded)
  assert.equal(ungraded.items.length, summary.byGrade.ungraded)
  assert.equal(candidates.itemCount, summary.byGrade.C)
  assert.equal(candidates.writtenToWithdrawn, false)
  assert.equal(candidates.appliedToStudentPool, false)

  const doc = read('docs/loop-engineering/rubric-100-v1-zh-hk.md')
  assert.match(doc, /rubric-100-v1/)
  assert.match(doc, /2026-12-03/)
  assert.match(doc, /未經驗證/)
  assert.match(doc, /npm run loop:rubric-100-v1/)
  assert.match(doc, /pending_subject_baseline/)
  for (const grade of ['A', 'B', 'C'] as const) {
    assert.match(doc, new RegExp(`\\| ${grade} \\| ${summary.byGrade[grade]} \\|`))
  }
  assert.match(doc, new RegExp(`\\| 未評 \\| ${summary.byGrade.ungraded} \\|`))
  assert.equal(doc.includes('化簡'), false)

  let covered = 0
  let week58 = 0
  let week58B = 0
  let week58C = 0
  let total68 = 0
  let uniqueLongest = 0
  let duplicateStem = 0
  const seen = new Set<string>()
  for (const subject of summary.bySubject) {
    const rows = JSON.parse(read(`data/loop-engineering/rubric-100-v1/grades/${subject.subject}.json`))
    assert.equal(rows.length, subject.itemCount)
    const tally = { A: 0, B: 0, C: 0, ungraded: 0 }
    for (const row of rows) {
      assert.deepEqual(Object.keys(row), ['id', 'subject', 'itemType', 'topic', 'grade', 'total', 'reasonCodes', 'dimensions', 'methodVersion'])
      assert.equal(row.subject, subject.subject)
      assert.equal(row.methodVersion, METHOD_VERSION)
      assert.equal(/[。？！\n]/.test(row.id + row.topic + row.reasonCodes.join("")), false)
      assert.equal(/"(?:content|contentEn|options|explanation|stem|referenceAnswer|markingScheme)"/.test(JSON.stringify(row)), false)
      const key = `${row.subject}\t${row.id}`
      assert.equal(seen.has(key), false, key)
      seen.add(key)
      tally[row.grade as 'A' | 'B' | 'C' | 'ungraded'] += 1
      if (String(row.id).startsWith('loop-w58-')) {
        week58 += 1
        if (row.grade === 'B') week58B += 1
        if (row.grade === 'C') week58C += 1
      }
      if (row.total === 68) total68 += 1
      if (row.reasonCodes.includes('unique_longest_correct')) uniqueLongest += 1
      if (row.reasonCodes.includes('duplicate_stem')) duplicateStem += 1
      covered += 1
    }
    assert.equal(tally.A, subject.A)
    assert.equal(tally.B, subject.B)
    assert.equal(tally.C, subject.C)
    assert.equal(tally.ungraded, subject.ungraded)
  }
  assert.equal(covered, summary.servedSet.itemCount)
  assert.equal(week58, 200)
  assert.equal(week58B, 4)
  assert.equal(week58C, 196)
  assert.match(doc, /機器分 B 4、C 196/)
  assert.match(doc, new RegExp(String(total68)))
  assert.match(doc, new RegExp(String(uniqueLongest)))
  assert.match(doc, new RegExp(String(duplicateStem)))
  for (const row of CONFIRMED_WITHDRAWN_C) {
    assert.equal(seen.has(`${row.subject}\t${row.id}`), false)
  }
  assert.equal(JSON.stringify(candidates).includes('化簡'), false)
  assert.equal(candidates.items.length, summary.byGrade.C)

  const html = renderToStaticMarkup(Rubric100GradePreview({
    summary,
    bankDisclosure: BANK_DISCLOSURE_ZH,
    difficultyDisclosure: DIFFICULTY_DISCLOSURE_ZH,
    previewLabel: PREVIEW_ITEM_LABEL_ZH,
  }))
  assert.match(html, new RegExp(`>${summary.servedSet.itemCount}<`))
  assert.match(html, new RegExp(`>${summary.byGrade.A}<`))
  assert.match(html, new RegExp(`>${summary.byGrade.C}<`))
  assert.match(html, /math_fl_ns04/)
  assert.match(html, /en_gr_1/)
  assert.match(html, new RegExp(BANK_DISCLOSURE_ZH))
  assert.match(html, new RegExp(DIFFICULTY_DISCLOSURE_ZH))
  assert.match(html, /沒有用來隱藏 B/)
  assert.equal(html.includes('化簡'), false)
  assert.equal(summary.appliedToStudentPool, false)
})

test('產物：重跑 --check 與已提交的分級檔一致', { timeout: 360_000 }, () => {
  const result = spawnSync(
    process.execPath,
    ['node_modules/tsx/dist/cli.mjs', 'scripts/loop-engineering/build-rubric-100-v1.mts', '--check'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
  )
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
})

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '__tests__') continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...sourceFiles(path))
    else if (/\.(ts|tsx|mjs)$/.test(entry.name)) out.push(path)
  }
  return out
}
