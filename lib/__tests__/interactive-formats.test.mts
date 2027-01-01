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

// ── 排序／標籤／筆記（2026-12-16 補齊）──────────────────────────────────
import {
  gradeLabelling,
  gradeNoteTaking,
  gradeOrdering,
  toPublicLabelling,
  toPublicNoteTaking,
  toPublicOrdering,
} from '../practice/interactiveGrading.ts'
import {
  LABELLING_FIXTURE_ZH,
  NOTE_TAKING_FIXTURE_ZH,
  ORDERING_FIXTURE_ZH,
} from '../practice/interactiveFixture.ts'

describe('gradeOrdering', () => {
  it('逐項位置判分：全對滿分，重複位置只有真身得分', () => {
    const all = gradeOrdering(ORDERING_FIXTURE_ZH, {
      rinse: '1',
      pipette: '2',
      titrate: '3',
      read: '4',
    })
    assert.equal(all.awardedMarks, 4)
    const dup = gradeOrdering(ORDERING_FIXTURE_ZH, { rinse: '1', pipette: '1' })
    assert.equal(dup.awardedMarks, 1)
    assert.equal(dup.items.find((i) => i.key === 'titrate')?.status, 'blank')
  })
  it('toPublicOrdering 剔除 correctPosition', () => {
    const pub = toPublicOrdering(ORDERING_FIXTURE_ZH, () => 0.5)
    assert.ok(!JSON.stringify(pub).includes('correctPosition'))
    assert.equal(pub.items.length, 4)
  })
})

describe('gradeLabelling', () => {
  it('逐位判分（舊原 key 格式兼容），干擾項揀錯 0 分', () => {
    const grade = gradeLabelling(LABELLING_FIXTURE_ZH, {
      flask: 'round_flask',
      condenser: 'burette',
    })
    assert.equal(grade.awardedMarks, 1)
    assert.equal(grade.totalMarks, 3)
    assert.deepEqual(
      grade.items.map((i) => i.status),
      ['correct', 'wrong', 'blank'],
    )
    // 結果 key 用公開 s key，同學生畫面 spot 對齊。
    assert.deepEqual(
      grade.items.map((i) => i.key),
      ['s1', 's2', 's3'],
    )
  })
  it('公開 s/o key 格式判分正確：全對滿分、揀錯 0 分', () => {
    const pub = toPublicLabelling(LABELLING_FIXTURE_ZH)
    const optionKeyByText = new Map(pub.options.map((o) => [o.text, o.key]))
    const all = gradeLabelling(LABELLING_FIXTURE_ZH, {
      s1: optionKeyByText.get('圓底燒瓶')!,
      s2: optionKeyByText.get('冷凝器')!,
      s3: optionKeyByText.get('錐形瓶')!,
    })
    assert.equal(all.awardedMarks, 3)
    assert.equal(all.totalMarks, 3)
    const wrong = gradeLabelling(LABELLING_FIXTURE_ZH, {
      s1: optionKeyByText.get('滴定管')!,
    })
    assert.deepEqual(
      wrong.items.map((i) => i.status),
      ['wrong', 'blank', 'blank'],
    )
  })
  it('toPublicLabelling 剔除 correct、保留形狀同提示', () => {
    const pub = toPublicLabelling(LABELLING_FIXTURE_ZH, () => 0.5)
    assert.ok(!JSON.stringify(pub).includes('"correct"'))
    assert.equal(pub.shapes.length, 3)
    assert.equal(pub.options.length, 4)
  })
})

// 答案洩漏 guard（2026-12-22）：公開 payload 嘅 key 唔可以等於正確
// 對應，唔可以有 correct／correctPosition 欄位。Labelling 用對抗
// fixture（spot.key 等於正確 option.key，題庫真實形態）證明重編碼。
describe('公開投影答案洩漏 guard', () => {
  it('labelling：spot.key 等於正確 option.key 都唔洩漏', () => {
    const spec = {
      alt: '示意圖',
      shapes: [],
      spots: [
        { key: 'condenser', hint: '中間斜管', x: 50, y: 33, correct: 'condenser', marks: 1 },
        { key: 'flask', hint: '左邊容器', x: 22, y: 48, correct: 'flask', marks: 1 },
      ],
      options: [
        { key: 'condenser', text: '冷凝器' },
        { key: 'flask', text: '燒瓶' },
        { key: 'burette', text: '滴定管' },
      ],
    }
    const pub = toPublicLabelling(spec)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('"correct"'))
    assert.ok(!json.includes('condenser'), '原 spot／option key 唔入 payload')
    assert.ok(!json.includes('flask'), '原 spot／option key 唔入 payload')
    assert.ok(!json.includes('burette'), '原 option key 唔入 payload')
    assert.deepEqual(
      pub.spots.map((s) => s.key),
      ['s1', 's2'],
    )
    assert.deepEqual(
      pub.options.map((o) => o.key).sort(),
      ['o1', 'o2', 'o3'],
    )
    // spot 公開 key 同任何 option 公開 key 分開命名空間，唔會相等。
    for (const spot of pub.spots) {
      for (const option of pub.options) assert.notEqual(spot.key, option.key)
    }
    // 用公開 key 作答全對，證明 server 還原映射正確。
    const byText = new Map(pub.options.map((o) => [o.text, o.key]))
    const grade = gradeLabelling(spec, {
      s1: byText.get('冷凝器')!,
      s2: byText.get('燒瓶')!,
    })
    assert.equal(grade.awardedMarks, 2)
  })

  it('matching：公開 item key 唔等於正確 option key、無 correct 欄位', () => {
    const pub = toPublicMatching(MATCHING_FIXTURE_ZH, () => 0.5)
    assert.ok(!JSON.stringify(pub).includes('"correct"'))
    pub.items.forEach((item, i) => {
      assert.notEqual(item.key, MATCHING_FIXTURE_ZH.items[i].correct)
      assert.equal(item.correct, undefined)
    })
  })

  it('ordering：公開 item key 唔等於正確位置、無 correctPosition 欄位', () => {
    const pub = toPublicOrdering(ORDERING_FIXTURE_ZH, () => 0.5)
    assert.ok(!JSON.stringify(pub).includes('correctPosition'))
    const correctPositionByKey = new Map(
      ORDERING_FIXTURE_ZH.items.map((item) => [item.key, item.correctPosition]),
    )
    for (const item of pub.items) {
      assert.notEqual(item.key, String(correctPositionByKey.get(item.key)))
      assert.equal(item.correctPosition, undefined)
    }
  })
})

describe('gradeNoteTaking', () => {
  it('要點包含即中，唔中交自評唔判錯，空白 blank', () => {
    const grade = gradeNoteTaking(NOTE_TAKING_FIXTURE_ZH, {
      day: '逢星期六',
      until: '夜晚好晏',
    })
    assert.deepEqual(
      grade.items.map((i) => i.status),
      ['correct', 'self', 'blank'],
    )
    assert.equal(grade.awardedMarks, 1)
    assert.equal(grade.selfMarkMarks, 1)
    assert.equal(grade.totalMarks, 3)
  })
  it('toPublicNoteTaking 剔除 accept／answer_text、保留材料', () => {
    const pub = toPublicNoteTaking(NOTE_TAKING_FIXTURE_ZH)
    const json = JSON.stringify(pub)
    assert.ok(!json.includes('accept'))
    assert.ok(!json.includes('answer_text'))
    assert.ok(pub.sourceText.includes('圖書館'))
  })
})
