/**
 * Server-side practice session helpers (charter 2B C1 — DRAFT / flag-gated).
 *
 * Security rules:
 * - Client token is HMAC-signed metadata ONLY (ids + seed). No correct indices.
 * - Answers are re-derived on grade from bank + seed (deterministic RNG replay).
 * - PRACTICE_SESSION_HMAC_SECRET is required when PRACTICE_SERVER_GRADE=1.
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { MCQuestion } from '@/data/questions/types'
import { FRONTEND_TO_DB } from './subjectMap'
import { isSafeFrameworkLabel } from './safeLabel'
import { optionsHaveFixedLabels } from '@/lib/optionNotes'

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

// Session（MC）可用科目：由 subjectMap 衍生——有 DB slug 嘅科全部入
// （音樂 2026-12-12 已上線）。純書寫科入咗都只會空池 404，唔會出錯題。
const PILOT_SUBJECTS = new Set(
  Object.entries(FRONTEND_TO_DB)
    .filter(([, mapping]) => mapping !== null)
    .map(([frontendId]) => frontendId),
)

export function isPilotSubject(subjectId: string): boolean {
  return PILOT_SUBJECTS.has(subjectId)
}

export type PublicSessionItem = {
  id: string
  content: string
  contentEn?: string
  options: string[]
  optionsEn?: string[]
  marks: number
  topic: string
  topicZh: string
  difficulty: string
}

/** v2 token payload — never includes answer keys or shuffled option text. */
export type SessionPayload = {
  // v3（2026-12-18 egress 減量）：選項洗牌逐題由 seed+id 決定，
  // 判分按 id 攞題就夠，唔使 replay 成科池洗牌。v2 token 保留判分
  // 兼容（2 小時過期），新 session 一律出 v3。
  v: 2 | 3
  sessionId: string
  subjectId: string
  seed: string
  exp: number
  itemIds: string[]
}

function secret(): string {
  const s = process.env.PRACTICE_SESSION_HMAC_SECRET
  if (typeof s === 'string' && s.length >= 32) return s
  throw new Error('PRACTICE_SESSION_HMAC_SECRET_required')
}

function sign(body: string): string {
  return createHmac('sha256', secret()).update(body).digest('base64url')
}

export function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${body}.${sign(body)}`
}

export type CheckTokenPayload = { v: 3; purpose: 'check'; subjectId: string; itemIds: string[]; exp: number }

export function encodeCheckToken(subjectId: string, itemIds: string[]): string {
  const payload: CheckTokenPayload = { v: 3, purpose: 'check', subjectId, itemIds, exp: Date.now() + 7 * 24 * 3600_000 }
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${body}.${sign(body)}`
}

export function verifyCheckToken(token: unknown, subjectId: string, questionId: string): boolean {
  if (typeof token !== 'string' || token.length > 8192) return false
  const [body, sig] = token.split('.')
  if (!body || !sig) return false
  let expect: string
  try { expect = sign(body) } catch { return false }
  const a = Buffer.from(sig); const b = Buffer.from(expect)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as CheckTokenPayload
    if (p.v !== 3 || p.purpose !== 'check' || p.subjectId !== subjectId) return false
    if (!Array.isArray(p.itemIds) || p.itemIds.length === 0 || p.itemIds.length > 40) return false
    if (typeof p.exp !== 'number' || Date.now() > p.exp) return false
    const bare = questionId.replace(/_en$/, '')
    return p.itemIds.some((id) => id === questionId || id.replace(/_en$/, '') === bare)
  } catch { return false }
}

export function decodeSession(token: string): SessionPayload | null {
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  let expect: string
  try {
    expect = sign(body)
  } catch {
    return null
  }
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expect)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as SessionPayload
    if ((parsed.v !== 2 && parsed.v !== 3) || !parsed.sessionId || !Array.isArray(parsed.itemIds)) return null
    if (parsed.itemIds.length === 0 || parsed.itemIds.length > 40) return null
    if (Date.now() > parsed.exp) return null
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
): { options: string[]; optionsEn?: string[]; correctShuffledIndex: number; order: number[] } {
  const idx = [...q.options.keys()]
  // Fixed-label options keep stored order; still draw the same rng values so
  // replay of later questions in the session does not shift.
  const fixed = optionsHaveFixedLabels(q.options, q.optionsEn)
  for (let i = idx.length - 1; i > 0; i--) {
    if (fixed) { rng(); continue }
    const j = Math.floor(rng() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  const options = idx.map((i) => q.options[i])
  const optionsEn = q.optionsEn ? idx.map((i) => q.optionsEn![i]) : undefined
  const correctShuffledIndex = idx.indexOf(q.correctIndex)
  // order（顯示位置 → 原 index）只俾 server 判分後重寫解析字母，唔入 public payload。
  return { options, optionsEn, correctShuffledIndex, order: idx }
}

/** Replay pool pick + option shuffles from seed. Returns null if bank drift. */
export function replaySessionItems(
  seed: string,
  itemIds: string[],
  bank: MCQuestion[],
): Array<{ q: MCQuestion; correctShuffledIndex: number; order: number[]; public: PublicSessionItem }> | null {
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
      order: sh.order,
      public: {
        id: q.id,
        content: q.content,
        contentEn: q.contentEn,
        options: sh.options,
        optionsEn: sh.optionsEn,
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
): { token: string; publicItems: PublicSessionItem[]; sessionId: string } {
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
  }
  return {
    token: encodeSession(payload),
    publicItems: replayed.map((r) => r.public),
    sessionId,
  }
}

/** v3 逐題選項洗牌：rng 只由 seed+題 id 決定，判分唔使知成池次序。 */
function shuffleOptionsV3(q: MCQuestion, seed: string) {
  return shuffleOptions(q, mulberry32(hashSeed(`${seed}:${q.id}`)))
}

/**
 * v3 session：題目已經由 DB 分層抽好（≤40），呢度只洗選項次序同簽 token。
 * itemIds 次序即出題次序。
 */
export function buildSessionV3(
  subjectId: string,
  questions: MCQuestion[],
  size: number,
): { token: string; publicItems: PublicSessionItem[]; sessionId: string } {
  const seed = randomBytes(16).toString('hex')
  const picked = questions.slice(0, Math.min(size, questions.length))
  const publicItems = picked.map((q) => {
    const sh = shuffleOptionsV3(q, seed)
    return {
      id: q.id,
      content: q.content,
      contentEn: q.contentEn,
      options: sh.options,
      optionsEn: sh.optionsEn,
      marks: q.marks,
      topic: q.topic,
      topicZh: q.topicZh,
      difficulty: q.difficulty,
    }
  })
  const sessionId = randomBytes(12).toString('hex')
  const payload: SessionPayload = {
    v: 3,
    sessionId,
    subjectId,
    seed,
    exp: Date.now() + 2 * 60 * 60 * 1000,
    itemIds: picked.map((q) => q.id),
  }
  return { token: encodeSession(payload), publicItems, sessionId }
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
  /** 逐題顯示次序（顯示位置 → 原 index），server 內部用嚟重寫解析字母，唔好原樣回 client。 */
  optionOrders: Record<string, number[]>
} | { ok: false; error: string } {
  if (!Array.isArray(answers) || answers.length === 0) {
    return { ok: false, error: 'empty_answers' }
  }
  const session = decodeSession(token)
  if (!session) return { ok: false, error: 'invalid_or_expired_session' }
  if (session.subjectId && bank.length === 0) {
    return { ok: false, error: 'empty_bank' }
  }
  // v3：bank 只需含 session 嗰幾題（按 id 攞），逐題重算洗牌。
  // v2：舊 token 要成池 replay，先至對得返當時嘅抽題次序。
  const replayed =
    session.v === 3
      ? (() => {
          const byId = new Map(bank.map((q) => [q.id, q]))
          const rows = session.itemIds.map((id) => byId.get(id))
          if (rows.some((q) => !q)) return null
          return (rows as MCQuestion[]).map((q) => {
            const sh = shuffleOptionsV3(q, session.seed)
            return {
              q,
              correctShuffledIndex: sh.correctShuffledIndex,
              order: sh.order,
              public: {
                id: q.id,
                content: q.content,
                contentEn: q.contentEn,
                options: sh.options,
                optionsEn: sh.optionsEn,
                marks: q.marks,
                topic: q.topic,
                topicZh: q.topicZh,
                difficulty: q.difficulty,
              },
            }
          })
        })()
      : replaySessionItems(session.seed, session.itemIds, bank)
  if (!replayed) return { ok: false, error: 'session_bank_mismatch' }

  // One answer per id (first wins); ignore unknowns / duplicates after first
  const chosen = new Map<string, number>()
  for (const a of answers) {
    if (!chosen.has(a.id)) chosen.set(a.id, a.chosenIndex)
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
  const optionOrders: Record<string, number[]> = {}
  for (const row of replayed) optionOrders[row.q.id] = row.order
  return { ok: true, score, total: replayed.length, details, answeredIds, optionOrders }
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
          if (/correctShuffledIndex|correctIndex|explanation|referenceAnswer/i.test(json)) {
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
          /correctIndex|correctShuffledIndex|correctZh|explanation|referenceAnswer|reference_answer|answer_key|answerIndex|markingScheme|marking_criteria|markingCriteria|correct_answer|correctAnswer|required_steps|deterministic_math_check|deterministic_science_check|correctOptionId|correctText|solutionSteps|mcHack|expectedOutput|modelAnswer|skill_target|skillTarget|difficulty_source|difficultySource|difficulty_validation|difficulty_note|difficulty_plus10|originality_check|originalityCheck|parameterization|parameterisation|distractor_analysis|common_errors|commonMistakes|editorial_|created_batch|author_math_verification|authoring_authorization|revision_issue|independentScore|evidenceRef|pipelineStatus|hardGates|spoiler_level|variant_notes|subtopic_quota|sba_gap_note|sen_support|learningObjectives/i.test(
            k,
          ) ||
          // 表格題答案鍵同生產 metadata：唔可以入學生 payload。
          /^(answer|answer_text|accept|formula|correct|correctOption|correct_option|answerKey|correction|checklist|skill_target|skillTarget|skills|parameterization|parameterisation|parameters|optionNotes|distractor_analysis|common_errors|commonMistakes|difficulty_validation|difficulty_source|difficultySource|difficulty_note|originality_check|originalityCheck|originality|deterministic_science_check|deterministic_math_check|answerIndex|marking_criteria|markingCriteria|criteria|rubric|notes|correct_answer|required_steps|steps|stepsEn|solutionSteps|mcHack|expectedOutput|modelAnswer|correctOptionId|correctText|optionIds)$/.test(
            k,
          )
        ) {
          bad.push(`${path}.${k}`)
        }
        // framework 係 allowlist 欄位，但值本身可以係載住答案嘅生產筆記；
        // 值唔似短課題標籤就當洩漏擋截（2026-12-13 metadata 修補）。
        if (
          (k === 'framework' || k === 'frameworkZh' || k === 'frameworkEn') &&
          typeof val === 'string' &&
          val.trim() &&
          !isSafeFrameworkLabel(val, k === 'frameworkEn' ? 'en' : 'zh')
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
