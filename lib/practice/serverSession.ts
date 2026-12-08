/**
 * Server-side practice session helpers (charter 2B C1 — DRAFT / flag-gated).
 *
 * Security rules:
 * - Client token is authenticated-encrypted metadata. No readable seeds or indices.
 * - Answers are re-derived on grade from bank + seed (deterministic RNG replay).
 * - PRACTICE_SESSION_HMAC_SECRET is required when PRACTICE_SERVER_GRADE=1.
 */
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import type { MCQuestion } from '@/data/questions/types'
import { opaqueOptionKey, validPracticeId, validPracticeSubject } from './access'

export const PRACTICE_SERVER_GRADE_FLAG = 'PRACTICE_SERVER_GRADE'

export function serverGradeEnabled(): boolean {
  return process.env.PRACTICE_SERVER_GRADE === '1'
}

/** True when grading flag is on AND a dedicated HMAC secret is configured. */
export function serverGradeReady(): boolean {
  if (!serverGradeEnabled()) return false
  const s = process.env.PRACTICE_SESSION_HMAC_SECRET
  return typeof s === 'string' && s.length >= 32
}

const PILOT_SUBJECTS = new Set([
  'math',
  'physics',
  'chemistry',
  'biology',
  'bafs',
  'economics',
])

export function isPilotSubject(subjectId: string): boolean {
  return PILOT_SUBJECTS.has(subjectId)
}

export type PublicSessionItem = {
  id: string
  content: string
  contentEn?: string
  options: string[]
  optionsEn?: string[]
  optionKeys: string[]
  marks: number
  topic: string
  topicZh: string
  difficulty: string
}

/** Internal payload — encrypted on the public wire; never includes answer keys. */
export type SessionPayload = {
  v: 2
  sessionId: string
  subjectId: string
  seed: string
  exp: number
  itemIds: string[]
  owner?: string
}

function secret(): string {
  const s = process.env.PRACTICE_SESSION_HMAC_SECRET
  if (typeof s === 'string' && s.length >= 32) return s
  throw new Error('PRACTICE_SESSION_HMAC_SECRET_required')
}

/** Authenticated encryption keeps RNG seed and bank-order metadata off the public wire. */
function encryptionKey(): Buffer {
  return createHash('sha256').update(`practice-session:v3:${secret()}`).digest()
}

export function encodeSession(payload: SessionPayload): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv)
  cipher.setAAD(Buffer.from('practice-session:v3'))
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()])
  return `${iv.toString('base64url')}.${ciphertext.toString('base64url')}.${cipher.getAuthTag().toString('base64url')}`
}

export function decodeSession(token: string): SessionPayload | null {
  if (typeof token !== 'string' || token.length > 12000 || !/^[\w-]{16}\.[\w-]+\.[\w-]{22}$/.test(token)) return null
  try {
    const [iv, body, tag] = token.split('.')
    const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'base64url'))
    decipher.setAAD(Buffer.from('practice-session:v3'))
    decipher.setAuthTag(Buffer.from(tag, 'base64url'))
    const json = Buffer.concat([decipher.update(Buffer.from(body, 'base64url')), decipher.final()]).toString('utf8')
    const parsed = JSON.parse(json) as SessionPayload
    if (!parsed || parsed.v !== 2 || typeof parsed.sessionId !== 'string' || !/^[a-f0-9]{24}$/.test(parsed.sessionId) || !Array.isArray(parsed.itemIds)) return null
    if (!validPracticeSubject(parsed.subjectId) || typeof parsed.seed !== 'string' || !/^[a-f0-9]{32}$/.test(parsed.seed)) return null
    if (parsed.itemIds.length === 0 || parsed.itemIds.length > 40) return null
    if (!parsed.itemIds.every(validPracticeId) || new Set(parsed.itemIds).size !== parsed.itemIds.length) return null
    if (parsed.owner !== undefined && (typeof parsed.owner !== 'string' || !parsed.owner.startsWith('u:') || parsed.owner.length > 160)) return null
    if (!Number.isFinite(parsed.exp) || Date.now() >= parsed.exp || parsed.exp > Date.now() + 2 * 60 * 60_000) return null
    return parsed
  } catch {
    return null
  }
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashSeed(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function shuffleOptions(
  q: MCQuestion,
  rng: () => number,
): { options: string[]; optionsEn?: string[]; correctShuffledIndex: number } {
  const idx = [...q.options.keys()]
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  const options = idx.map((i) => q.options[i])
  const optionsEn = q.optionsEn ? idx.map((i) => q.optionsEn![i]) : undefined
  const correctShuffledIndex = idx.indexOf(q.correctIndex)
  return { options, optionsEn, correctShuffledIndex }
}

/** Replay pool pick + option shuffles from seed. Returns null if bank drift. */
export function replaySessionItems(
  seed: string,
  itemIds: string[],
  bank: MCQuestion[],
): Array<{ q: MCQuestion; correctShuffledIndex: number; public: PublicSessionItem }> | null {
  const rng = mulberry32(hashSeed(seed))
  const pool = [...bank]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const picked = pool.slice(0, itemIds.length)
  if (picked.length !== itemIds.length) return null
  for (let i = 0; i < itemIds.length; i++) {
    if (picked[i].id !== itemIds[i]) return null
  }
  return picked.map((q) => {
    const sh = shuffleOptions(q, rng)
    return {
      q,
      correctShuffledIndex: sh.correctShuffledIndex,
      public: {
        id: q.id,
        content: q.content,
        contentEn: q.contentEn,
        options: sh.options,
        optionsEn: sh.optionsEn,
        optionKeys: sh.options.map((_, index) => opaqueOptionKey(seed, q.id, index)),
        marks: q.marks,
        topic: q.topic,
        topicZh: q.topicZh,
        difficulty: q.difficulty,
      },
    }
  })
}

export function buildSession(
  subjectId: string,
  questions: MCQuestion[],
  size: number,
  owner?: string,
): { token: string; publicItems: PublicSessionItem[]; sessionId: string } {
  if (!validPracticeSubject(subjectId) || !Number.isInteger(size) || size < 1 || size > 40 || questions.length === 0) throw new Error('invalid_session')
  const seed = randomBytes(16).toString('hex')
  const n = Math.min(size, questions.length)
  // Provisional ids after same shuffle algorithm — use empty ids then fill via replay
  const rng = mulberry32(hashSeed(seed))
  const pool = [...questions]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const itemIds = pool.slice(0, n).map((q) => q.id)
  const replayed = replaySessionItems(seed, itemIds, questions)
  if (!replayed) throw new Error('session_replay_failed')

  const sessionId = randomBytes(12).toString('hex')
  const payload: SessionPayload = {
    v: 2,
    sessionId,
    subjectId,
    seed,
    exp: Date.now() + 2 * 60 * 60 * 1000,
    itemIds,
    ...(owner ? { owner } : {}),
  }
  return {
    token: encodeSession(payload),
    publicItems: replayed.map((r) => r.public),
    sessionId,
  }
}

export type GradeDetail = {
  id: string
  correct: boolean
  /** Only present when the client submitted an answer for this id. */
  correctIndex?: number
  answered: boolean
}

export function gradeSession(
  token: string,
  answers: Array<{ id: string; chosenIndex: number }>,
  bank: MCQuestion[],
): {
  ok: true
  score: number
  total: number
  details: GradeDetail[]
  answeredIds: string[]
} | { ok: false; error: string } {
  if (!Array.isArray(answers) || answers.length === 0) {
    return { ok: false, error: 'empty_answers' }
  }
  const session = decodeSession(token)
  if (!session) return { ok: false, error: 'invalid_or_expired_session' }
  if (session.subjectId && bank.length === 0) {
    return { ok: false, error: 'empty_bank' }
  }
  const replayed = replaySessionItems(session.seed, session.itemIds, bank)
  if (!replayed) return { ok: false, error: 'session_bank_mismatch' }

  // One answer per id (first wins); ignore unknowns / duplicates after first
  const chosen = new Map<string, number>()
  for (const a of answers) {
    const item = replayed.find((row) => row.q.id === a.id)
    if (item && Number.isInteger(a.chosenIndex) && a.chosenIndex >= 0 && a.chosenIndex < item.public.options.length && !chosen.has(a.id)) chosen.set(a.id, a.chosenIndex)
  }

  let score = 0
  const details: GradeDetail[] = []
  const answeredIds: string[] = []
  for (const row of replayed) {
    const pick = chosen.get(row.q.id)
    const answered = typeof pick === 'number'
    const correct = answered && pick === row.correctShuffledIndex
    if (correct) score++
    if (answered) {
      answeredIds.push(row.q.id)
      details.push({
        id: row.q.id,
        correct,
        correctIndex: row.correctShuffledIndex,
        answered: true,
      })
    } else {
      // Unanswered: count as wrong for score/total, but do NOT leak the key.
      details.push({ id: row.q.id, correct: false, answered: false })
    }
  }
  return { ok: true, score, total: replayed.length, details, answeredIds }
}

/** Keys that must never appear in pre-grade API JSON (including inside token payload). */
export function assertNoAnswerLeak(payload: unknown): string[] {
  const bad: string[] = []
  const walk = (v: unknown, path: string) => {
    if (typeof v === 'string' && path.endsWith('.token')) {
      // Token is base64url.payload — decode body only (ignore sig) and scan
      const body = v.split('.')[0]
      if (body) {
        try {
          const json = Buffer.from(body, 'base64url').toString('utf8')
          if (/correctShuffledIndex|correctIndex|correctText|answerIndex|explanation|referenceAnswer|markingScheme|rubric|answer_key/i.test(json)) {
            bad.push(`${path}[decoded]`)
          }
        } catch {
          /* ignore decode errors */
        }
      }
    }
    if (v && typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if (
          /correctIndex|correctShuffledIndex|correctZh|correctText|answerIndex|explanation|referenceAnswer|markingScheme|rubric|answer_key/i.test(
            k,
          )
        ) {
          bad.push(`${path}.${k}`)
        }
        walk(val, `${path}.${k}`)
      }
    }
  }
  walk(payload, '$')
  return bad
}
