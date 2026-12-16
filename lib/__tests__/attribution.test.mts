import { test } from 'node:test'
import assert from 'node:assert/strict'
const A = await import('../attribution.ts')

test('UTM 白名單保留，個人參數剔走', () => {
  const href = A.withAttribution('/practice?subject=math', '?utm_source=Threads&utm_medium=bio&utm_campaign=Free_Practice&email=a@b.com&ref=SECRET')
  assert.equal(href, '/practice?subject=math&utm_source=threads&utm_medium=bio&utm_campaign=free_practice')
})
test('已有參數唔覆寫，外部連結唔郁', () => {
  assert.equal(A.withAttribution('/subjects?utm_source=share', '?utm_source=threads'), '/subjects?utm_source=share')
  assert.equal(A.withAttribution('https://example.com', '?utm_source=threads'), 'https://example.com')
})
test('bio 連結去 /start 並分渠道', () => {
  assert.match(A.BIO_LINKS.threads, /\/start\?utm_source=threads&utm_medium=bio/)
  assert.match(A.BIO_LINKS.instagram, /\/start\?utm_source=instagram&utm_medium=bio/)
})
