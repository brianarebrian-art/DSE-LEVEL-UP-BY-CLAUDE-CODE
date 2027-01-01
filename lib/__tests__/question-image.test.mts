// P0 圖片 2026-12-17：data.image 白名單、防偽站內 src、normalize／public 投影。
import { test } from 'node:test'
import assert from 'node:assert/strict'

const { isSafeQuestionImageSrc, sanitizeQuestionImage } = await import('../practice/questionImage.ts')
const { normalizeBankRows } = await import('../practice/normalizeBank.ts')
const { toPublicMc, toPublicWritten, projectPaperMc } = await import('../practice/publicQuestion.ts')

const GOOD = {
  src: 'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/physics_electricity_magnetism.webp',
  altZh: '題目附圖（電路圖），請看圖作答。',
  altEn: 'Figure for this question (circuit diagram). Answer from the figure.',
  theme: 'auto',
}

test('Storage WebP 白名單路徑接受（包底線）', () => {
  assert.equal(isSafeQuestionImageSrc(GOOD.src), true)
  assert.deepEqual(sanitizeQuestionImage({ ...GOOD, answer: 'A', skill_target: 'x' }), GOOD)
})

test('偽站內／外部／編碼路徑全部拒絕', () => {
  for (const src of [
    '//evil.example/question-images/a.webp',
    'https://evil.example/a.webp',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/a.svg',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/../secret.webp',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/a.webp?x=1',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/a.webp#frag',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/other-bucket/a.webp',
    'https://otherproject.supabase.co/storage/v1/object/public/question-images/a.webp',
    '/question-images/physics-circuit-series.svg',
    '/question-images/a.webp',
    'data:image/webp;base64,AAAA',
    'https://aegekxapxgcfdrkzisis.supabase.co/storage/v1/object/public/question-images/A B.webp',
  ]) {
    assert.equal(isSafeQuestionImageSrc(src), false, src)
    assert.equal(sanitizeQuestionImage({ ...GOOD, src }), undefined, src)
  }
})

test('alt 中英缺一或過長就丟棄成幅圖', () => {
  assert.equal(sanitizeQuestionImage({ ...GOOD, altEn: '' }), undefined)
  assert.equal(sanitizeQuestionImage({ ...GOOD, altZh: '  ' }), undefined)
  assert.equal(sanitizeQuestionImage({ ...GOOD, altZh: 'x'.repeat(301) }), undefined)
  assert.equal(sanitizeQuestionImage(null), undefined)
  assert.equal(sanitizeQuestionImage({ ...GOOD, theme: 'dark' })?.theme, 'auto')
})

function mcRow(image: unknown) {
  return {
    id: 'img_mc_1', subject: 'physics', topic: 'electricity_magnetism', type: 'mc', difficulty: 'medium',
    data: {
      content: '下圖顯示一個電路。下列哪項正確？',
      options: ['甲', '乙', '丙', '丁'], correctIndex: 0, explanation: '解析。',
      image, skill_target: '唔可以入池',
    },
  }
}

test('normalize：有合法附圖嘅指圖 MC 照出，metadata 唔入池', () => {
  const out = normalizeBankRows([mcRow({ ...GOOD, correct: '甲' })], 'physics')
  assert.equal(out.length, 1)
  assert.deepEqual(out[0].image, GOOD)
  assert.equal(JSON.stringify(out[0]).includes('skill_target'), false)
  assert.equal(JSON.stringify(out[0].image).includes('correct'), false)
})

test('normalize：附圖 src 唔合法就當無圖，指圖題被缺圖閘收起', () => {
  const out = normalizeBankRows([mcRow({ ...GOOD, src: 'https://evil.example/a.webp' })], 'physics')
  assert.deepEqual(out, [])
})

test('public 投影：MC／書寫／列印都帶附圖，壞 src 再過濾', () => {
  const [mc] = normalizeBankRows([mcRow(GOOD)], 'physics')
  assert.equal(mc.type, 'mc')
  if (mc.type !== 'mc') return
  assert.deepEqual(toPublicMc(mc).image, GOOD)
  assert.deepEqual(projectPaperMc({ question: mc, options: mc.options, optionsEn: mc.options, answerIndex: 0 }, false).image, GOOD)
  const written = {
    ...mc, type: 'text' as const, referenceAnswer: '答', explanation: '解',
    image: { ...GOOD, src: 'https://evil.example/a.webp' },
  }
  assert.equal(toPublicWritten(written as never).image, undefined)
})
