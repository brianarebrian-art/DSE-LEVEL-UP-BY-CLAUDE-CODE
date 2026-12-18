// 安全收窄（2026-12-19）：catalog ids 唔准批量枚舉，check 雙桶限流。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const catalog = readFileSync('app/api/practice/catalog/route.ts', 'utf8')
const check = readFileSync('app/api/practice/check/route.ts', 'utf8')

test('ids 超量／重複／格式唔合格直接拒絕，唔靜靜截斷', () => {
  assert.match(catalog, /rawIds\.length > MAX_CATALOG_SLICE/)
  assert.match(catalog, /new Set\(rawIds\)\.size !== rawIds\.length/)
  assert.match(catalog, /invalid_ids/)
  assert.doesNotMatch(catalog, /wantedIds = idsParam[\s\S]{0,200}slice\(0, MAX_CATALOG_SLICE\)/)
})

test('ids 只准該課題題目，續做路徑獨立嚴限流', () => {
  assert.match(catalog, /!topicFilter \|\| q\.topic === topicFilter/)
  assert.match(catalog, /checkCatalogRateLimit\(`ids:\$\{rateKey\}`, Date\.now\(\), 10\)/)
})

test('check 學生桶加 IP 桶雙限流', () => {
  assert.match(check, /check-student:/)
  assert.match(check, /check-ip:/)
  assert.match(check, /STUDENT_SEED_COOKIE/)
})
