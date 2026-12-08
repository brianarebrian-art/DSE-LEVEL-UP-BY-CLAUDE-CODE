import assert from 'node:assert/strict'
import { test } from 'node:test'
import './serverOnlyFixture.mts'
const { allowPracticeRequest, issueQuestionGrant, verifyQuestionGrant, validPracticeSubject, practiceBankReady } = await import('../access.ts')
const { buildSession, decodeSession, encodeSession, gradeSession, assertNoAnswerLeak } = await import('../serverSession.ts')

process.env.PRACTICE_SESSION_HMAC_SECRET = 'synthetic-only-practice-test-secret-32-chars'
const q = { id: 'synthetic-q', type: 'mc', subject: 'math', topic: 'synthetic', topicZh: 'synthetic', framework: 'synthetic', frameworkZh: 'synthetic', frameworkEmoji: '', difficulty: 'medium', year: 0, marks: 1, content: 'Synthetic stem', options: ['one', 'two'], correctIndex: 1, explanation: 'Synthetic explanation' } as const

test('dispatch accepts known subjects only, never prototype keys', () => {
  assert.equal(validPracticeSubject('math'), true)
  for (const id of ['unknown-subject', 'constructor', '__proto__', {}, null]) assert.equal(validPracticeSubject(id), false)
})

test('issued grants are principal, question, subject, kind and expiry bound', () => {
  const now = 1_000_000
  const token = issueQuestionGrant('g:synthetic', 'math', q.id, 'mc', now)
  assert.equal(verifyQuestionGrant(token, 'g:synthetic', 'math', q.id, now)?.kind, 'mc')
  assert.equal(verifyQuestionGrant(token, 'u:other', 'math', q.id, now), null)
  assert.equal(verifyQuestionGrant(token, null, 'math', q.id, now), null)
  assert.equal(verifyQuestionGrant(token, 'g:synthetic', 'math', 'other', now), null)
  assert.equal(verifyQuestionGrant(token, 'g:synthetic', 'physics', q.id, now), null)
  assert.equal(verifyQuestionGrant(token, 'g:synthetic', 'math', q.id, now + 7_200_000), null)
  assert.equal(verifyQuestionGrant(`${token}.extra`, 'g:synthetic', 'math', q.id, now), null)
  assert.equal(verifyQuestionGrant(undefined, 'g:synthetic', 'math', q.id, now), null)
  assert.deepEqual(assertNoAnswerLeak({ token }), [])
})

test('production practice fails closed for disabled live bank', () => {
  const env = process.env as Record<string, string | undefined>
  const previous = env.NODE_ENV
  const source = process.env.QBANK_SOURCE
  try {
    env.NODE_ENV = 'production'
    process.env.QBANK_SOURCE = 'static'
    assert.equal(practiceBankReady(), false)
  } finally {
    if (previous === undefined) delete env.NODE_ENV; else env.NODE_ENV = previous
    if (source === undefined) delete process.env.QBANK_SOURCE; else process.env.QBANK_SOURCE = source
  }
})

test('practice throttling is enforced for synthetic principal independently of edge proxy', () => {
  const request = new Request('https://example.invalid/api/practice/catalog')
  for (let i = 0; i < 30; i++) assert.equal(allowPracticeRequest(request, 'catalog', 'u:synthetic-rate'), true)
  assert.equal(allowPracticeRequest(request, 'catalog', 'u:synthetic-rate'), false)
})

test('session metadata is strictly validated and owner is signed', () => {
  const built = buildSession('math', [{ ...q, options: [...q.options] }], 1, 'u:synthetic-owner')
  const p = decodeSession(built.token)!
  assert.equal(p.owner, 'u:synthetic-owner')
  assert.equal(decodeSession(`${built.token}.extra`), null)
  for (const patch of [{ exp: undefined }, { seed: undefined }, { subjectId: 'constructor' }, { itemIds: [1] }, { itemIds: [q.id, q.id] }]) {
    assert.equal(decodeSession(encodeSession({ ...p, ...patch } as typeof p)), null)
  }
  assert.throws(() => buildSession('math', [{ ...q, options: [...q.options] }], Number.NaN))
})

test('invalid submitted indices never authorize answer reveal', () => {
  const bank = [{ ...q, options: [...q.options] }]
  const { token } = buildSession('math', bank, 1)
  for (const chosenIndex of [NaN, Infinity, -1, 0.5, 2]) {
    const result = gradeSession(token, [{ id: q.id, chosenIndex }], bank)
    if (result.ok) {
      assert.deepEqual(result.answeredIds, [])
      assert.equal('correctIndex' in result.details[0], false)
    }
  }
})

test('pre-grade leak guard catches rubrics and translated answer keys', () => {
  for (const key of ['markingScheme', 'markingSchemeEn', 'rubric', 'answerIndex', 'referenceAnswerEn', 'correctText']) {
    assert.ok(assertNoAnswerLeak({ nested: { [key]: 'synthetic-secret' } }).length > 0)
  }
})
