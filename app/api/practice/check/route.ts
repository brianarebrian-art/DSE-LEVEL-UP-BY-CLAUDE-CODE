import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getSyncUserId } from '@/lib/auth/server'
import { loadBank } from '@/lib/practice/bankCache'
import { checkMc, writtenKey } from '@/lib/practice/publicQuestion'
import { isMCQuestion, isWrittenQuestion } from '@/data/questions/types'
import { allowPracticeRequest, opaqueOptionKey, practiceBankReady, practicePrincipal, practiceSigningReady, PRACTICE_NO_STORE, validPracticeId, validPracticeSubject, verifyQuestionGrant } from '@/lib/practice/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const error = (code: string, status: number) => NextResponse.json({ error: code }, { status, headers: PRACTICE_NO_STORE })

/** Guests may check only questions actually dispatched to their server-issued guest identity. */
export async function POST(request: Request) {
  if (!practiceBankReady() || !practiceSigningReady()) return error('practice_unavailable', 503)
  const principal = practicePrincipal(request, await getSyncUserId())
  if (!allowPracticeRequest(request, 'check', principal)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { ...PRACTICE_NO_STORE, 'retry-after': '60' } })
  }
  if (!principal) return error('question_not_authorized', 403)
  const read = await readJsonLimited<{
    subjectId?: unknown; questionId?: unknown; checkToken?: unknown
    choiceKey?: unknown; submittedText?: unknown; durationMs?: unknown
  }>(request, BODY_LIMIT.small)
  if (!read.ok) return error('invalid_body', read.status)
  const { subjectId, questionId } = read.value ?? {}
  if (!validPracticeSubject(subjectId)) return error('invalid_subject', 400)
  if (!validPracticeId(questionId)) return error('invalid_question', 400)
  const grant = verifyQuestionGrant(read.value?.checkToken, principal, subjectId, questionId)
  if (!grant) return error('question_not_authorized', 403)
  const choiceKey = read.value?.choiceKey
  const submittedText = read.value?.submittedText
  if (grant.kind === 'mc' && (typeof choiceKey !== 'string' || !/^[\w-]{43}$/.test(choiceKey))) return error('invalid_choice', 400)
  if (grant.kind === 'written' && (typeof submittedText !== 'string' || !submittedText.trim() || submittedText.length > 20000)) return error('invalid_submission', 400)
  try {
    const question = (await loadBank(subjectId)).find((q) => q.id === questionId)
    if (!question) return error('not_found', 404)
    if (grant.kind === 'mc' && isMCQuestion(question)) {
      const rawDur = read.value?.durationMs
      const durationMs = typeof rawDur === 'number' && Number.isFinite(rawDur) && rawDur >= 0 && rawDur <= 3_600_000 ? rawDur : undefined
      const index = question.options.findIndex((_, i) => opaqueOptionKey(read.value!.checkToken as string, question.id, i) === choiceKey)
      if (index < 0) return error('unknown_option', 400)
      const graded = checkMc(question, question.options[index], { durationMs })
      if (!graded) return error('unknown_option', 400)
      return NextResponse.json(graded, { headers: PRACTICE_NO_STORE })
    }
    if (grant.kind === 'written' && isWrittenQuestion(question)) {
      return NextResponse.json(writtenKey(question), { headers: PRACTICE_NO_STORE })
    }
    return error('question_not_authorized', 403)
  } catch {
    return error('practice_unavailable', 503)
  }
}
