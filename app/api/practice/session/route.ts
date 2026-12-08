import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getSyncUserId } from '@/lib/auth/server'
import { loadBank } from '@/lib/practice/bankCache'
import type { MCQuestion } from '@/data/questions/types'
import { SESSION_SIZE } from '@/lib/entitlements'
import { assertNoAnswerLeak, buildSession, isPilotSubject, serverGradeEnabled, serverGradeReady } from '@/lib/practice/serverSession'
import { allowPracticeRequest, MAX_PRACTICE_ITEMS, practiceBankReady, PRACTICE_NO_STORE, validPracticeSubject } from '@/lib/practice/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const error = (code: string, status: number) => NextResponse.json({ error: code }, { status, headers: PRACTICE_NO_STORE })

export async function POST(request: Request) {
  if (!serverGradeEnabled() || !serverGradeReady() || !practiceBankReady()) return error('practice_unavailable', 503)
  const userId = await getSyncUserId()
  if (!allowPracticeRequest(request, 'session', userId ? `u:${userId}` : null)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { ...PRACTICE_NO_STORE, 'retry-after': '600' } })
  }
  if (!userId) return error('unauthenticated', 401)
  const read = await readJsonLimited<{ subjectId?: unknown; size?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return error('invalid_body', read.status)
  const subjectId = read.value?.subjectId
  if (!validPracticeSubject(subjectId)) return error('invalid_subject', 400)
  if (!isPilotSubject(subjectId)) return error('subject_not_in_pilot', 400)
  const requested = read.value?.size
  if (requested !== undefined && (typeof requested !== 'number' || !Number.isInteger(requested) || requested < 1 || requested > MAX_PRACTICE_ITEMS)) return error('invalid_size', 400)
  const size = typeof requested === 'number' ? requested : Math.min(SESSION_SIZE, MAX_PRACTICE_ITEMS)
  try {
    const mc = (await loadBank(subjectId)).filter((q): q is MCQuestion => q.type === 'mc')
    if (mc.length === 0) return error('empty_bank', 404)
    const built = buildSession(subjectId, mc, size, `u:${userId}`)
    const body = { sessionId: built.sessionId, subjectId, token: built.token, items: built.publicItems, disclaimer: 'DSE Level Up 非官方練習卷。答案鍵不在本回應內。題目未經註冊教師審定。' }
    if (assertNoAnswerLeak(body).length) return error('answer_leak_guard', 500)
    return NextResponse.json(body, { headers: PRACTICE_NO_STORE })
  } catch {
    return error('practice_unavailable', 503)
  }
}
