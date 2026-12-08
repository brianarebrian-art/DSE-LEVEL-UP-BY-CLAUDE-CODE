import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getSyncUserId } from '@/lib/auth/server'
import { decodeSession, gradeSession, replaySessionItems, serverGradeEnabled, serverGradeReady } from '@/lib/practice/serverSession'
import { loadBank } from '@/lib/practice/bankCache'
import { PREDICTION_DISCLOSURE_ZH } from '@/lib/loop-engineering/disclosure'
import type { MCQuestion } from '@/data/questions/types'
import { allowPracticeRequest, practiceBankReady, PRACTICE_NO_STORE, validPracticeId, validPracticeSubject } from '@/lib/practice/access'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const error = (code: string, status: number) => NextResponse.json({ error: code }, { status, headers: PRACTICE_NO_STORE })

/** Only the authenticated session owner may grade; invalid inputs never authorize reveal. */
export async function POST(request: Request) {
  if (!serverGradeEnabled() || !serverGradeReady() || !practiceBankReady()) return error('practice_unavailable', 503)
  const userId = await getSyncUserId()
  if (!allowPracticeRequest(request, 'grade', userId ? `u:${userId}` : null)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429, headers: { ...PRACTICE_NO_STORE, 'retry-after': '60' } })
  }
  if (!userId) return error('unauthenticated', 401)
  const read = await readJsonLimited<{ token?: unknown; answers?: unknown; subjectId?: unknown; includeExplanations?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return error('invalid_body', read.status)
  const token = read.value?.token
  if (typeof token !== 'string' || token.length < 20 || token.length > 12000) return error('invalid_token', 400)
  const session = decodeSession(token)
  if (!session) return error('invalid_or_expired_session', 400)
  if (session.owner !== `u:${userId}`) return error('session_not_authorized', 403)
  const subjectId = session.subjectId
  if (!validPracticeSubject(subjectId)) return error('invalid_subject', 400)
  if (read.value?.subjectId !== undefined && read.value.subjectId !== subjectId) return error('subject_mismatch', 400)
  const answers = read.value?.answers
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > session.itemIds.length) return error('invalid_answers', 400)
  const submitted: Array<{ id: string; choiceKey: string }> = []
  for (const a of answers) {
    if (!a || typeof a !== 'object') return error('invalid_answers', 400)
    const row = a as Record<string, unknown>
    if (!validPracticeId(row.id) || !session.itemIds.includes(row.id) || typeof row.choiceKey !== 'string' || !/^[\w-]{43}$/.test(row.choiceKey)) return error('invalid_answers', 400)
    submitted.push({ id: row.id, choiceKey: row.choiceKey })
  }
  try {
    const mc = (await loadBank(subjectId)).filter((q): q is MCQuestion => q.type === 'mc')
    const replayed = replaySessionItems(session.seed, session.itemIds, mc)
    if (!replayed) return error('session_bank_mismatch', 400)
    const normalized: Array<{ id: string; chosenIndex: number }> = []
    for (const row of submitted) {
      const item = replayed.find((item) => item.q.id === row.id)
      const chosenIndex = item?.public.optionKeys.indexOf(row.choiceKey) ?? -1
      if (chosenIndex < 0) return error('invalid_answers', 400)
      normalized.push({ id: row.id, chosenIndex })
    }
    const graded = gradeSession(token, normalized, mc)
    if (!graded.ok) return error(graded.error, 400)
    if (graded.answeredIds.length === 0) return error('invalid_answers', 400)
    let explanations: Record<string, { zh: string; en?: string }> | undefined
    if (read.value?.includeExplanations === true) {
      explanations = Object.create(null) as Record<string, { zh: string; en?: string }>
      for (const id of graded.answeredIds) {
        const q = mc.find((q) => q.id === id)
        if (q) explanations[id] = { zh: q.explanation, en: q.explanationEn }
      }
    }
    const details = graded.details.map(({ correctIndex, ...detail }) => ({ ...detail,
      ...(correctIndex !== undefined ? { correctOptionKey: replayed.find((item) => item.q.id === detail.id)!.public.optionKeys[correctIndex] } : {}),
    }))
    return NextResponse.json({ score: graded.score, total: graded.total, details, explanations, predictionDisclaimer: PREDICTION_DISCLOSURE_ZH, calibration: { written: false, reason: 'charter_2B_C3_unsigned' } }, { headers: PRACTICE_NO_STORE })
  } catch {
    return error('practice_unavailable', 503)
  }
}
