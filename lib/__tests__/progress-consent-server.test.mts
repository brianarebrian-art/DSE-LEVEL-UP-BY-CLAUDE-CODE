// /api/progress server 端同意閘鎖（2026-12-20）。
//
// Client 同意閘 fail-closed 只係唔主動同步；改過嘅 client 可以繞過佢
// 直接 GET/POST /api/progress。所以 server 讀寫進度之前要自己查
// privacy_consents，確認同意咗現行 POLICY_VERSION（2026-12-21.v1）。
// 未同意／版本舊／查詢出錯一律 403，唔回傳、唔寫入。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const { hasCurrentPolicyConsent } = await import('../privacy/consentServer.ts')
const { POLICY_VERSION } = await import('../privacy/consent.ts')

type Row = { policy_version?: string | null } | null

/** 假 supabase client：記低查詢點打，證明只查本人一行、唔全表掃。 */
function fakeClient(result: { data: Row; error: unknown }) {
  const calls: string[] = []
  const client = {
    from(table: string) {
      calls.push(`from:${table}`)
      return {
        select(columns: string) {
          calls.push(`select:${columns}`)
          return {
            eq(column: string, value: string) {
              calls.push(`eq:${column}=${value}`)
              return {
                maybeSingle: async () => {
                  calls.push('maybeSingle')
                  return result
                },
              }
            },
          }
        },
      }
    },
  }
  return { client: client as never, calls }
}

test('現行版本係 2026-12-21.v1', () => {
  assert.equal(POLICY_VERSION, '2026-12-21.v1')
})

test('未同意（冇紀錄）→ false', async () => {
  const { client, calls } = fakeClient({ data: null, error: null })
  assert.equal(await hasCurrentPolicyConsent(client, 'user-1'), false)
  // 沿用 consent 儲存同查詢：同一張表、只揀 policy_version、eq 本人、maybeSingle
  assert.deepEqual(calls, [
    'from:privacy_consents',
    'select:policy_version',
    'eq:user_id=user-1',
    'maybeSingle',
  ])
})

test('舊版本同意 → false（唔可以扮同意過新版）', async () => {
  const { client } = fakeClient({ data: { policy_version: '2026-12-16.v1' }, error: null })
  assert.equal(await hasCurrentPolicyConsent(client, 'user-1'), false)
})

test('已同意現行版本 → true', async () => {
  const { client } = fakeClient({ data: { policy_version: POLICY_VERSION }, error: null })
  assert.equal(await hasCurrentPolicyConsent(client, 'user-1'), true)
})

test('查詢失敗 → throw，唔可以當同意（fail-closed）', async () => {
  const boom = new Error('db down')
  const { client } = fakeClient({ data: null, error: boom })
  await assert.rejects(() => hasCurrentPolicyConsent(client, 'user-1'), boom)
})

// ── route 接線鎖：GET 同 POST 都要先過閘，先掂 user_progress ──────────────
const route = readFileSync(join(process.cwd(), 'app/api/progress/route.ts'), 'utf8')

function handlerBody(name: 'GET' | 'POST'): string {
  const start = route.indexOf(`export async function ${name}`)
  assert.ok(start >= 0, `搵唔到 ${name} handler`)
  const rest = route.slice(start)
  const next = rest.indexOf('\nexport async function', 1)
  return next >= 0 ? rest.slice(0, next) : rest
}

test('拒絕回應係 403，查詢出錯都行同一條拒絕路徑', () => {
  assert.match(route, /hasCurrentPolicyConsent\(getServiceSupabase\(\), userId\)/)
  assert.match(route, /\{ error: 'privacy consent required' \}, \{ status: 403 \}/)
  // catch 之後跌落 403，唔係跌落繼續讀寫
  const gate = route.slice(route.indexOf('async function requireCurrentConsent'))
  const gateBody = gate.slice(0, gate.indexOf('\n}'))
  assert.match(gateBody, /catch \(e\) \{[\s\S]*safeLog/)
  assert.ok(
    gateBody.indexOf('catch') < gateBody.indexOf('status: 403'),
    '查詢出錯要行去 403，唔可以 fail-open',
  )
})

test('GET：同意閘喺讀 user_progress 之前，未同意唔回傳', () => {
  const get = handlerBody('GET')
  const gateAt = get.indexOf('requireCurrentConsent(userId)')
  assert.ok(gateAt >= 0, 'GET 冇查同意')
  assert.match(get, /if \(denied\) return denied/)
  assert.ok(gateAt < get.indexOf('.from(TABLE)'), 'GET 讀咗進度先查同意 —— 未同意都會回傳')
  // 登入檢查仍然喺最前：登出要 401，唔係 403
  assert.ok(get.indexOf('status: 401') < gateAt, 'GET 登出應該先 401')
})

test('POST：同意閘喺讀 body 同寫入之前，未同意唔寫入', () => {
  const post = handlerBody('POST')
  const gateAt = post.indexOf('requireCurrentConsent(userId)')
  assert.ok(gateAt >= 0, 'POST 冇查同意')
  assert.match(post, /if \(denied\) return denied/)
  assert.ok(gateAt < post.indexOf('readJsonLimited'), 'POST 讀咗 body 先查同意')
  assert.ok(gateAt < post.indexOf('.upsert('), 'POST 寫咗先查同意 —— 未同意都會寫入')
  assert.ok(post.indexOf('status: 401') < gateAt, 'POST 登出應該先 401')
})
