// P0 審計 2026-12-16：指圖但無附件嘅題唔可以出畀學生。
// 實測原題 v2_math_more_equations_001／002 寫「下圖顯示拋物線」但無圖。
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { normalizeBankRows, hasMissingFigureReference } = await import('../practice/normalizeBank.ts')

function mcRow(id: string, content: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    subject: 'math',
    topic: 'more_equations',
    type: 'mc',
    difficulty: 'hard',
    data: {
      content,
      options: ['(1, 0)', '(4, 3)', '(0, 3)', '(3, 0)'],
      correctIndex: 0,
      explanation: '交點即解。',
      ...extra,
    },
  }
}

test('下圖顯示拋物線但無附件：收起（審計第 1 題）', () => {
  const rows = [mcRow('v2_math_more_equations_001', '下圖顯示拋物線 y＝x² − 4x ＋ 3 及直線 y＝x − 1 相交於 A(1, 0) 及 B(4, 3)。利用圖解法，聯立方程的解是下列哪一組？')]
  assert.deepEqual(normalizeBankRows(rows, 'math'), [])
})

test('英文版 the graph shows 但無附件：收起', () => {
  const rows = [mcRow('q_en', 'The graph shows the parabola y = x² − 4x + 3. Which is the solution?')]
  assert.deepEqual(normalizeBankRows(rows, 'math'), [])
})

test('圖像概念題（題幹畀齊頂點同截距）唔誤殺', () => {
  const rows = [mcRow('q_concept', '已知 y = x² − 2x − 8 的圖像頂點為 (1, −9)，與 x 軸交於 (−2, 0) 及 (4, 0)。利用圖像，x² − 2x − 8 < 0 的解為何？')]
  assert.equal(normalizeBankRows(rows, 'math').length, 1)
})

test('有 stimulus 材料嘅指圖題照出', () => {
  const q = {
    type: 'text',
    content: '下圖為某日上午四個測站的海平面氣壓示意圖。判讀後作答。',
    stimulus: { stimulus: { kind: 'map', alt: '氣壓圖' }, subQuestions: [] },
  } as never
  assert.equal(hasMissingFigureReference(q), false)
})

test('無指圖字眼照出', () => {
  const rows = [mcRow('q_plain', '解方程 x² − 4x + 3 = 0。')]
  assert.equal(normalizeBankRows(rows, 'math').length, 1)
})

test('markingCriteria（體育等新批次欄名）正規化做 markingScheme，中英配對保留', () => {
  const rows = [
    {
      id: 'pe_long_1', subject: 'physical_education', topic: 'human_body', type: 'long', difficulty: 'hard',
      data: { content: '題目', referenceAnswer: '參考答案', markingCriteria: '評分準則', language: 'zh' },
    },
    {
      id: 'pe_long_1_en', subject: 'physical_education', topic: 'human_body', type: 'long', difficulty: 'hard',
      data: { content: 'Question', referenceAnswer: 'Model answer', markingCriteria: 'Marking criteria', language: 'en', pair_id: 'pe_long_1' },
    },
  ]
  const q = normalizeBankRows(rows, 'pe')[0]
  assert.equal(q.type, 'long')
  if (q.type === 'long') {
    assert.equal(q.markingScheme, '評分準則')
    assert.equal(q.markingSchemeEn, 'Marking criteria')
  }
})
