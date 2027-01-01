// Practice-set counts (founders' reply 40a, 2026-10-08;
// docs/learning-loop-measurement-plan-2026-10-08.md, option 丙).
//
// Two moments are counted, per day and subject only: a practice set starting (and whether
// it was started from the result page's practise-again links) and a practice set
// finishing (with how many questions it had). The table keeps running totals, not one
// row per event (supabase/migrations/0023_practice_counts.sql) — still no account, IP,
// device, time of day, question or answer in the stored row.
//
// 2026-11-20: client + route only count when the visitor is signed in (Fluid Active CPU).
// Unsigned practice never POSTs. Opening an explanation is not counted (reply 43a).
// Turning PRACTICE_COUNTS_ENABLED off makes the practice page send nothing and the route
// store nothing (lib/__tests__/practice-count.test.mts).
import { getSubject } from '@/data/subjects'

export const PRACTICE_COUNTS_ENABLED = true

export const PRACTICE_EVENTS = ['started', 'completed'] as const
export type PracticeEvent = (typeof PRACTICE_EVENTS)[number]
export const PRACTICE_MODES = ['full', 'just_one'] as const
export type PracticeMode = (typeof PRACTICE_MODES)[number]

/** A practice set has at most SESSION_SIZE questions today; this only bounds bad input. */
export const MAX_ANSWERED = 100

export interface PracticeCount {
  subject: string
  event: PracticeEvent
  /** Started from a link on the result page (the "practise again" step). Always false for completed. */
  fromResult: boolean
  /** Questions in the finished set. Always 0 for started. */
  answered: number
  /** full = 完整一組；just_one = 只做 1 題，唔入完整完成率。舊 client 冇傳當 full。 */
  mode: PracticeMode
}

const SUBJECT_ID = /^[a-z0-9-]{1,40}$/

export function parsePracticeCount(v: unknown): { ok: true; value: PracticeCount } | { ok: false; error: string } {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, error: 'body must be an object' }
  const r = v as Record<string, unknown>
  if (typeof r.subject !== 'string' || !SUBJECT_ID.test(r.subject) || !getSubject(r.subject)) return { ok: false, error: 'unknown subject' }
  if (!PRACTICE_EVENTS.includes(r.event as PracticeEvent)) return { ok: false, error: 'unknown event' }
  const event = r.event as PracticeEvent
  const mode = r.mode === undefined ? 'full' : r.mode
  if (!PRACTICE_MODES.includes(mode as PracticeMode)) return { ok: false, error: 'unknown mode' }
  if (event === 'started') {
    if (typeof r.fromResult !== 'boolean') return { ok: false, error: 'fromResult must be true or false' }
    if (r.answered !== undefined && r.answered !== 0) return { ok: false, error: 'a start has no answered count' }
    return { ok: true, value: { subject: r.subject, event, fromResult: r.fromResult, answered: 0, mode: mode as PracticeMode } }
  }
  if (r.fromResult !== undefined && r.fromResult !== false) return { ok: false, error: 'a finish is not from the result page' }
  const n = r.answered
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > MAX_ANSWERED) return { ok: false, error: 'answered out of range' }
  return { ok: true, value: { subject: r.subject, event, fromResult: false, answered: n, mode: mode as PracticeMode } }
}

/** Arguments for public.bump_practice_count (the migration). */
export function toRpcArgs(c: PracticeCount) {
  return { p_subject: c.subject, p_event: c.event, p_from_result: c.fromResult, p_answered: c.answered, p_mode: c.mode }
}

// The result page marks its practise-again links, so a start can say where it came from
// without any identifier: ?from=result on the practice URL, nothing stored on the device.
const FROM_PARAM = 'from'
const FROM_RESULT = 'result'

export function withFromResult(href: string): string {
  const [path, query = ''] = href.split('?')
  const q = new URLSearchParams(query)
  q.set(FROM_PARAM, FROM_RESULT)
  return `${path}?${q.toString()}`
}

export function cameFromResult(search: string): boolean {
  return new URLSearchParams(search).get(FROM_PARAM) === FROM_RESULT
}

/** Fire and forget. A failure never reaches the student. */
export function sendPracticeCount(c: PracticeCount): void {
  if (!PRACTICE_COUNTS_ENABLED) return
  try {
    void fetch('/api/practice-count', {
      method: 'POST',
      keepalive: true, // the finish is sent just before the page moves to /result
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(c),
    }).catch(() => {})
  } catch {
    /* fetch unavailable: nothing to do */
  }
}
