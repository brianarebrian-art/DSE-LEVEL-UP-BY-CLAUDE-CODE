import { frontendIdForDbTopic } from '@/lib/practice/subjectMap'

export interface CountBreakdown {
  total: number
  mc: number
  written: number
  text: number
  long: number
  easy: number
  medium: number
  hard: number
}
export interface SubjectCounts extends CountBreakdown { topics: Record<string, CountBreakdown> }
export interface LiveBankCounts extends CountBreakdown { subjects: Record<string, SubjectCounts>; fetchedAt: string; stale?: boolean }

const blank = (): CountBreakdown => ({ total: 0, mc: 0, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0 })
const slug = (v: unknown): v is string => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(v) && !(v in Object.prototype)

/**
 * Aggregate [dbSubject, topic, type, difficulty, n] groups into frontend
 * subject ids. DB slugs are remapped through subjectMap (csd←citizenship,
 * m1/m2 split out of math by topic prefix, math excludes m1_/m2_ topics).
 * Callers must count questions, not rows: English pair rows (`_en`) are
 * excluded before grouping (see lib/counts/server.ts), so totals here are
 * real question counts. Unknown DB subjects are skipped, not fatal.
 * Reject partial/malformed responses rather than displaying made-up zeroes.
 * Only [] means an empty bank.
 */
export function aggregateCountGroups(groups: unknown): LiveBankCounts {
  if (!Array.isArray(groups)) throw new Error('invalid_count_groups')
  const bank: LiveBankCounts = { ...blank(), subjects: Object.create(null), fetchedAt: new Date().toISOString() }
  const seen = new Set<string>()
  for (const row of groups) {
    if (!Array.isArray(row) || row.length !== 5) throw new Error('invalid_count_group')
    const [dbSubject, t, kind, level, n] = row as unknown[]
    if (!slug(dbSubject) || !slug(t) || (kind !== 'mc' && kind !== 'text' && kind !== 'long') ||
        (level !== 'easy' && level !== 'medium' && level !== 'hard') ||
        typeof n !== 'number' || !Number.isSafeInteger(n) || n < 1 || !Number.isSafeInteger(bank.total + n)) throw new Error('invalid_count_group')
    const s = frontendIdForDbTopic(dbSubject, t)
    if (!s) continue
    const key = `${s}:${t}:${kind}:${level}`
    if (seen.has(key)) throw new Error('repeated_count_group')
    seen.add(key)
    const subject = bank.subjects[s] ??= { ...blank(), topics: Object.create(null) }
    const topic = subject.topics[t] ??= blank()
    for (const bucket of [bank, subject, topic]) {
      bucket.total += n
      bucket[kind] += n
      bucket[level] += n
      if (kind !== 'mc') bucket.written += n
    }
  }
  return bank
}
