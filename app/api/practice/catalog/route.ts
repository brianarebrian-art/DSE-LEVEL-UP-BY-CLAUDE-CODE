import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { assertNoAnswerLeak } from '@/lib/practice/serverSession'
import { loadMcBank, loadWrittenBank } from '@/lib/practice/bankCache'
import { toPublicMcSeeded, toPublicWritten } from '@/lib/practice/publicQuestion'
import { DEFAULT_CATALOG_SLICE, MAX_CATALOG_SLICE, seededOptionOrder, selectAntiCheatSlice, STUDENT_SEED_COOKIE } from '@/lib/practice/antiCheat'
import { getSyncUserId } from '@/lib/auth/server'
import { allowPracticeRequest, guestSeed, issueQuestionGrant, opaqueOptionKey, privateOptionSeed, practiceBankReady, practiceSigningReady, PRACTICE_NO_STORE, validPracticeSubject } from '@/lib/practice/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const TOPIC_ID = /^[a-zA-Z0-9_-]{1,80}$/
const error = (code: string, status: number) => NextResponse.json({ error: code }, { status, headers: PRACTICE_NO_STORE })

/** Bounded student catalog. Every returned item authorizes checks for this principal only. */
export async function GET(request: Request) {
  if (!practiceBankReady() || !practiceSigningReady()) return error('practice_unavailable', 503)
  const userId = await getSyncUserId()
  const existingSeed = guestSeed(request)
  const newGuestSeed = !userId && !existingSeed ? randomBytes(16).toString('hex') : null
  const studentSeed = userId ? `u:${userId}` : `g:${existingSeed ?? newGuestSeed}`
  if (!allowPracticeRequest(request, 'catalog', studentSeed)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { ...PRACTICE_NO_STORE, 'retry-after': '600' } })
  }
  const url = new URL(request.url)
  const subjectId = url.searchParams.get('subject') ?? ''
  const kind = url.searchParams.get('kind') ?? 'mc'
  if (!validPracticeSubject(subjectId)) return error('invalid_subject', 400)
  if (kind !== 'mc' && kind !== 'written') return error('invalid_kind', 400)
  const topicFilter = url.searchParams.get('topic')
  if (topicFilter !== null && !TOPIC_ID.test(topicFilter)) return error('invalid_topic', 400)
  const size = url.searchParams.get('size')
  if (size !== null && !/^\d{1,3}$/.test(size)) return error('invalid_size', 400)
  const limit = size === null ? DEFAULT_CATALOG_SLICE : Math.max(1, Math.min(MAX_CATALOG_SLICE, Number(size)))
  const exclude = url.searchParams.get('exclude')
  if (exclude && exclude.length > 24200) return error('invalid_exclude', 400)
  const excludeIds = new Set((exclude ?? '').split(',').slice(0, 200).map((id) => id.trim()).filter((id) => id.length > 0 && id.length <= 120))
  const poolSeed = `${studentSeed}:${subjectId}:${kind}:${topicFilter ?? '*'}:${Math.floor(Date.now() / 60_000)}`
  try {
    const opts = { seed: poolSeed, limit, topicFilter, excludeIds }
    const questions = kind === 'written'
      ? selectAntiCheatSlice(await loadWrittenBank(subjectId), opts).map((q) => ({ ...toPublicWritten(q), checkToken: issueQuestionGrant(studentSeed, subjectId, q.id, 'written') }))
      : selectAntiCheatSlice(await loadMcBank(subjectId), opts).map((q) => {
        const checkToken = issueQuestionGrant(studentSeed, subjectId, q.id, 'mc')
        const seed = privateOptionSeed(`${studentSeed}:${subjectId}:${q.id}`)
        const order = seededOptionOrder(seed, q.id, q.options.length)
        return { ...toPublicMcSeeded(q, seed), checkToken, optionKeys: order.map((index) => opaqueOptionKey(checkToken, q.id, index)) }
      })
    if (questions.length === 0) return error('empty_bank', 404)
    const body = { subjectId, kind, questions }
    if (assertNoAnswerLeak(body).length) return error('answer_leak_guard', 500)
    const response = NextResponse.json(body, { headers: PRACTICE_NO_STORE })
    if (newGuestSeed) response.cookies.set(STUDENT_SEED_COOKIE, newGuestSeed, {
      httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30,
    })
    return response
  } catch {
    return error('practice_unavailable', 503)
  }
}
