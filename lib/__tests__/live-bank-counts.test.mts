import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { aggregateTopicCounts } from '../counts/model.ts'

// v3 預聚合行：[dbSubject, topic, total, mc, text, long, easy, medium, hard]
const row = ['physics', 'mechanics', 7, 7, 0, 0, 0, 7, 0]
test('all totals, type and difficulty splits reconcile from ONE snapshot', () => {
  const rows = [row, ['physics','wave_motion',5,2,1,2,2,0,3], ['citizenship','cs_theme1',5,5,0,0,5,0,0], ['math','m1_probability',4,4,0,0,4,0,0], ['math','loci',6,6,0,0,0,0,6]]
  const data = aggregateTopicCounts(rows)
  assert.deepEqual([data.total,data.mc,data.written,data.text,data.long,data.easy,data.medium,data.hard], [27,24,3,1,2,11,7,9])
  assert.equal(data.subjects.physics.total, 12)
  assert.equal(data.subjects.physics.topics.mechanics.total, 7)
  // DB slug remap：citizenship→csd、math m1_ 課題拆去 m1、必修 math 唔含延伸
  assert.equal(data.subjects.csd.total, 5)
  assert.equal(data.subjects.m1.total, 4)
  assert.equal(data.subjects.math.total, 6)
  for (const s of Object.values(data.subjects)) {
    assert.equal(s.total, s.mc+s.written)
    assert.equal(s.written,s.text+s.long)
    assert.equal(s.total, Object.values(s.topics).reduce((sum,t) => sum + t.total, 0))
  }
  assert.equal(aggregateTopicCounts([row]).total, 7) // withdrawals reduce again
  assert.equal(aggregateTopicCounts([]).total, 0)
})
test('no truncated, invalid, duplicated or unsafe counts become apparent zero or partial totals', () => {
  for (const rows of [null,{}, [row,row], [['s','t',-2,0,0,0,0,0,0]], [['s','t',1,0.1,0,0,1,0,0]], [['s','t',2,1,0,0,1,0,0]], [['s','t',1,1,0,0,0,0,0]], [['s','constructor',1,1,0,0,1,0,0]], [['physics','mechanics','mc','medium',7]]]) assert.throws(() => aggregateTopicCounts(rows))
  const many = Array.from({ length: 1500 },(_,i) => ['physics','t'+i,1,1,0,0,0,0,1])
  assert.equal(aggregateTopicCounts(many).total, 1500)
})
test('fresh-only HTTP boundary; a DB outage is not a zero inventory', () => {
  const server = readFileSync('lib/counts/server.ts','utf8')
  const route = readFileSync('app/api/bank-counts/route.ts','utf8')
  const client = readFileSync('lib/counts/useLiveBankCounts.ts','utf8')
  assert.match(server,/import 'server-only'/)
  // 預聚合 v3 RPC；真數排除 _en 配對行喺 DB 謂詞，server 傳收起名單
  assert.match(server,/live_bank_counts_v3/)
  assert.match(server,/allWithheldIds/)
  assert.match(server,/cache: 'no-store'/)
  assert.doesNotMatch(server,/summary\.generated|question_bank_versions|live_bank_count_groups_v2/)
  // server／CDN／client 三邊都係 5 分鐘（egress 減量 2026-12-18）
  assert.match(server,/CACHE_TTL_MS = 300_000/)
  assert.match(route,/s-maxage=300/)
  assert.match(client,/MIN_REFETCH_MS = 300_000/)
  assert.match(route,/no-store/); assert.match(route,/status: 503/)
})
