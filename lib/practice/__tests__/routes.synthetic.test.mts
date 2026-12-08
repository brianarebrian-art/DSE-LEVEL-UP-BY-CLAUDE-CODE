import assert from 'node:assert/strict'
import { test, beforeEach, after } from 'node:test'
import { createRequire, Module } from 'node:module'
import { readFileSync } from 'node:fs'
import type { AnyQuestion, MCQuestion } from '../../../data/questions/types.ts'

// Stub before importing route handlers: never load a real bank, credentials, or auth provider.
const require = createRequire(import.meta.url)
let userId: string | null = null
let bankReads = 0
let failBank = false
const fixture: MCQuestion = { id: 'synthetic-mc', type: 'mc', subject: 'math', topic: 'synthetic', topicZh: 'synthetic', framework: 'synthetic', frameworkZh: 'synthetic', frameworkEmoji: '', difficulty: 'medium', year: 0, marks: 1, content: 'Synthetic stem', contentEn: 'Synthetic translation', options: ['synthetic-alpha', 'synthetic-beta'], optionsEn: ['alpha-en', 'beta-en'], correctIndex: 1, explanation: 'Synthetic feedback', explanationEn: 'Synthetic feedback translation' }
let bank: AnyQuestion[] = [fixture]
for (const [id, exports] of [
  [require.resolve('server-only'), {}],
  [require.resolve('../../auth/server.ts'), { getSyncUserId: async () => userId }],
  [require.resolve('../bankCache.ts'), {
    loadBank: async () => { bankReads++; if (failBank) throw new Error('synthetic-private-upstream-detail'); return bank },
    loadMcBank: async () => { bankReads++; if (failBank) throw new Error('synthetic-private-upstream-detail'); return bank.filter((q) => q.type === 'mc') },
    loadWrittenBank: async () => { bankReads++; if (failBank) throw new Error('synthetic-private-upstream-detail'); return bank.filter((q) => q.type !== 'mc') },
  }],
] as const) {
  const stub = new Module(id); stub.exports = exports; stub.loaded = true; require.cache[id] = stub
}
const oldFetch = globalThis.fetch
const oldSecret = process.env.PRACTICE_SESSION_HMAC_SECRET
const oldFlag = process.env.PRACTICE_SERVER_GRADE
const env = process.env as Record<string, string | undefined>
const oldNodeEnv = env.NODE_ENV
process.env.PRACTICE_SESSION_HMAC_SECRET = 'synthetic-route-secret-at-least-32-characters'
process.env.PRACTICE_SERVER_GRADE = '1'
env.NODE_ENV = 'test'
globalThis.fetch = (async () => { throw new Error('Network forbidden in synthetic route tests') }) as typeof fetch
const { GET: catalog } = await import('../../../app/api/practice/catalog/route.ts')
const { POST: check } = await import('../../../app/api/practice/check/route.ts')
const { POST: session } = await import('../../../app/api/practice/session/route.ts')
const { POST: grade } = await import('../../../app/api/practice/grade/route.ts')
const { POST: bundle } = await import('../../../app/api/questions/bundle/route.ts')
const { assertNoAnswerLeak, decodeSession } = await import('../serverSession.ts')

beforeEach(() => { bankReads = 0; failBank = false; userId = null; bank = [fixture] })
after(() => {
  globalThis.fetch = oldFetch
  for (const [key, value] of [['PRACTICE_SESSION_HMAC_SECRET', oldSecret], ['PRACTICE_SERVER_GRADE', oldFlag], ['NODE_ENV', oldNodeEnv]]) {
    if (value === undefined) delete env[key!]; else env[key!] = value
  }
})
const request = (path: string, body?: unknown, cookie?: string) => new Request(`https://example.invalid${path}`, {
  ...(body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }),
  headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
})
async function dispatched() {
  const response = await catalog(request('/api/practice/catalog?subject=math&size=25'))
  assert.equal(response.status, 200)
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  const body = await response.json()
  return { cookie, item: body.questions[0], body }
}

test('catalog exposes opaque option keys, never canonical indices, keys, or replay seed', async () => {
  const { item, body } = await dispatched()
  assert.deepEqual(assertNoAnswerLeak(body), [])
  assert.equal('optionIds' in item, false)
  assert.equal(item.optionKeys.length, item.options.length)
  assert.ok(item.optionKeys.every((k: unknown) => typeof k === 'string' && /^[\w-]{43}$/.test(k)))
  assert.equal(new Set(item.optionKeys).size, item.optionKeys.length)
  assert.equal('seed' in JSON.parse(Buffer.from(item.checkToken.split('.')[0], 'base64url').toString()), false)
})

test('refresh preserves display order but opaque handles remain bound to each grant', async () => {
  const { item, cookie } = await dispatched()
  const originalNow = Date.now
  try {
    Date.now = () => originalNow() + 1000
    const refreshed = await catalog(request('/api/practice/catalog?subject=math', undefined, cookie))
    const next = (await refreshed.json()).questions[0]
    assert.deepEqual(next.options, item.options)
    assert.notEqual(next.checkToken, item.checkToken)
    assert.notDeepEqual(next.optionKeys, item.optionKeys)
    const mixed = await check(request('/api/practice/check', {
      subjectId: 'math', questionId: item.id, checkToken: item.checkToken, choiceKey: next.optionKeys[0],
    }, cookie))
    assert.equal(mixed.status, 400)
  } finally { Date.now = originalNow }
})

test('checks require a dispatched question, matching identity, and opaque selection', async () => {
  const { item, cookie } = await dispatched()
  const body = { subjectId: 'math', questionId: item.id, checkToken: item.checkToken, choiceKey: item.optionKeys[0] }
  const allowed = await check(request('/api/practice/check', body, cookie))
  assert.equal(allowed.status, 200)
  assert.match(allowed.headers.get('cache-control')!, /no-store/)
  assert.equal((await allowed.json()).correct, item.options[0] === fixture.options[fixture.correctIndex])
  bankReads = 0
  const denied = await check(request('/api/practice/check', { ...body, checkToken: undefined }, cookie))
  assert.equal(denied.status, 403)
  assert.equal(bankReads, 0)
  assert.equal((await check(request('/api/practice/check', body))).status, 403)
  assert.equal((await check(request('/api/practice/check', { ...body, choiceKey: undefined, chosenText: item.options[0] }, cookie))).status, 400)
  const other = await dispatched()
  assert.equal((await check(request('/api/practice/check', body, other.cookie))).status, 403)
})

test('written keys require server dispatch and a real submission', async () => {
  bank = [{ ...fixture, id: 'synthetic-written', type: 'long', referenceAnswer: 'Synthetic model answer', referenceAnswerEn: 'Synthetic model translation', markingScheme: 'Synthetic rubric', markingSchemeEn: 'Synthetic rubric translation' }]
  const response = await catalog(request('/api/practice/catalog?subject=math&kind=written'))
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  const body = await response.json()
  assert.deepEqual(assertNoAnswerLeak(body), [])
  const item = body.questions[0]
  const payload = { subjectId: 'math', questionId: item.id, checkToken: item.checkToken, submittedText: 'Synthetic student writing' }
  assert.equal((await check(request('/api/practice/check', payload, cookie))).status, 200)
  assert.equal((await check(request('/api/practice/check', { ...payload, submittedText: '   ' }, cookie))).status, 400)
})

test('sessions keep shuffle seed encrypted and grade accepts only owner-bound opaque selections', async () => {
  userId = 'synthetic-owner'
  const response = await session(request('/api/practice/session', { subjectId: 'math', size: 1 }))
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.deepEqual(assertNoAnswerLeak(body), [])
  assert.equal(body.token.split('.').length, 3)
  assert.ok(decodeSession(body.token))
  assert.throws(() => JSON.parse(Buffer.from(body.token.split('.')[0], 'base64url').toString()))
  const answers = [{ id: body.items[0].id, choiceKey: body.items[0].optionKeys[0] }]
  const result = await grade(request('/api/practice/grade', { token: body.token, answers }))
  assert.equal(result.status, 200)
  const graded = await result.json()
  assert.equal('correctIndex' in graded.details[0], false)
  assert.equal('correctOptionKey' in graded.details[0], true)
  assert.equal((await grade(request('/api/practice/grade', { token: body.token, answers: [{ id: fixture.id, chosenIndex: 0 }] }))).status, 400)
  userId = 'synthetic-other'
  bankReads = 0
  assert.equal((await grade(request('/api/practice/grade', { token: body.token, answers }))).status, 403)
  assert.equal(bankReads, 0)
})

test('unknown subject dispatch rejected before bank reads; bundles never authorize checks', async () => {
  assert.equal((await catalog(request('/api/practice/catalog?subject=constructor'))).status, 400)
  assert.equal((await bundle(request('/api/questions/bundle', { subjectId: '__proto__', ids: [fixture.id] }))).status, 400)
  assert.equal(bankReads, 0)
  const denied = await bundle(request('/api/questions/bundle', { subjectId: 'math', ids: [fixture.id] }))
  assert.equal(denied.status, 403)
  assert.equal(bankReads, 0)
  const { item, cookie } = await dispatched()
  const response = await bundle(request('/api/questions/bundle', { subjectId: 'math', ids: [fixture.id], checkTokens: [item.checkToken] }, cookie))
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.deepEqual(assertNoAnswerLeak(body), [])
  assert.equal('checkToken' in body.questions[0], false)
  assert.equal('options' in body.questions[0], false)
})

test('bank failure is a sanitized non-static 503 with no-store', async () => {
  failBank = true
  const response = await catalog(request('/api/practice/catalog?subject=math'))
  assert.equal(response.status, 503)
  assert.match(response.headers.get('cache-control')!, /no-store/)
  assert.deepEqual(await response.json(), { error: 'practice_unavailable' })
})

test('browser presentation modules cannot runtime import server crypto graph', () => {
  for (const file of ['app/practice/PracticeGate.tsx', 'app/practice/PracticeSession.tsx']) {
    const src = readFileSync(file, 'utf8')
    assert.doesNotMatch(src, /import\s*\{[^}]+\}\s*from\s*['"][^'"]*publicQuestion/)
  }
  const browser = readFileSync('lib/practice/browserQuestion.ts', 'utf8')
  assert.doesNotMatch(browser, /node:crypto|import\s*\{[^}]+\}\s*from\s*['"][^'"]*publicQuestion/)
})
