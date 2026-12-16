// 繪圖／材料／程式碼／五線譜格式 tests（2026-12-12）：payload 剔除、
// 逐項判分（全啱／部分啱／自評）、drawing 自評申報、code 唔執行、
// fixture 中英自洽。只寫未本機執行（跟既有規矩，執行風險未確認）。
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  gradeCode,
  gradeDrawing,
  gradeStaffNotation,
  gradeStimulus,
  isSafeStimulusImageSrc,
  normalizeCodeInput,
  toPublicCode,
  toPublicDrawing,
  toPublicStaffNotation,
  toPublicStimulus,
} from '../practice/writtenFormatsGrading.ts'
import {
  CODE_FIXTURE_EN,
  CODE_FIXTURE_ZH,
  DRAWING_FIXTURE_EN,
  DRAWING_FIXTURE_ZH,
  STAFF_FIXTURE_EN,
  STAFF_FIXTURE_ZH,
  STIMULUS_FIXTURE_EN,
  STIMULUS_FIXTURE_ZH,
} from '../practice/writtenFormatsFixture.ts'

describe('drawing', () => {
  it('toPublicDrawing 剔除 checklist，只留總分', () => {
    const pub = toPublicDrawing(DRAWING_FIXTURE_ZH)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('checklist'))
    assert.ok(!json.includes('柵欄'))
    assert.equal(pub.totalMarks, 5)
    assert.equal(pub.canvas?.background, 'blank')
  })

  it('gradeDrawing 唔扮 AI 判圖：全部自評、awarded 恆 0', () => {
    const grade = gradeDrawing(DRAWING_FIXTURE_ZH)
    assert.equal(grade.mode, 'self')
    assert.equal(grade.awardedMarks, 0)
    assert.equal(grade.selfMarkMarks, 5)
    assert.equal(grade.totalMarks, 5)
    assert.ok(grade.items.every((item) => item.status === 'self'))
  })
})

describe('stimulus', () => {
  it('toPublicStimulus 剔除 correct／accept／answer_text，材料保留', () => {
    const pub = toPublicStimulus(STIMULUS_FIXTURE_ZH, () => 0.5)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"correct"'))
    assert.ok(!json.includes('"accept"'))
    assert.ok(!json.includes('"answer_text"'))
    assert.deepEqual(pub.stimulus.chart?.values, [40, 65, 110, 180, 260, 320])
    assert.equal(pub.subQuestions[0].options?.length, 4)
  })

  it('image src：站內／https 先收，//host 外站唔當站內', () => {
    assert.equal(isSafeStimulusImageSrc('/images/q1.png'), true)
    assert.equal(isSafeStimulusImageSrc('https://example.com/q1.png'), true)
    assert.equal(isSafeStimulusImageSrc('//example.com/q1.png'), false)
    assert.equal(isSafeStimulusImageSrc('/\\example.com/q1.png'), false)
    const pub = toPublicStimulus({
      stimulus: { kind: 'image', alt: '示意圖', image: { src: '//example.com/q1.png' } },
      subQuestions: [{ key: 'a', text: '判讀', kind: 'short' }],
    })
    assert.equal(pub.stimulus.image, undefined)
  })

  it('逐項判分：全啱滿分；MC 錯 0 分、短答唔中 accept 交自評', () => {
    const all = gradeStimulus(STIMULUS_FIXTURE_ZH, {
      wettest: '六月',
      range: '280 毫米',
      trend: '逐月上升',
    })
    assert.equal(all.awardedMarks, 3)
    assert.equal(all.mode, 'auto')

    const mixed = gradeStimulus(STIMULUS_FIXTURE_ZH, {
      wettest: '五月',
      range: '280',
      trend: '夏天比較多雨',
    })
    assert.equal(mixed.items[0].status, 'wrong')
    assert.equal(mixed.items[1].status, 'correct')
    assert.equal(mixed.items[2].status, 'self')
    assert.equal(mixed.awardedMarks, 1)
    assert.equal(mixed.selfMarkMarks, 1)
    assert.equal(mixed.mode, 'mixed')
  })
})

describe('code', () => {
  it('toPublicCode 剔除 accept／answer_text／預期輸出答案', () => {
    const pub = toPublicCode(CODE_FIXTURE_ZH)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"accept"'))
    assert.ok(!json.includes('"answer_text"'))
    assert.ok(!json.includes('total + i'))
    assert.equal(pub.expectedOutput?.marks, 1)
    assert.ok(pub.starterCode.includes('FOR i'))
  })

  it('逐行填空＋預期輸出判分；正規化摺空格／細階／尾分號', () => {
    assert.equal(normalizeCodeInput('  Total   +  i; '), 'total + i')
    const all = gradeCode(CODE_FIXTURE_ZH, {
      accumulate: 'total + i',
      output_var: 'TOTAL;',
      __output: '15',
    })
    assert.equal(all.awardedMarks, 3)

    const mixed = gradeCode(CODE_FIXTURE_ZH, {
      accumulate: 'total + 1',
      __output: '10',
    })
    // 等價寫法可能唔同：非空白唔中 accept 交自評，唔判錯。
    assert.equal(mixed.items[0].status, 'self')
    assert.equal(mixed.items[1].status, 'blank')
    assert.equal(mixed.items[2].status, 'self')
    assert.equal(mixed.awardedMarks, 0)
    assert.equal(mixed.selfMarkMarks, 2)
  })
})

describe('staff_notation', () => {
  it('toPublicStaffNotation 保留樂譜、剔除子題答案鍵', () => {
    const pub = toPublicStaffNotation(STAFF_FIXTURE_ZH, () => 0.5)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"correct"'))
    assert.ok(!json.includes('"accept"'))
    assert.equal(pub.notes.length, 9)
    assert.equal(pub.clef, 'treble')
  })

  it('逐項判分：全啱滿分，部分啱逐項計', () => {
    const all = gradeStaffNotation(STAFF_FIXTURE_ZH, {
      first_note: 'C',
      highest: 'a',
      half_notes: '3',
    })
    assert.equal(all.awardedMarks, 3)

    const mixed = gradeStaffNotation(STAFF_FIXTURE_ZH, {
      first_note: 'E',
      highest: 'A',
    })
    assert.equal(mixed.items[0].status, 'wrong')
    assert.equal(mixed.items[1].status, 'correct')
    assert.equal(mixed.items[2].status, 'blank')
    assert.equal(mixed.awardedMarks, 1)
  })
})

describe('fixture 中英自洽', () => {
  it('key／marks／數字／音符一致，只譯文字', () => {
    assert.deepEqual(
      DRAWING_FIXTURE_ZH.checklist?.map((i) => [i.key, i.marks]),
      DRAWING_FIXTURE_EN.checklist?.map((i) => [i.key, i.marks]),
    )
    assert.deepEqual(
      STIMULUS_FIXTURE_ZH.stimulus.chart?.values,
      STIMULUS_FIXTURE_EN.stimulus.chart?.values,
    )
    assert.deepEqual(
      STIMULUS_FIXTURE_ZH.subQuestions.map((q) => [q.key, q.kind, q.marks]),
      STIMULUS_FIXTURE_EN.subQuestions.map((q) => [q.key, q.kind, q.marks]),
    )
    assert.equal(CODE_FIXTURE_ZH.starterCode, CODE_FIXTURE_EN.starterCode)
    assert.deepEqual(
      CODE_FIXTURE_ZH.blanks.map((b) => [b.key, b.answer_text, b.marks]),
      CODE_FIXTURE_EN.blanks.map((b) => [b.key, b.answer_text, b.marks]),
    )
    assert.deepEqual(STAFF_FIXTURE_ZH.notes, STAFF_FIXTURE_EN.notes)
    assert.deepEqual(
      STAFF_FIXTURE_ZH.subQuestions.map((q) => [q.key, q.kind, q.marks]),
      STAFF_FIXTURE_EN.subQuestions.map((q) => [q.key, q.kind, q.marks]),
    )
  })
})
