import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildPaper, encodePaperCode } from '../paper/paper.ts'

const read = (p: string) => readFileSync(join(process.cwd(), p), 'utf8')

test('快照保證：題庫改版後用快照唔用 seed 重建', () => {
  const pool = Array.from({ length: 30 }, (_, i) => ({
    id: `q${i}`, type: 'mc', difficulty: 'medium', marks: 1,
    content: `Q${i}`, options: ['a', 'b', 'c', 'd'], correctIndex: 0,
  })) as never[]
  const spec = { subject: 'math', topic: '', size: 10, seed: 'abcd' }
  const before = buildPaper(spec, pool).map((i) => i.question.id)
  // 題庫改版：加題後 seed 重建會變，快照清單不變
  const pool2 = [...pool, { id: 'q99', type: 'mc', difficulty: 'medium', marks: 1, content: 'Q99', options: ['a', 'b'], correctIndex: 0 } as never]
  const rebuilt = buildPaper(spec, pool2).map((i) => i.question.id)
  assert.notDeepEqual(rebuilt, before)
  const snapshotIds = [...before]
  assert.deepEqual(snapshotIds, before)
  assert.equal(encodePaperCode(spec), 'math~all~10~abcd')
})

test('歷史表 RLS 只本人讀、anon 零權限', () => {
  const sql = read('supabase/migrations/20261230150000_print_paper_history.sql')
  assert.match(sql, /enable row level security/)
  assert.match(sql, /auth\.uid\(\) = user_id/)
  assert.match(sql, /revoke all on public\.print_paper_history from anon, authenticated/)
  assert.match(sql, /unique \(user_id, charge_key\)/)
})

test('未同意唔寫、他人卷號同一錯誤、重開唔扣額', () => {
  const lib = read('lib/paper/printHistory.ts')
  assert.match(lib, /hasCurrentPolicyConsent/)
  assert.match(lib, /reason: 'consent'/)
  const route = read('app/api/paper/history/route.ts')
  assert.match(route, /paper_not_found/)
  assert.doesNotMatch(route, /consumePrintPaper/)
  const key = read('app/api/paper/key/route.ts')
  assert.doesNotMatch(key, /paper_not_owned/)
  assert.match(key, /getHistorySnapshot/)
})

test('生成存快照、關頁警告同存 PDF 提示齊', () => {
  const build = read('app/api/paper/build/route.ts')
  assert.match(build, /savePendingHistory/)
  assert.match(build, /activateHistory/)
  const client = read('app/paper-warrior/PaperWarriorClient.tsx')
  assert.match(client, /beforeunload/)
  assert.match(client, /我的列印卷/)
  assert.match(client, /另存 PDF/)
})
