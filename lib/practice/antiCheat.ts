import type { Difficulty } from '../../data/questions/types'

/**
 * Anti-Memorization, Anti-Cheating & Anti-Competitor-Scraping Engine (v2.1).
 *
 * Implements the 5-layer design from 《DSELevelUp選擇題防背題與防作弊機制設計方案》:
 * - Layer 1 (P0) + Layer 5 (P0): Deterministic per-student seeded option shuffling
 *   keyed by a deterministic 32-bit mix of `studentSeed + ":" + questionId` and canonical
 *   `optionId` (never A/B/C/D).
 *   Same student sees stable option positions across page refreshes; different students
 *   always see independent answer positions.
 * - Layer 4 (P1) + P3 + Anti-Scraping: Stratified topic × difficulty pool sampling with
 *   cooldown exclusion (`excludeIds`) and hard session slice cap (`MAX_CATALOG_SLICE = 40`, timed-set maximum),
 *   keeping classmate overlap < 30% while blocking bulk bank scraping.
 * - Auxiliary P1: Non-punitive response-time anomaly flagging for teacher review only
 *   (hard question answered correctly in < 10s).
 */

export const DEFAULT_CATALOG_SLICE = 20
export const MAX_CATALOG_SLICE = 40
export const FAST_HARD_ANSWER_MS = 10_000
export const STUDENT_SEED_COOKIE = 'dse_pseed'

/**
 * Deterministic non-cryptographic 32-bit hash for shuffling only.
 *
 * This must stay synchronous because the same ordering helper is used by the browser
 * practice bundle. It is not a password hash, token generator, or security boundary.
 */
export function hashToUint32(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  hash ^= hash >>> 16
  return hash >>> 0
}

/** Mulberry32 deterministic PRNG in [0, 1). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic PRNG derived from arbitrary string seed. */
export function seededRandom(seed: string): () => number {
  return mulberry32(hashToUint32(seed))
}

/**
 * Layer 1 + Layer 5: Returns a per-student deterministic permutation of [0..optionCount-1].
 * Guaranteed identical for the same (studentSeed, questionId) pair and statistically
 * uniform (~25% per position for 4 options) across distinct students.
 */
export function seededOptionOrder(
  studentSeed: string,
  questionId: string,
  optionCount: number,
): number[] {
  const rng = seededRandom(`opt:v1:${studentSeed}:${questionId}`)
  const order = Array.from({ length: optionCount }, (_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

function fisherYatesCopy<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export type PoolCandidate = {
  id: string
  topic: string
  difficulty: Difficulty
}

/**
 * Layer 4 + P3 Cooldown + Anti-Scraping Slice Cap.
 *
 * Selects at most `clamp(limit, 1, MAX_CATALOG_SLICE)` questions stratified across
 * available topics and difficulty levels, avoiding recently seen `excludeIds` first
 * (and only falling back to excluded items if the unseen pool is smaller than `limit`).
 */
export function selectAntiCheatSlice<T extends PoolCandidate>(
  bank: readonly T[],
  opts: {
    seed: string
    limit?: number
    topicFilter?: string | null
    excludeIds?: ReadonlySet<string>
  },
): T[] {
  const requested = Number.isFinite(opts.limit) ? Math.floor(opts.limit as number) : DEFAULT_CATALOG_SLICE
  const limit = Math.max(1, Math.min(MAX_CATALOG_SLICE, requested))

  const scoped = opts.topicFilter
    ? bank.filter((q) => q.topic === opts.topicFilter)
    : [...bank]
  if (scoped.length === 0) return []

  const exclude = opts.excludeIds ?? new Set<string>()
  const fresh = scoped.filter((q) => !exclude.has(q.id))
  const cooled = scoped.filter((q) => exclude.has(q.id))

  const pickStratified = (pool: T[], count: number, salt: string): T[] => {
    if (pool.length <= count) return fisherYatesCopy(pool, seededRandom(`${opts.seed}:${salt}`))
    const rng = seededRandom(`${opts.seed}:${salt}`)
    // Group by topic so every topic gets balanced representation (DOCX Layer 4)
    const byTopic = new Map<string, T[]>()
    for (const q of pool) {
      const list = byTopic.get(q.topic)
      if (list) list.push(q)
      else byTopic.set(q.topic, [q])
    }
    const topicKeys = fisherYatesCopy([...byTopic.keys()].sort(), rng)
    const queues = topicKeys.map((k) => {
      const list = byTopic.get(k)!
      // Within each topic, interleave hard/medium/easy deterministically
      const hard = fisherYatesCopy(list.filter((q) => q.difficulty === 'hard'), rng)
      const med = fisherYatesCopy(list.filter((q) => q.difficulty === 'medium'), rng)
      const easy = fisherYatesCopy(list.filter((q) => q.difficulty === 'easy'), rng)
      const interleaved: T[] = []
      const maxLen = Math.max(hard.length, med.length, easy.length)
      for (let i = 0; i < maxLen; i++) {
        if (i < hard.length) interleaved.push(hard[i])
        if (i < med.length) interleaved.push(med[i])
        if (i < easy.length) interleaved.push(easy[i])
      }
      return interleaved
    })

    const selected: T[] = []
    let round = 0
    while (selected.length < count) {
      let added = false
      for (const q of queues) {
        if (round < q.length && selected.length < count) {
          selected.push(q[round])
          added = true
        }
      }
      if (!added) break
      round++
    }
    return fisherYatesCopy(selected, seededRandom(`${opts.seed}:order:${salt}`))
  }

  const picked = pickStratified(fresh, limit, 'fresh')
  if (picked.length < limit && cooled.length > 0) {
    const pad = pickStratified(cooled, limit - picked.length, 'cooled')
    picked.push(...pad)
  }
  return picked.slice(0, limit)
}

/**
 * 混合題型抽題（指定文言篇章按篇練習）：MC／短答／長答三種題型輪流抽，
 * 保證一節入面三種都出現（池入面有嘅話），唔會因為 MC 題多就成節都係 MC。
 * 同 selectAntiCheatSlice 一樣：seeded 洗牌、未見過優先、slice 上限照舊。
 * 回傳次序係抽題次序（題型交錯），唔再全洗牌 —— 交錯本身就係混合練習的節奏。
 */
export function selectMixedSlice<T extends PoolCandidate & { type: string }>(
  bank: readonly T[],
  opts: {
    seed: string
    limit?: number
    topicFilter?: string | null
    excludeIds?: ReadonlySet<string>
  },
): T[] {
  const requested = Number.isFinite(opts.limit) ? Math.floor(opts.limit as number) : DEFAULT_CATALOG_SLICE
  const limit = Math.max(1, Math.min(MAX_CATALOG_SLICE, requested))
  const scoped = opts.topicFilter
    ? bank.filter((q) => q.topic === opts.topicFilter)
    : [...bank]
  if (scoped.length === 0) return []

  const exclude = opts.excludeIds ?? new Set<string>()
  const fresh = scoped.filter((q) => !exclude.has(q.id))
  const cooled = scoped.filter((q) => exclude.has(q.id))

  const pickRoundRobin = (pool: T[], count: number, salt: string): T[] => {
    const queues = (['mc', 'text', 'long'] as const).map((type) =>
      fisherYatesCopy(pool.filter((q) => q.type === type), seededRandom(`${opts.seed}:${salt}:${type}`)),
    )
    // 題型起點跟 seed 轉，唔好每節都由 MC 開始。
    const start = Math.floor(seededRandom(`${opts.seed}:${salt}:start`)() * queues.length)
    const ordered = queues.map((_, i) => queues[(start + i) % queues.length])
    const selected: T[] = []
    let round = 0
    while (selected.length < count) {
      let added = false
      for (const q of ordered) {
        if (round < q.length && selected.length < count) {
          selected.push(q[round])
          added = true
        }
      }
      if (!added) break
      round++
    }
    return selected
  }

  const picked = pickRoundRobin(fresh, limit, 'fresh')
  if (picked.length < limit && cooled.length > 0) {
    picked.push(...pickRoundRobin(cooled, limit - picked.length, 'cooled'))
  }
  return picked.slice(0, limit)
}

export type TimingFlag = 'normal' | 'suspicious_fast'

/**
 * Auxiliary P1: Non-punitive response-time anomaly check (DOCX §7).
 * Hard questions answered correctly in under 10 seconds are flagged for teacher review only;
 * never auto-penalizes the student.
 */
export function evaluateTimingFlag(input: {
  durationMs?: number | null
  expectedSeconds?: number | null
  difficulty: Difficulty
  correct: boolean
}): { timingFlag: TimingFlag; durationMs?: number } {
  const ms = input.durationMs
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return { timingFlag: 'normal' }
  }
  const rounded = Math.round(ms)
  const thresholdMs =
    typeof input.expectedSeconds === 'number' && input.expectedSeconds >= 60
      ? Math.min(FAST_HARD_ANSWER_MS, Math.round(input.expectedSeconds * 100))
      : FAST_HARD_ANSWER_MS
  const isSuspicious = input.correct && input.difficulty === 'hard' && rounded < thresholdMs
  return {
    timingFlag: isSuspicious ? 'suspicious_fast' : 'normal',
    durationMs: rounded,
  }
}

/**
 * Lightweight per-instance sliding-window rate limiter to deter automated bulk scraping
 * against `/api/practice/catalog`. Generous enough for normal students (30 sets / 10 min),
 * strict enough to block competitor scraper loops.
 */
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX_REQUESTS = 30
const rateBuckets = new Map<string, number[]>()

export function checkCatalogRateLimit(
  key: string,
  now: number = Date.now(),
  maxRequests: number = RATE_MAX_REQUESTS,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const cutoff = now - RATE_WINDOW_MS
  const prev = (rateBuckets.get(key) ?? []).filter((ts) => ts > cutoff)
  if (prev.length >= maxRequests) {
    const oldest = prev[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000))
    rateBuckets.set(key, prev)
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }
  prev.push(now)
  rateBuckets.set(key, prev)
  // Bound memory in long-lived instances
  if (rateBuckets.size > 5000) {
    for (const [k, stamps] of rateBuckets) {
      if (!stamps.length || stamps[stamps.length - 1] <= cutoff) rateBuckets.delete(k)
    }
  }
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - prev.length),
    retryAfterSeconds: 0,
  }
}

export function clearCatalogRateLimit(): void {
  rateBuckets.clear()
}
