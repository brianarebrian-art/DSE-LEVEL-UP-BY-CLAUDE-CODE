// 配對／填空／真假格式 tests（2026-12-12）：逐項判分、干擾項、
// cloze 正規化寬容度、真假改正自評、toPublic* 答案鍵剔除、fixture 自洽。
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  gradeCloze,
  gradeMatching,
  gradeTrueFalse,
  toPublicCloze,
  toPublicMatching,
  toPublicTrueFalse,
} from '../practice/interactiveGrading.ts'
import {
  CLOZE_FIXTURE_EN,
  CLOZE_FIXTURE_ZH,
  MATCHING_FIXTURE_EN,
  MATCHING_FIXTURE_ZH,
  TRUE_FALSE_FIXTURE_EN,
  TRUE_FALSE_FIXTURE_ZH,
} from '../practice/interactiveFixture.ts'

describe('gradeMatching', () => {
  it('逐項判分：全對滿分，干擾項揀錯該項 0 分', () => {
    const all = gradeMatching(MATCHING_FIXTURE_ZH, {
      burette: 'titration',
      pipette: 'fixed_volume',
      condenser: 'condense_vapour',
      thermometer: 'measure_temperature',
    })
    assert.equal(all.awardedMarks, 4)
    assert.equal(all.totalMarks, 4)

    const mixed = gradeMatching(MATCHING_FIXTURE_ZH, {
      burette: 'weigh_mass',
      pipette: 'fixed_volume',
    })
    assert.equal(mixed.items[0].status, 'wrong')
    assert.equal(mixed.items[1].status, 'correct')
    assert.equal(mixed.items[2].status, 'blank')
    assert.equal(mixed.awardedMarks, 1)
  })

  it('toPublicMatching 剔除 correct、保留全部選項（含干擾項）', () => {
    const pub = toPublicMatching(MATCHING_FIXTURE_ZH, () => 0.5)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"correct"'))
    assert.equal(pub.options.length, 6)
    assert.deepEqual(
      pub.options.map((o) => o.key).sort(),
      MATCHING_FIXTURE_ZH.options.map((o) => o.key).sort(),
    )
    assert.ok(pub.items.every((item) => item.correct === undefined))
  })
})

describe('gradeCloze', () => {
  it('accept 多個可接受答案，逐格判分', () => {
    const grade = gradeCloze(CLOZE_FIXTURE_ZH, {
      gas_in: '二氧化碳',
      gas_out: 'O2',
      energy: '月光',
    })
    assert.deepEqual(
      grade.items.map((i) => i.status),
      ['correct', 'correct', 'wrong'],
    )
    assert.equal(grade.awardedMarks, 2)
    assert.equal(grade.totalMarks, 3)
  })

  it('寬容度：大小寫、全形、頭尾空格、尾標點', () => {
    const grade = gradeCloze(CLOZE_FIXTURE_EN, {
      gas_in: '  Carbon Dioxide ',
      gas_out: 'Ｏ２',
      energy: 'sunlight.',
    })
    assert.deepEqual(
      grade.items.map((i) => i.status),
      ['correct', 'correct', 'correct'],
    )
  })

  it('空格只摺疊唔刪除：「光 合作用」式寫法唔自動當啱', () => {
    const grade = gradeCloze(CLOZE_FIXTURE_EN, { energy: 'light  energy' })
    assert.equal(grade.items[2].status, 'correct') // 連續空格摺成一個，中 accept
    const split = gradeCloze(CLOZE_FIXTURE_ZH, { gas_in: '二氧化 碳' })
    assert.equal(split.items[0].status, 'wrong')
  })

  it('空白回 blank；toPublicCloze 剔除 accept／answer_text', () => {
    const grade = gradeCloze(CLOZE_FIXTURE_ZH, {})
    assert.ok(grade.items.every((i) => i.status === 'blank'))
    const json = JSON.stringify(toPublicCloze(CLOZE_FIXTURE_ZH))
    assert.ok(!json.includes('accept'))
    assert.ok(!json.includes('answer_text'))
    assert.ok(!json.includes('二氧化碳'))
  })
})

describe('gradeTrueFalse', () => {
  it('逐句判分＋假句改正中 accept 俾改正分', () => {
    const grade = gradeTrueFalse(TRUE_FALSE_FIXTURE_ZH, {
      s1: 'true',
      s2: 'false',
      's2:correction': '汞在室溫下是液體',
      s3: 'false',
      s4: 'false',
      's4:correction': '聲音不能在真空中傳播',
    })
    assert.equal(grade.totalMarks, 6)
    assert.equal(grade.awardedMarks, 5)
    assert.equal(grade.items[2].status, 'wrong')
    assert.equal(grade.items[1].correctionStatus, 'correct')
  })

  it('改正唔中 accept 回 self 待自評，唔判錯', () => {
    const grade = gradeTrueFalse(TRUE_FALSE_FIXTURE_ZH, {
      s2: 'false',
      's2:correction': '有例外，唔係全部都係固體',
    })
    assert.equal(grade.items[1].correctionStatus, 'self')
    assert.equal(grade.selfMarkMarks, 1)
  })

  it('假句判真：改正唔俾分', () => {
    const grade = gradeTrueFalse(TRUE_FALSE_FIXTURE_ZH, {
      s2: 'true',
      's2:correction': '汞在室溫下是液體',
    })
    assert.equal(grade.items[1].status, 'wrong')
    assert.equal(grade.items[1].correctionStatus, 'wrong')
    assert.equal(grade.items[1].correctionMarksAwarded, 0)
  })

  it('toPublicTrueFalse 剔除 correct／correction，唔逐句洩漏邊句要改正', () => {
    const pub = toPublicTrueFalse(TRUE_FALSE_FIXTURE_ZH)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"correct"'))
    assert.ok(!json.includes('correction":'))
    assert.ok(!json.includes('汞'))
    assert.equal(pub.requireCorrection, true)
    assert.ok(pub.statements.every((s) => s.correct === undefined && s.correction === undefined))
  })
})

describe('fixture 中英結構一致', () => {
  it('key／marks／correct 相同，只譯文字', () => {
    assert.deepEqual(
      MATCHING_FIXTURE_EN.items.map((i) => [i.key, i.correct, i.marks]),
      MATCHING_FIXTURE_ZH.items.map((i) => [i.key, i.correct, i.marks]),
    )
    assert.deepEqual(
      CLOZE_FIXTURE_EN.blanks.map((b) => [b.key, b.marks]),
      CLOZE_FIXTURE_ZH.blanks.map((b) => [b.key, b.marks]),
    )
    assert.deepEqual(
      TRUE_FALSE_FIXTURE_EN.statements.map((s) => [s.key, s.correct, s.marks]),
      TRUE_FALSE_FIXTURE_ZH.statements.map((s) => [s.key, s.correct, s.marks]),
    )
  })
})
