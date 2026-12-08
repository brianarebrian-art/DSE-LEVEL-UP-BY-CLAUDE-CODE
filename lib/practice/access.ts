import 'server-only'
import { getPracticeBankCredentials } from '../supabase/practiceCredentials'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { subjects } from '@/data/subjects'
import { createLimiter } from '@/lib/rateLimit'
import { STUDENT_SEED_COOKIE } from './antiCheat'

const subjectIds = new Set(subjects.map((s) => s.id))
export const MAX_PRACTICE_ITEMS = 25
export const PRACTICE_NO_STORE = { 'cache-control': 'private, no-store' }
const limiter = createLimiter({ maxKeys: 2000 })

export function validPracticeSubject(value: unknown): value is string {
  return typeof value === 'string' && subjectIds.has(value)
}

export function validPracticeId(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 1 && value.length <= 120 && !/[\s<>"'\\]/.test(value)
}

export function guestSeed(request: Request): string | null {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [name, value] = part.trim().split('=')
    if (name === STUDENT_SEED_COOKIE && /^[a-f0-9]{32}$/.test(value ?? '')) return value
  }
  return null
}

export function practicePrincipal(request: Request, userId: string | null): string | null {
  if (userId) return `u:${userId}`
  const seed = guestSeed(request)
  return seed ? `g:${seed}` : null
}

/** Best-effort per-instance throttling; forwarded IPs require an overwriting trusted edge. */
export function allowPracticeRequest(request: Request, operation: string, principal: string | null): boolean {
  const ip = (request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown').slice(0, 128)
  const catalog = operation === 'catalog' || operation === 'session' || operation === 'bundle'
  const windowMs = catalog ? 600_000 : 60_000
  const ipAllowed = limiter.allow(`${operation}:ip:${ip}`, windowMs, catalog ? 120 : 240)
  const studentAllowed = !principal || limiter.allow(`${operation}:${principal}`, windowMs, catalog ? 30 : 60)
  return ipAllowed && studentAllowed
}

export function practiceSigningReady(): boolean {
  return (process.env.PRACTICE_SESSION_HMAC_SECRET?.length ?? 0) >= 32
}

/** Never silently switch production practice to the static bank on missing configuration. */
export function practiceBankReady(): boolean {
  if (process.env.NODE_ENV !== 'production') return true
  return process.env.QBANK_SOURCE !== 'static' && getPracticeBankCredentials() !== null
}

type QuestionGrant = {
  v: 1
  purpose: 'practice-check'
  principal: string
  subjectId: string
  questionId: string
  kind: 'mc' | 'written'
  exp: number
}

function signature(body: string): string {
  if (!practiceSigningReady()) throw new Error('practice_signing_unavailable')
  return createHmac('sha256', process.env.PRACTICE_SESSION_HMAC_SECRET!).update(`practice-check:${body}`).digest('base64url')
}

/** Neither the shuffle seed nor the canonical option index can be recovered from public handles. */
export function privateOptionSeed(context: string): string {
  return signature(`shuffle:${context}`)
}

export function opaqueOptionKey(context: string, questionId: string, index: number): string {
  return signature(`option:${context}:${questionId}:${index}`)
}

export function issueQuestionGrant(principal: string, subjectId: string, questionId: string, kind: 'mc' | 'written', now = Date.now()): string {
  if (!validPracticeSubject(subjectId) || !validPracticeId(questionId) || !principal) throw new Error('invalid_grant')
  const payload: QuestionGrant = { v: 1, purpose: 'practice-check', principal, subjectId, questionId, kind, exp: now + 2 * 60 * 60_000 }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${signature(body)}`
}

export function verifyQuestionGrant(token: unknown, principal: string | null, subjectId: string, questionId: string, now = Date.now()): QuestionGrant | null {
  if (!principal || typeof token !== 'string' || token.length > 2048 || !/^[\w-]+\.[\w-]{43}$/.test(token)) return null
  try {
    const [body, sig] = token.split('.')
    const expected = signature(body)
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as QuestionGrant
    return p.v === 1 && p.purpose === 'practice-check' && p.principal === principal &&
      p.subjectId === subjectId && p.questionId === questionId && (p.kind === 'mc' || p.kind === 'written') &&
      Number.isFinite(p.exp) && p.exp > now && p.exp <= now + 2 * 60 * 60_000 ? p : null
  } catch {
    return null
  }
}
