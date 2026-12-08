import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { aggregateCountGroups } from '../counts/model.ts'

const group = ['demo', 'intro', 'mc', 'medium', 7]
test('all totals, type and difficulty splits reconcile from ONE snapshot', () => {
  const groups = [group, ['demo','intro','text','hard',3], ['demo','units','long','easy',2], ['other','intro','mc','easy',5]]
  const data = aggregateCountGroups(groups)
  assert.deepEqual([data.total,data.mc,data.written,data.text,data.long,data.easy,data.medium,data.hard], [17,12,5,3,2,7,7,3])
  assert.equal(data.subjects.demo.total, 12)
  assert.equal(data.subjects.demo.topics.intro.total, 10)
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
  const many = Array.from({ length: 1500 },(_,i) => ['demo','t'+i,'mc','hard',1])
  assert.equal(aggregateCountGroups(many).total, 1500)
})
test('fresh-only HTTP boundary; a DB outage is not a zero inventory', () => {
  const server = readFileSync('lib/counts/server.ts','utf8')
  const route = readFileSync('app/api/bank-counts/route.ts','utf8')
  assert.match(server,/import 'server-only'/)
  assert.match(server,/rpc\/live_bank_count_groups/)
  assert.match(server,/cache: 'no-store'/)
  assert.doesNotMatch(server,/\/questions\?|summary\.generated|question_bank_versions/)
  assert.match(route,/no-store/); assert.match(route,/status: 503/)
})
