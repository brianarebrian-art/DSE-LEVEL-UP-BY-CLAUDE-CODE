import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isSafeFrameworkLabel, safeFrameworkLabel } from '../practice/safeLabel.ts'
import { assertNoAnswerLeak } from '../practice/serverSession.ts'

describe('safeFrameworkLabel', () => {
  it('keeps short curriculum labels', () => {
    assert.equal(isSafeFrameworkLabel('數學必修課程 · 學習單位 13：圓方程'), true)
    assert.equal(isSafeFrameworkLabel('應用生態學'), true)
    assert.equal(isSafeFrameworkLabel('Writing', 'en'), true)
    assert.equal(isSafeFrameworkLabel('2027 set film: Chinatown (1974)', 'en'), true)
  })

  it('rejects production notes that carry the answer', () => {
    assert.equal(
      isSafeFrameworkLabel(
        '電子衍射：電子經 60 V 加速，λ = 0.159 nm，與原子間距 0.15 nm 相若而衍射；電壓加倍至 120 V 時波長為 0.112 nm',
      ),
      false,
    )
    assert.equal(
      isSafeFrameworkLabel(
        'Rayleigh 判據藍光與紅光比較：sinθ = 0.85，藍光 450 nm 的 d_min = 323 nm，紅光 700 nm 的 d_min = 502 nm',
      ),
      false,
    )
    assert.equal(
      isSafeFrameworkLabel('Topic C C7：價格嘅分配功能：相對價格變動 → 生產數量變動 → 資源調配'),
      false,
    )
    assert.equal(isSafeFrameworkLabel('儲蓄等於投資'), false)
    assert.equal(
      isSafeFrameworkLabel(
        "The luminosity of a star is determined by its surface temperature and radius (Stefan's law)",
        'en',
      ),
      false,
    )
  })

  it('falls back to the topic label', () => {
    assert.equal(safeFrameworkLabel('電子衍射：電子經 60 V 加速，λ = 0.159 nm', '原子世界'), '原子世界')
    assert.equal(safeFrameworkLabel('應用生態學', '生態系'), '應用生態學')
    assert.equal(safeFrameworkLabel(undefined, '生態系'), '生態系')
  })

  it('never returns an over-long fallback (PE history topic, 94 chars)', () => {
    const pe =
      'Physical Education, Sport, Recreation, Leisure and a Flourishing Life: History and Development'
    assert.equal(pe.length, 94)
    assert.equal(isSafeFrameworkLabel(pe, 'en'), false)
    const out = safeFrameworkLabel(pe, pe, 'en')
    assert.ok(out.length > 0 && out.length <= 80)
    assert.equal(isSafeFrameworkLabel(out, 'en'), true)
    // Colon head is preferred over a mid-phrase truncation.
    assert.equal(
      out,
      'Physical Education, Sport, Recreation, Leisure and a Flourishing Life',
    )
  })

  it('never returns an over-long Chinese fallback', () => {
    const longZh = '體育運動康樂消閒與豐盛人生歷史和發展'.repeat(4)
    assert.ok(longZh.length > 48)
    const out = safeFrameworkLabel(longZh, longZh)
    assert.ok(out === '' || isSafeFrameworkLabel(out))
    assert.ok(out.length <= 48)
  })

  it('never returns an unsafe fallback verbatim', () => {
    const bad = '答案等於 42。'
    const out = safeFrameworkLabel(bad, bad)
    assert.equal(out, '')
    const badEn = 'The result equals 42; therefore done'
    assert.equal(safeFrameworkLabel(badEn, badEn, 'en'), '')
  })

  it('keeps a safe value even when the fallback is unsafe', () => {
    assert.equal(safeFrameworkLabel('應用生態學', '答案等於 42。'), '應用生態學')
    assert.equal(safeFrameworkLabel('Writing', 'x'.repeat(200), 'en'), 'Writing')
  })

  it('guard passes a payload built from the repaired label', () => {
    const pe =
      'Physical Education, Sport, Recreation, Leisure and a Flourishing Life: History and Development'
    const label = safeFrameworkLabel(pe, pe, 'en')
    assert.deepEqual(
      assertNoAnswerLeak({ questions: [{ id: 'q1', frameworkEn: label }] }),
      [],
    )
  })
})

describe('assertNoAnswerLeak metadata keys', () => {
  it('flags production metadata keys', () => {
    const leaks = assertNoAnswerLeak({
      questions: [
        {
          id: 'q1',
          skill_target: 'x',
          parameterization: {},
          parameterisation: {},
          deterministic_science_check: {},
          difficulty_source: 'x',
          originality_check: 'x',
          common_errors: [],
          distractor_analysis: 'x',
          editorial_status: 'x',
          sen_support: 'x',
        },
      ],
    })
    assert.equal(leaks.length, 10)
  })

  it('flags an answer-bearing framework value but not a label', () => {
    assert.deepEqual(
      assertNoAnswerLeak({ questions: [{ id: 'q1', framework: '應用生態學' }] }),
      [],
    )
    assert.equal(
      assertNoAnswerLeak({
        questions: [{ id: 'q1', framework: '藍光 450 nm 的 d_min = 323 nm' }],
      }).length,
      1,
    )
  })

  it('flags optionIds in a pre-answer payload', () => {
    assert.equal(
      assertNoAnswerLeak({ questions: [{ id: 'q1', optionIds: [2, 0, 1, 3] }] }).length,
      1,
    )
  })
})
