// 解析選項字母按洗牌重寫（2027-01-02，DLU-MATH-000182）。
// 解析字母指儲存次序，學生見到嘅字母指顯示次序；重寫要跟正解走，
// 唔可以誤傷 P(A)／C(4,3)／A[2]／冠詞 A／Statement A 等非選項字母。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rewriteOptionLabels } from '../practice/rewriteOptionLabels.ts'
import {
  checkMc,
  optionOrderForStudent,
  projectPaperMc,
  rewriteSnapshotPaperItems,
  toAnswerSheetPaperItems,
} from '../practice/publicQuestion.ts'
import type { MCQuestion } from '../../data/questions/types.ts'

// DLU-MATH-000182 形狀：correctIndex=0，解析 A 正確、B/C/D 不正確。
const ZH =
  '根據學習重點，給出三個不共線的點，有而且只有一個圓經過這三點，所以 A 正確。\n' +
  'B 不正確：若三點共線，冇圓同時經過三點。\n' +
  'C 不正確：經過兩點的圓有無限多個。\n' +
  'D 不正確：同一直線上的三點共線。'
const EN =
  'By the learning objective, only one circle passes through the three points, so A is correct.\n' +
  'B is not correct: collinear points have no such circle.\n' +
  'C is not correct: infinitely many circles pass through two points.\n' +
  'D is not correct: the three points are collinear.'

test('DLU-MATH-000182: 正解洗去 B，解析字母跟住去 B', () => {
  // order[顯示位置] = 原 index；原 A（0）去咗顯示位置 1 = B。
  const order = [1, 0, 2, 3]
  const zh = rewriteOptionLabels(ZH, order, 'zh')
  assert.match(zh, /所以 B 正確/)
  assert.match(zh, /\nA 不正確：若三點共線/)
  assert.match(zh, /\nC 不正確/)
  assert.match(zh, /\nD 不正確/)
  const en = rewriteOptionLabels(EN, order, 'en')
  assert.match(en, /so B is correct/)
  assert.match(en, /\nA is not correct/)
})

test('DLU-MATH-000182: 正解洗去 D，解析字母跟住去 D', () => {
  const order = [1, 2, 3, 0]
  const zh = rewriteOptionLabels(ZH, order, 'zh')
  assert.match(zh, /所以 D 正確/)
  assert.match(zh, /\nA 不正確：若三點共線/)
  assert.match(zh, /\nB 不正確：經過兩點/)
  assert.match(zh, /\nC 不正確：同一直線/)
  assert.doesNotMatch(zh, /[ABC] 正確/)
})

test('A↔B 對調同時替換，唔連環', () => {
  const order = [1, 0, 3, 2]
  assert.equal(
    rewriteOptionLabels('選 A 唔啱，答案係 B。C 不正確，D 亦不正確。', order, 'zh'),
    '選 B 唔啱，答案係 A。D 不正確，C 亦不正確。',
  )
})

test('恆等對映原樣返回（固定標籤題／唔洗牌）', () => {
  assert.equal(rewriteOptionLabels(ZH, [0, 1, 2, 3], 'zh'), ZH)
  assert.equal(rewriteOptionLabels(EN, [0, 1, 2, 3], 'en'), EN)
  // 唔合法 order 唔估，原樣返回。
  assert.equal(rewriteOptionLabels(ZH, [0, 0, 2, 3], 'zh'), ZH)
})

test('唔誤傷：P(A)、C(4,3)、A[2]、冠詞 A、Statement A、表A', () => {
  const order = [1, 0, 3, 2]
  const text =
    'P(A|B) = P(A) / P(B)，組合 C(4,3) = 4，陣列 A[2] = 3。' +
    'Statement A is correct about the table. 表A 顯示數據，圖B 顯示趨勢。' +
    'A terminal near cargo sources would help, so buyers choose a tier.'
  assert.equal(rewriteOptionLabels(text, order, 'en'), text)
})

test('真引用同變量同句：只換選項字母，唔郁 P(A|B)', () => {
  const order = [1, 0, 2, 3]
  assert.equal(
    rewriteOptionLabels('P(A|B) = 0.5, so choose A.', order, 'en'),
    'P(A|B) = 0.5, so choose B.',
  )
})

test('英文：行首標籤、therefore、option、answer is', () => {
  const order = [2, 0, 1, 3] // 原 A→B、原 B→C、原 C→A、原 D→D
  const text =
    'Option C. By the third law the period grows.\n' +
    'A. reverses the ratio\nB. mislabels the axes\n' +
    'The correct answer is A, therefore A. Hence B is incorrect.'
  const out = rewriteOptionLabels(text, order, 'en')
  assert.match(out, /^Option A\./)
  assert.match(out, /\nB\. reverses/)
  assert.match(out, /\nC\. mislabels/)
  assert.match(out, /correct answer is B, therefore B\./)
  assert.match(out, /Hence C is incorrect\./)
})

test('中文：選 X、X項、列舉、選項 X、行首 A。', () => {
  const order = [3, 2, 1, 0] // 原 A→D、B→C、C→B、D→A
  assert.equal(rewriteOptionLabels('故選 B。', order, 'zh'), '故選 C。')
  assert.equal(rewriteOptionLabels('A項所指係程序，C項所指係結果。', order, 'zh'),
    'D項所指係程序，B項所指係結果。')
  assert.equal(rewriteOptionLabels('選項 A、B 都不正確。', order, 'zh'),
    '選項 D、C 都不正確。')
  assert.equal(rewriteOptionLabels('排除 A、B、C，答案係 D。', order, 'zh'),
    '排除 D、C、B，答案係 A。')
  assert.equal(
    rewriteOptionLabels('A。寒冷環境暴露會令血管收縮。\nB。運動會令心跳加速。', order, 'zh'),
    'D。寒冷環境暴露會令血管收縮。\nC。運動會令心跳加速。',
  )
})

test('列舉冇選項語境唔換幾何點；子句模板要 ≥3 個唔同字母', () => {
  const order = [1, 0, 3, 2]
  assert.equal(rewriteOptionLabels('連接 A、B 兩點成一直線。', order, 'zh'),
    '連接 A、B 兩點成一直線。')
  // 單一裸字母子句唔換。
  assert.equal(rewriteOptionLabels('A 指出程序傳達看法。', order, 'zh'),
    'A 指出程序傳達看法。')
  // 三個唔同字母子句模板先換。
  assert.equal(
    rewriteOptionLabels('A 指出程序傳達看法。B 說結果唔同。C 把原因講反。', order, 'zh'),
    'B 指出程序傳達看法。A 說結果唔同。D 把原因講反。',
  )
  assert.equal(
    rewriteOptionLabels('A reverses the ratio; B mislabels the axes; D treats it as fixed.', order, 'en'),
    'B reverses the ratio; A mislabels the axes; C treats it as fixed.',
  )
})

function fixture(overrides: Partial<MCQuestion> = {}): MCQuestion {
  return {
    id: 'v2_math_basic_properties_of_circles_081',
    displayId: 'DLU-MATH-000182',
    type: 'mc',
    subject: 'math',
    topic: 'basic_properties_of_circles',
    topicZh: '圓的基本性質',
    framework: '圓',
    frameworkZh: '圓',
    frameworkEmoji: '',
    difficulty: 'easy',
    year: 2027,
    content: '下列哪一項正確？',
    options: ['三個不共線的點只有一個圓', '任意三點只有一個圓', '任意兩點只有一個圓', '共線三點只有一個圓'],
    optionsEn: ['One circle', 'Any three points', 'Any two points', 'Collinear points'],
    correctIndex: 0,
    explanation: ZH,
    explanationEn: EN,
    optionNotes: [
      { optionId: 0, zh: 'Option A: 啱。', en: 'Option A: right.' },
      { optionId: 1, zh: 'Option B: 唔啱。', en: 'Option B: wrong.' },
    ],
    marks: 1,
    ...overrides,
  }
}

test('checkMc：有 order 重寫 explanation 同 optionNotes，冇 order 原文', () => {
  const q = fixture()
  const graded = checkMc(q, q.options[0], { order: [1, 0, 2, 3] })
  assert.ok(graded)
  assert.match(graded.explanation, /所以 B 正確/)
  assert.match(graded.explanationEn ?? '', /so B is correct/)
  assert.equal(graded.optionNotes?.[0].zh, 'Option B: 啱。')
  assert.equal(graded.optionNotes?.[1].zh, 'Option A: 唔啱。')

  const fallback = checkMc(q, q.options[0], { order: null })
  assert.ok(fallback)
  assert.equal(fallback.explanation, ZH)
})

test('optionOrderForStudent：固定標籤恆等、冇 seed 回 null、有 seed 可重算', () => {
  const fixed = fixture({ options: ['表A', '表B', '表C', '表D'] })
  assert.deepEqual(optionOrderForStudent(fixed, null), [0, 1, 2, 3])
  assert.equal(optionOrderForStudent(fixture(), null), null)
  const order = optionOrderForStudent(fixture(), 'g:0123456789abcdef')
  assert.ok(order)
  assert.deepEqual([...order].sort(), [0, 1, 2, 3])
  assert.deepEqual(optionOrderForStudent(fixture(), 'g:0123456789abcdef'), order)
})

test('projectPaperMc：列印解析跟 optionOrder 重寫並標記', () => {
  const q = fixture()
  const item = {
    question: q,
    options: [q.options[1], q.options[2], q.options[3], q.options[0]],
    optionsEn: ['b', 'c', 'd', 'a'],
    answerIndex: 3,
    optionOrder: [1, 2, 3, 0],
  }
  const shown = projectPaperMc(item, true)
  assert.match(shown.explanation ?? '', /所以 D 正確/)
  assert.equal(shown.labelsInDisplayOrder, true)
  const hidden = projectPaperMc(item, false)
  assert.equal(hidden.explanation, undefined)
})

test('舊列印快照補重寫，新快照唔再換第二次', () => {
  const old = [{ explanation: ZH, explanationEn: EN }]
  const fixed = rewriteSnapshotPaperItems(old, [[1, 2, 3, 0]]) as Array<Record<string, unknown>>
  assert.match(String(fixed[0].explanation), /所以 D 正確/)
  assert.equal(fixed[0].labelsInDisplayOrder, true)
  const again = rewriteSnapshotPaperItems(fixed, [[1, 2, 3, 0]]) as Array<Record<string, unknown>>
  assert.equal(again[0].explanation, fixed[0].explanation)
  // 冇 option_orders 就原樣，唔估。
  assert.deepEqual(rewriteSnapshotPaperItems(old, null), old)
})

test('toAnswerSheetPaperItems：扁平投影轉巢狀，解析字母已重寫', () => {
  const q = fixture()
  const flat = projectPaperMc(
    { question: q, options: [q.options[1], q.options[0], q.options[2], q.options[3]],
      optionsEn: ['b', 'a', 'c', 'd'], answerIndex: 1, optionOrder: [1, 0, 2, 3] },
    true,
  )
  const [item] = toAnswerSheetPaperItems([flat]) as Array<Record<string, any>>
  assert.equal(item.question.id, q.id)
  assert.match(item.question.explanation, /所以 B 正確/)
  assert.equal(item.answerIndex, 1)
  assert.deepEqual(item.options, flat.options)
})
