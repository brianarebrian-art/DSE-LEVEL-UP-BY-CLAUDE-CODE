import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getSyncUserId } from '@/lib/auth/server'
import { assertNoAnswerLeak } from '@/lib/practice/serverSession'
import { loadBank } from '@/lib/practice/bankCache'
import { toStem } from '@/lib/practice/publicQuestion'
import { allowPracticeRequest, practiceBankReady, practicePrincipal, PRACTICE_NO_STORE, validPracticeId, validPracticeSubject, verifyQuestionGrant } from '@/lib/practice/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const MAX_BUNDLE_ITEMS = 25
const error = (code: string, status: number) => NextResponse.json({ error: code }, { status, headers: PRACTICE_NO_STORE })

/** Bookmark stems only. This endpoint never issues answer-check authorization. */
export async function POST(request: Request) {
  if (!practiceBankReady()) return error('practice_unavailable', 503)
  const principal = practicePrincipal(request, await getSyncUserId())
  if (!allowPracticeRequest(request, 'bundle', principal)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { ...PRACTICE_NO_STORE, 'retry-after': '600' } })
  }
  const read = await readJsonLimited<{ subjectId?: unknown; ids?: unknown; checkTokens?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return error('invalid_body', read.status)
  const subjectId = read.value?.subjectId
  const ids = read.value?.ids
  if (!validPracticeSubject(subjectId)) return error('invalid_subject', 400)
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_BUNDLE_ITEMS || !ids.every(validPracticeId)) return error('invalid_ids', 400)
  // Legacy local bookmarks do not prove ownership or server dispatch. Fail closed until
  // callers supply current per-item grants (their existing UI shows unavailable).
  const tokens = read.value?.checkTokens
  if (!principal || !Array.isArray(tokens) || tokens.length !== ids.length ||
      !ids.every((id, i) => verifyQuestionGrant(tokens[i], principal, subjectId, id))) return error('bookmarks_not_authorized', 403)
  const wanted = new Set(ids)
  try {
    const questions = (await loadBank(subjectId)).filter((q) => wanted.has(q.id)).slice(0, MAX_BUNDLE_ITEMS).map(toStem)
    const body = { subjectId, questions }
    if (assertNoAnswerLeak(body).length) return error('answer_leak_guard', 500)
    return NextResponse.json(body, { headers: PRACTICE_NO_STORE })
  } catch {
    return error('practice_unavailable', 503)
  }
}
