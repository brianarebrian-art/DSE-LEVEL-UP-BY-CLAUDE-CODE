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
})
