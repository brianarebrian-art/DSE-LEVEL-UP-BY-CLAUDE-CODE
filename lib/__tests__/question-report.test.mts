// Question reports sent to the site (audit #7, founders' reply "a", 2026-10-04).
// Only what the student picks is stored: question id, category, language, time. The student's
// own description never reaches the site (charter §16.E constraint 5), and nothing links a
// report to a student.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { parseReport, toRow, CATEGORIES } = await import('../questionReport.ts')
const read = (p: string) => readFileSync(p, 'utf8')
const strip = (s: string) => s.replace(/^\s*--.*$/gm, '').replace(/^\s*\/\/.*$/gm, '')

test('a valid report keeps only id, category and language', () => {
  const r = parseReport({ questionId: 'chist_floor_07', category: 'answer', locale: 'zh', detail: '我個名係…', name: 'x' })
  assert.ok(r.ok)
  assert.deepEqual(r.value, { questionId: 'chist_floor_07', category: 'answer', locale: 'zh' })
  assert.deepEqual(Object.keys(toRow(r.value)).sort(), ['category', 'locale', 'question_id'])
})

test('bad input is rejected', () => {
  for (const body of [
    null, [], 'x',
    { questionId: '', category: 'answer', locale: 'zh' },
    { questionId: 'a b', category: 'answer', locale: 'zh' },
    { questionId: 'x'.repeat(101), category: 'answer', locale: 'zh' },
    { questionId: 'q1', category: 'nope', locale: 'zh' },
    { questionId: 'q1', category: 'answer', locale: 'fr' },
  ]) assert.equal(parseReport(body).ok, false, JSON.stringify(body)?.slice(0, 60))
})

test('the migration matches the categories and holds nothing that identifies a student', () => {
  const sql = strip(read('supabase/migrations/0020_question_reports.sql'))
  const keys = sql.match(/category in \(([^)]*)\)/)![1].match(/'([a-z]+)'/g)!.map((k) => k.slice(1, -1))
  assert.deepEqual(keys, CATEGORIES.map((c) => c.key))
  assert.doesNotMatch(sql, /user_id|ip_address|user_agent|email|detail|\bname\b/)
  assert.match(sql, /enable row level security/)
  assert.match(sql, /revoke all on table public\.question_reports from anon, authenticated/)
  assert.doesNotMatch(sql, /create policy/)
})

test('unsigned reports are rejected before insert; a missing table is still 503', () => {
  const route = strip(read('app/api/report/route.ts'))
  assert.match(route, /getSyncUserId\(\)/)
  assert.match(route, /if \(!userId\) return NextResponse\.json\(\{ error: 'unauthenticated' \}, \{ status: 401 \}\)/)
  const gate = route.indexOf('if (!userId)')
  const helper = route.indexOf('insertOnlyIfSignedIn(')
  const insert = route.indexOf('.insert(')
  assert.ok(gate !== -1 && helper > gate && insert > helper)
  assert.equal(route.split('.insert(').length - 1, 1)
  assert.doesNotMatch(route, /user_id|x-forwarded-for|x-real-ip|user-agent|cookies\(/)
  assert.match(route, /parseReport\(read\.value\)/)
  assert.match(route, /toRow\(parsed\.value\)/)
  assert.match(read('lib/api/signedWrite.ts'), /'PGRST205'/)
  assert.match(read('lib/api/signedWrite.ts'), /status: missing \? 503 : 500/)
})

test('the button sends no description and only says "received" on { ok: true }', () => {
  const src = read('components/ReportQuestionButton.tsx')
  const body = src.match(/body: JSON\.stringify\((\{[^}]*\})\)/)![1]
  assert.equal(body, "{ questionId, category: cat, locale: en ? 'en' : 'zh' }")
  assert.match(src, /res\.status === 401 \|\| data\?\.error === 'unauthenticated'/)
  assert.match(src, /setSend\('guest'\)/)
  assert.match(src, /GuestProductWriteNote/)
  assert.match(src, /setSend\(res\.ok && data\?\.ok === true \? 'sent' : 'failed'\)/)
  assert.match(src, /傳送唔到。請用下面嘅電郵寄出。/)
  assert.match(src, /呢度寫嘅字只會經你自己嘅電郵寄出，本站唔會儲存。/)
  assert.match(src, /覺得有錯？一按即查/)
  assert.match(src, /已收到，\$\{tutorLabel\}會跟進/)
  assert.doesNotMatch(src, /AI生成替換/)
  assert.match(src, /scanInclusiveText/)
})

test('reports have their own per-IP limit, and the privacy page explains them', async () => {
  // Milestone A: report／feedback share route class `report` (10 / 10 min).
  const { apiRouteClass, limitForRouteClass } = await import('../rateLimit.ts')
  assert.equal(apiRouteClass('/api/report'), 'report')
  assert.equal(apiRouteClass('/api/feedback'), 'report')
  assert.equal(limitForRouteClass('report').limit, 10)
  assert.match(read('proxy.ts'), /apiRouteClass|limitForRouteClass/)
  const privacy = read('app/privacy/PrivacyClient.tsx')
  assert.match(privacy, /'報告題目問題'/)
  assert.match(privacy, /唔會記低你嘅帳戶、IP 位址或者裝置/)
})

test('reference is an unguessable UUID and status lookup leaks nothing extra', () => {
  const route = read('app/api/report/route.ts')
  // 回條編號唔可以係順序數字 id：可以逐個試，摸到其他人嘅報告。
  assert.match(route, /\.select\('reference'\)/)
  assert.doesNotMatch(route, /\.select\('id'\)/)

  const status = read('app/api/report/status/route.ts')
  assert.match(status, /\.select\('status, created_at'\)/)
  assert.match(status, /\.eq\('reference', ref\.toLowerCase\(\)\)/)
  // 只回狀態同日期：唔回題號、類別或報告內容。
  assert.doesNotMatch(status, /questionId|question_id|category/)
  assert.match(status, /\{ status, createdAt: data\.created_at \}/)
  // 七個資料表狀態全部有映射，未知值唔扮 received。
  for (const db of ['open', 'queued', 'investigating', 'confirmed', 'needs_human', 'fixed', 'rejected']) {
    assert.match(status, new RegExp(`${db}: '(received|checking|fixed|no_change)'`), db)
  }
  assert.doesNotMatch(status, /\?\? 'received'/)
  assert.match(status, /error: 'unavailable'[\s\S]*503/)

  const migration = read('supabase/migrations/20261214161500_question_report_reference.sql')
  assert.match(migration, /add column if not exists reference uuid/)
  assert.match(migration, /create unique index if not exists question_reports_reference_key/)
  assert.doesNotMatch(migration, /create policy/)
})

test('students are told about the reference before sending and can check it in two places', () => {
  const button = read('components/ReportQuestionButton.tsx')
  assert.match(button, /送出之後，你會收到一個回條編號/)
  assert.match(button, /after you send, you will get a reference number/)
  assert.match(button, /複製回條編號/)
  assert.match(button, /Copy the reference/)
  assert.match(button, /已有回條編號？查報錯狀態/)
  assert.match(button, /<ReportStatusLookup headingLevel=\{3\} \/>/)
  // 冇編號返嚟要講明，唔可以留空白扮有得查。
  assert.match(button, /今次冇回條編號，網上查唔到狀態/)

  const lookup = read('components/ReportStatusLookup.tsx')
  assert.match(lookup, /查報錯狀態/)
  assert.match(lookup, /Check a report status/)
  assert.match(lookup, /\/api\/report\/status\?ref=/)
  assert.match(lookup, /搵唔到呢個編號。編號可能唔正確，或者未有紀錄/)
  assert.match(lookup, /舊格式編號（純數字），網上查唔到/)
  for (const label of ['已收到', '核查中', '已修正', '查證後不作修改']) {
    assert.ok(lookup.includes(label), label)
  }

  const feedback = read('app/feedback/FeedbackClient.tsx')
  assert.match(feedback, /import ReportStatusLookup/)
  assert.ok((feedback.match(/<ReportStatusLookup \/>/g) ?? []).length >= 2)
})
