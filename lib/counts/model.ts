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
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

/**
 * Aggregate pre-aggregated [dbSubject, topic, total, mc, text, long,
 * easy, medium, hard] rows (RPC live_bank_counts_v3, egress 減量
 * 2026-12-18) into frontend subject ids. DB slugs are remapped through
 * subjectMap (csd←citizenship, m1/m2 split out of math by topic prefix,
 * math excludes m1_/m2_ topics). Callers must count questions, not rows:
 * English pair rows (`_en`) are excluded before grouping (see
 * lib/counts/server.ts), so totals here are real question counts.
 * Unknown DB subjects are skipped, not fatal. Reject partial/malformed
 * responses rather than displaying made-up zeroes. Only [] means an
 * empty bank. 每行分項必須對得返總數，唔啱就成份拒收。
 */
export function aggregateTopicCounts(rows: unknown): LiveBankCounts {
  if (!Array.isArray(rows)) throw new Error('invalid_count_rows')
  const bank: LiveBankCounts = { ...blank(), subjects: Object.create(null), fetchedAt: new Date().toISOString() }
  const seen = new Set<string>()
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 9) throw new Error('invalid_count_row')
    const [dbSubject, t, total, mc, text, long, easy, medium, hard] = row as unknown[]
    if (!slug(dbSubject) || !slug(t) ||
        !count(total) || !count(mc) || !count(text) || !count(long) ||
        !count(easy) || !count(medium) || !count(hard) ||
        total < 1 || total !== mc + text + long || total !== easy + medium + hard ||
        !Number.isSafeInteger(bank.total + total)) throw new Error('invalid_count_row')
    const s = frontendIdForDbTopic(dbSubject, t)
    if (!s) continue
    const key = `${s}:${t}`
    if (seen.has(key)) throw new Error('repeated_count_row')
    seen.add(key)
    const subject = bank.subjects[s] ??= { ...blank(), topics: Object.create(null) }
    const topic = subject.topics[t] ??= blank()
    for (const bucket of [bank, subject, topic]) {
      bucket.total += total
      bucket.mc += mc
      bucket.text += text
      bucket.long += long
      bucket.written += text + long
      bucket.easy += easy
      bucket.medium += medium
      bucket.hard += hard
    }
  }
  return bank
}
