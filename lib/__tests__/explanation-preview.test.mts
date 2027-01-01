import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { previewSteps, splitSentences } = await import('../explanationPreview.ts')

test('two or three sentences stay open; a fourth waits', () => {
  const two = previewSteps('先因式分解。再驗根。')
  assert.deepEqual(two.steps, ['先因式分解。', '再驗根。'])
  assert.deepEqual(two.rest, [])

  const four = previewSteps('第一句。第二句。第三句。第四句。')
  assert.equal(four.steps.length, 3)
  assert.deepEqual(four.rest, ['第四句。'])
})

test('a decimal inside math is not a sentence break', () => {
  const parts = splitSentences('根是 $x = 1.5$。下一步再代入。')
  assert.equal(parts.length, 2)
  assert.match(parts[0], /\$x = 1\.5\$/)
  assert.doesNotMatch(parts[0], /^根是 \$x = 1\.$/)
})

test('one sentence is shown whole, not collapsed to a fragment', () => {
  const text = '因式分解之後兩個根都要變號再逐個代入原式核對。'
  const preview = previewSteps(text)
  assert.deepEqual(preview.steps, [text])
  assert.deepEqual(preview.rest, [])
})

test('the scolding always-show control is gone from the explanation component', () => {
  const src = readFileSync(new URL('../../components/StagedExplanation.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /以後唔好收埋/)
  assert.match(src, /previewSteps/)
})

test('currency amounts do not mask the English between them', () => {
  const parts = splitSentences(
    'Assets are HK$480,000 and liabilities of HK$170,000. Find the capital.',
  )
  assert.deepEqual(parts, [
    'Assets are HK$480,000 and liabilities of HK$170,000.',
    'Find the capital.',
  ])

  // A full stop between two amounts is a real sentence break. The old
  // regex masked from the first $ to the second, swallowing that stop.
  const stopped = splitSentences(
    'He paid HK$480,000. The balance is HK$170,000. Find the capital.',
  )
  assert.deepEqual(stopped, [
    'He paid HK$480,000.',
    'The balance is HK$170,000.',
    'Find the capital.',
  ])

  const bare = splitSentences('售價 $120,000，成本 $80,000。求利潤。')
  assert.deepEqual(bare, ['售價 $120,000，成本 $80,000。', '求利潤。'])
})

test('a real formula is still masked when splitting', () => {
  const parts = splitSentences('Solve the equation $2x^2-5x-3=0$. Then check both roots.')
  assert.deepEqual(parts, ['Solve the equation $2x^2-5x-3=0$.', 'Then check both roots.'])

  const decimal = splitSentences('The root is $x = 1.5$. Substitute it back.')
  assert.deepEqual(decimal, ['The root is $x = 1.5$.', 'Substitute it back.'])
})

test('currency and a formula in the same passage split cleanly', () => {
  const parts = splitSentences(
    'Assets are HK$480,000. Solve $2x^2-5x-3=0$ for x. Then state the capital.',
  )
  assert.deepEqual(parts, [
    'Assets are HK$480,000.',
    'Solve $2x^2-5x-3=0$ for x.',
    'Then state the capital.',
  ])

  const mixed = splitSentences(
    'Capital is HK$480,000 minus HK$170,000, so $480000-170000=310000$. State it.',
  )
  assert.deepEqual(mixed, [
    'Capital is HK$480,000 minus HK$170,000, so $480000-170000=310000$.',
    'State it.',
  ])
})
