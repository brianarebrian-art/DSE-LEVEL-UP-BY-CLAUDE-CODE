import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { aggregateCountGroups } from '../counts/model.ts'

const group = ['physics', 'mechanics', 'mc', 'medium', 7]
test('all totals, type and difficulty splits reconcile from ONE snapshot', () => {
  const groups = [group, ['physics','mechanics','text','hard',3], ['physics','wave_motion','long','easy',2], ['citizenship','cs_theme1','mc','easy',5], ['math','m1_probability','mc','easy',4], ['math','loci','mc','hard',6]]
  const data = aggregateCountGroups(groups)
  assert.deepEqual([data.total,data.mc,data.written,data.text,data.long,data.easy,data.medium,data.hard], [27,22,5,3,2,11,7,9])
  assert.equal(data.subjects.physics.total, 12)
  assert.equal(data.subjects.physics.topics.mechanics.total, 10)
  // DB slug remap：citizenship→csd、math m1_ 課題拆去 m1、必修 math 唔含延伸
  assert.equal(data.subjects.csd.total, 5)
  assert.equal(data.subjects.m1.total, 4)
  assert.equal(data.subjects.math.total, 6)
  for (const s of Object.values(data.subjects)) {
    assert.equal(s.total, s.mc+s.written)
    assert.equal(s.written,s.text+s.long)
    assert.equal(s.total, Object.values(s.topics).reduce((sum,t) => sum + t.total, 0))
  }
  assert.equal(aggregateCountGroups([group]).total, 7) // withdrawals reduce again
  assert.equal(aggregateCountGroups([]).total, 0)
})
test('no truncated, invalid, duplicated or unsafe counts become apparent zero or partial totals', () => {
  for (const rows of [null,{}, [group,group], [['s','t','mc','hard',-2]], [['s','t','mc','hard',0.1]], [['s','t','essay','hard',1]], [['s','constructor','text','easy',1]]]) assert.throws(() => aggregateCountGroups(rows))
  const many = Array.from({ length: 1500 },(_,i) => ['physics','t'+i,'mc','hard',1])
  assert.equal(aggregateCountGroups(many).total, 1500)
})
test('fresh-only HTTP boundary; a DB outage is not a zero inventory', () => {
  const server = readFileSync('lib/counts/server.ts','utf8')
  const route = readFileSync('app/api/bank-counts/route.ts','utf8')
  assert.match(server,/import 'server-only'/)
  // 真數：排除 _en 配對行、數題唔數行；唔用舊 RPC（計行＋DB slug）
  assert.match(server,/not\.like/)
  assert.match(server,/cache: 'no-store'/)
  assert.doesNotMatch(server,/summary\.generated|question_bank_versions/)
  assert.match(route,/no-store/); assert.match(route,/status: 503/)
})
