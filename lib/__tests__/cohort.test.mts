import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const C = await import('../cohort.ts')
const read = (p: string) => readFileSync(p, 'utf8')

test('Hong Kong day boundary, not UTC', () => {
  // 2026-12-22 16:30 UTC = 2026-12-23 00:30 Hong Kong.
  assert.equal(C.hongKongDay(new Date('2026-12-22T16:30:00Z')), '2026-12-23')
  assert.equal(C.hongKongDay(new Date('2026-12-22T15:59:00Z')), '2026-12-22')
})

test('cohort key needs a long secret and hides the user id', () => {
  assert.equal(C.cohortKey('user-1', undefined), null)
  assert.equal(C.cohortKey('user-1', 'short'), null)
  const key = C.cohortKey('user-1', 'x'.repeat(32))
  assert.match(key!, /^[0-9a-f]{64}$/)
  assert.ok(!key!.includes('user-1'))
  assert.notEqual(key, C.cohortKey('user-2', 'x'.repeat(32)))
})

test('return window is day 1 to day 7 inclusive', () => {
  assert.equal(C.isReturnDay('2026-12-23', '2026-12-23'), false)
  assert.equal(C.isReturnDay('2026-12-23', '2026-12-24'), true)
  assert.equal(C.isReturnDay('2026-12-23', '2026-12-30'), true)
  assert.equal(C.isReturnDay('2026-12-23', '2026-12-31'), false)
})

test('immature cohort stays out of the denominator', () => {
  assert.equal(C.cohortMatured('2026-12-23', '2026-12-29'), false)
  assert.equal(C.cohortMatured('2026-12-23', '2026-12-30'), true)
  const agg = C.cohortAggregate(
    [
      { first_started_day: '2026-12-23', first_completed_day: '2026-12-23', returned_within_7d: true },
      { first_started_day: '2026-12-28', first_completed_day: '2026-12-28', returned_within_7d: false },
      { first_started_day: '2026-12-28', first_completed_day: null, returned_within_7d: false },
    ],
    '2026-12-30',
  )
  assert.equal(agg.personCompletionRate.label, '2/3 = 66.7%（樣本不足，只作參考）')
  assert.equal(agg.maturedCohort, 1)
  assert.equal(agg.returnRate.numerator, 1)
})

test('migration: RLS on, no anon/authenticated rights, 30 day expiry', () => {
  const sql = read('supabase/migrations/20261222150000_cohort_measurement.sql')
  assert.match(sql, /create table if not exists public\.practice_cohort/)
  assert.match(sql, /alter table public\.practice_cohort enable row level security/)
  assert.match(sql, /revoke all on table public\.practice_cohort from anon, authenticated/)
  assert.match(sql, /p_day \+ 30/)
  assert.match(sql, /cleanup_practice_cohort/)
  assert.match(sql, /mode in \('full', 'just_one'\)/)
  assert.doesNotMatch(sql, /create policy/)
})

test('account deletion covers the hashed cohort table', async () => {
  const { HASHED_USER_TABLES } = await import('../privacy/userData.ts')
  assert.ok((HASHED_USER_TABLES as readonly string[]).includes('practice_cohort'))
  const route = read('app/api/account/delete/route.ts')
  assert.match(route, /HASHED_USER_TABLES/)
  assert.match(route, /cohortKey\(userId, process\.env\.COHORT_HASH_SECRET\)/)
})

test('weekly script only calls the aggregate RPC', () => {
  const script = read('scripts/analytics/cohort-weekly.mts')
  assert.match(script, /cohort_weekly_aggregate/)
  assert.doesNotMatch(script, /practice_cohort\?select/)
})

test('30 day cleanup rides the existing authenticated cron, no new public endpoint', () => {
  const route = read('app/api/cron/exam-day-nudge/route.ts')
  const authAt = route.indexOf('CRON_SECRET')
  const cleanupAt = route.indexOf("rpc('cleanup_practice_cohort')")
  assert.ok(authAt >= 0 && cleanupAt > authAt, 'cleanup must run only after cron auth')
  assert.match(route, /unauthorized/)
  const vercel = read('vercel.json')
  assert.doesNotMatch(vercel, /cohort/)
})
