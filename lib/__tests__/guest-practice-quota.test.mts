// Guest free-session gate (Fluid Active CPU / charter §3.1).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const Q = await import('../guestPracticeQuota.ts')
const {
  GUEST_FREE_SESSION_KEY,
  GUEST_FREE_SESSION_QUESTIONS,
  mayStartGuestPractice,
  hasUsedGuestFreeSession,
  markGuestFreeSessionUsed,
  clearGuestFreeSessionUsed,
} = Q

test('free session length matches SESSION_SIZE', async () => {
  const { SESSION_SIZE } = await import('../entitlements.ts')
  assert.equal(GUEST_FREE_SESSION_QUESTIONS, SESSION_SIZE)
  assert.equal(GUEST_FREE_SESSION_QUESTIONS, 10)
})

test('mayStartGuestPractice: signed-in always allowed; unsigned blocked after flag', () => {
  assert.equal(mayStartGuestPractice({ authStatus: 'authenticated', authUiEnabled: true }), true)
  assert.equal(mayStartGuestPractice({ authStatus: 'loading', authUiEnabled: true }), true)
  assert.equal(mayStartGuestPractice({ authStatus: 'unauthenticated', authUiEnabled: false }), true)
})

test('mark / clear round-trip stores only today’s HK day; yesterday does not block', async () => {
  const store = new Map<string, string>()
  const fake = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
      removeItem: (k: string) => {
        store.delete(k)
      },
    },
  }
  const desc = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { value: fake, configurable: true, writable: true })
  try {
    assert.equal(hasUsedGuestFreeSession(), false)
    assert.equal(mayStartGuestPractice({ authStatus: 'unauthenticated', authUiEnabled: true }), true)
    const { hkDayString } = await import('../hkTime.ts')
    markGuestFreeSessionUsed()
    assert.equal(store.get(GUEST_FREE_SESSION_KEY), hkDayString())
    assert.equal(hasUsedGuestFreeSession(), true)
    assert.equal(mayStartGuestPractice({ authStatus: 'unauthenticated', authUiEnabled: true }), false)
    // 每日一節：昨日用咗，今日唔再擋；舊版 '1'（一生一次）亦唔再擋。
    store.set(GUEST_FREE_SESSION_KEY, hkDayString(Date.now() - 24 * 3600 * 1000))
    assert.equal(hasUsedGuestFreeSession(), false)
    store.set(GUEST_FREE_SESSION_KEY, '1')
    assert.equal(hasUsedGuestFreeSession(), false)
    clearGuestFreeSessionUsed()
    assert.equal(hasUsedGuestFreeSession(), false)
    assert.equal(mayStartGuestPractice({ authStatus: 'unauthenticated', authUiEnabled: true }), true)
  } finally {
    if (desc) Object.defineProperty(globalThis, 'window', desc)
    else Reflect.deleteProperty(globalThis, 'window')
  }
})

test('practice gate and APIs enforce the cost boundary', () => {
  const gate = readFileSync('app/practice/PracticeGate.tsx', 'utf8')
  assert.match(gate, /GuestSessionGate/)
  assert.match(gate, /mayStartGuestPractice/)
  assert.match(gate, /guestBlocked/)
  // 證明邊界仍成立，唔靠舊 regex：未登入＋今日用咗（或計時卷）先擋，
  // 擋住時 fetch effect 直接 return（唔出 catalog 請求燒成本），
  // render 亦喺出題之前回 GuestSessionGate。
  assert.match(
    gate,
    /const guestBlocked =\s*!comingSoon &&\s*isAuthUiEnabled\(\) &&\s*authStatus === 'unauthenticated' &&\s*\(timedSet !== null \|\| !mayStartGuestPractice\(\{ authStatus, authUiEnabled: true \}\)\)/,
  )
  const fetchEffect = gate.indexOf('if (guestBlocked || comingSoon) return')
  const catalogFetch = gate.indexOf('fetch(`/api/practice/catalog?')
  assert.ok(fetchEffect > 0 && fetchEffect < catalogFetch, 'blocked guests never fetch the catalog')
  assert.match(gate, /if \(guestBlocked\) return <GuestSessionGate returnPath=\{returnPath\} \/>/)
  // catalog 本身有 per-student/IP 限流，訪客免費節唔可以無限刷題池。
  const catalog = readFileSync('app/api/practice/catalog/route.ts', 'utf8')
  assert.match(catalog, /checkCatalogRateLimit\(rateKey\)/)
  assert.match(catalog, /status: 429|rate_limited/)

  const session = readFileSync('app/practice/PracticeSession.tsx', 'utf8')
  // 完成一節先標記今日用咗（唔係入頁就扣），而且只標未登入者；
  // 登入者唔受每日一節限制，基本功能免費不變。
  const marks = session.match(/if \(authStatus !== 'authenticated'\) markGuestFreeSessionUsed\(\)/g) ?? []
  assert.ok(marks.length >= 2, `guest mark on finish (full + just-one), got ${marks.length}`)
  assert.doesNotMatch(session, /if \(authStatus === 'authenticated'\) markGuestFreeSessionUsed/)

  const countRoute = readFileSync('app/api/practice-count/route.ts', 'utf8')
  // 認證入口改名 getAuthUser；未登入 soft-skip，唔入 Supabase RPC。
  assert.match(countRoute, /const user = await getAuthUser\(\)/)
  assert.match(countRoute, /if \(!user\) \{\s*return NextResponse\.json\(\{ ok: true, counted: false, reason: 'sign_in_required' \}\)/)
  assert.ok(
    countRoute.indexOf('getAuthUser()') < countRoute.indexOf("supabase.rpc(FN"),
    'auth before count RPC',
  )

  const verify = readFileSync('app/api/result/verify/route.ts', 'utf8')
  assert.match(verify, /getSyncUserId/)
  assert.match(verify, /status: 401/)
  // Auth check must run before loading the bank (Fluid CPU).
  const authAt = verify.indexOf('getSyncUserId')
  const loadAt = verify.indexOf('loadRegradeMCQuestions')
  assert.ok(authAt >= 0 && loadAt > authAt, 'auth before bank load')

  const result = readFileSync('app/result/ResultPageClient.tsx', 'utf8')
  assert.match(result, /status !== 'authenticated'\) return/)
  assert.match(result, /guestMustSignIn/)
})

test('charter documents the guest trial as cost control, not a paywall', () => {
  const charter = readFileSync('docs/charter.md', 'utf8')
  assert.match(charter, /未登入每日一節試用/)
  assert.match(charter, /Fluid Active CPU/)
  assert.match(charter, /唔係付費牆/)
})
