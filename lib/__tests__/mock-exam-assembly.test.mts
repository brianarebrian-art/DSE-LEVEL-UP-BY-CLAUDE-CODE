import test from 'node:test'
import assert from 'node:assert/strict'
import {
  assemblePaper,
  createPaperId,
  getPlannedDurationSeconds,
  isAttemptExpired,
  type ExamQuestion,
} from '../mockExam/assembly'

function makeQuestion(id: string, section: 'section_a' | 'section_b', topic = 'algebra'): ExamQuestion {
  return {
    id,
    versionId: `${id}-v1`,
    subjectId: 'MATH_CORE',
    paperCode: 'MATH_CORE_P2',
    topicId: topic,
    section,
    difficulty: id.endsWith('1') ? 'easy' : id.endsWith('2') ? 'medium' : 'hard',
    itemType: 'mc',
    score: 1,
    text: `問題 ${id}`,
    options: [
      { optionId: `${id}-opt-a`, text: '選項甲' },
      { optionId: `${id}-opt-b`, text: '選項乙' },
      { optionId: `${id}-opt-c`, text: '選項丙' },
      { optionId: `${id}-opt-d`, text: '選項丁' },
    ],
    correctOptionId: `${id}-opt-c`,
  }
}

const date = new Date('2026-12-07T00:00:00.000Z')
const questions = [
  makeQuestion('a1', 'section_a'), makeQuestion('a2', 'section_a'), makeQuestion('a3', 'section_a'),
  makeQuestion('a4', 'section_a'), makeQuestion('a5', 'section_a'),
  makeQuestion('b1', 'section_b'), makeQuestion('b2', 'section_b'), makeQuestion('b3', 'section_b'),
]
const input = {
  subjectCode: 'MATH_CORE',
  paperCode: 'MATH_CORE_P2',
  paperVersionId: 'mv1',
  rules: {
    totalQuestions: 5,
    sections: {
      section_a: { count: 3, difficulties: { easy: 1, medium: 1, hard: 1 } },
      section_b: { count: 2 },
    },
  },
  questions,
  priorQuestions: [] as { questionId: string; lastAnsweredAt: string }[],
  seed: 'seed-for-test-01',
  date,
}

test('依配置分部抽題、同卷去重、答案鍵以穩定 option_id 對應', () => {
  const paper = assemblePaper(input)
  assert.equal(paper.items.length, 5)
  assert.equal(new Set(paper.items.map((item) => item.questionId)).size, 5)
  assert.equal(paper.items.filter((item) => item.section === 'section_a').length, 3)
  assert.equal(paper.items.filter((item) => item.section === 'section_b').length, 2)
  for (const item of paper.items) {
    assert.deepEqual(item.options.map((option) => option.displayLabel), ['A', 'B', 'C', 'D'])
    const correct = item.options.find((option) => option.optionId === item.correctOptionId)
    assert.ok(correct)
    assert.equal(correct.displayLabel, item.correctDisplayLabel)
  }
})

test('相同 seed 重現題目與選項順序；Paper ID 每次唯一', () => {
  const first = assemblePaper(input)
  const second = assemblePaper(input)
  assert.deepEqual(first.items, second.items)
  assert.notEqual(first.paperId, second.paperId)
})

test('題庫不足時只在同部內重用最久未做題並清楚列出重溫題', () => {
  const smallPool = questions.filter((question) => question.section === 'section_a')
  const paper = assemblePaper({
    ...input,
    rules: { totalQuestions: 3, sections: { section_a: { count: 3 } } },
    questions: smallPool,
    priorQuestions: [
      { questionId: 'a1', lastAnsweredAt: '2026-12-01T00:00:00.000Z' },
      { questionId: 'a2', lastAnsweredAt: '2026-12-06T00:00:00.000Z' },
      { questionId: 'a3', lastAnsweredAt: '2026-12-05T00:00:00.000Z' },
    ],
  })
  assert.equal(paper.items.length, 3)
  assert.equal(new Set(paper.items.map((item) => item.questionId)).size, 3)
  assert.deepEqual(paper.repeatedQuestionIds, ['a1'])
})

test('拒絕不一致配額及錯誤答案鍵', () => {
  assert.throws(() => assemblePaper({
    ...input,
    rules: { totalQuestions: 8, sections: { section_a: { count: 3 }, section_b: { count: 2 } } },
  }), /paper_rule_total_mismatch/)
  const invalid = { ...questions[0], correctOptionId: 'not-in-options' }
  assert.throws(() => assemblePaper({ ...input, questions: [invalid, ...questions.slice(1)] }), /answer_key_not_in_options/)
})

test('Paper ID 以 UTC 日期與固定格式生成', () => {
  assert.match(createPaperId('MATH_CORE', 'MATH_CORE_P2', date), /^DSELU-MATHCORE-MATHCOREP2-20261207-[0-9A-HJ-NP-TV-Z]{6}$/)
})

test('計時加時由服務端計算，逾時以 started_at 加時長判斷', () => {
  assert.equal(getPlannedDurationSeconds(75, 'standard'), 4500)
  assert.equal(getPlannedDurationSeconds(75, 'sen_25'), 5625)
  assert.equal(getPlannedDurationSeconds(75, 'sen_50'), 6750)
  assert.equal(getPlannedDurationSeconds(60, 'custom', 110), 3960)
  assert.throws(() => getPlannedDurationSeconds(60, 'custom', 99), /invalid_custom_time_percent/)
  const started = '2026-12-07T00:00:00.000Z'
  assert.equal(isAttemptExpired(started, 60, Date.parse(started) + 59_999), false)
  assert.equal(isAttemptExpired(started, 60, Date.parse(started) + 60_000), true)
})
