import 'server-only'
import type { AnyQuestion } from '../../data/questions/types'
import { withoutWithheld } from '../../data/questions/hidden-topics'
import { hasBilingualDsePaper } from '../localePreference'
import { getPracticeBankCredentials } from '../supabase/practiceCredentials'

/**
 * Server-only, read-only student bank boundary. Only published Grade-A rows are
 * queried. Every call checks the live bank: a version token or warm cache cannot
 * establish that an item is still published. No static or stale fallback exists.
 * Request headers contain server authorization only, never student identifiers,
 * answers, cookies, or progress. Errors never include upstream bodies or keys.
 */
const PAGE_SIZE = 1000

/** Credential readiness only; QBANK_SOURCE cannot override student bank policy. */
export function isSupabaseQuestionSourceEnabled(): boolean {
  return Boolean(getPracticeBankCredentials())
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function textList(value: unknown): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.every(text)
}

function finitePositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/** Required pairs cannot be absent on both sides. Never fabricate feedback. */
function feedbackPair(q: Record<string, unknown>, field: string, bilingual: boolean, required = false): boolean {
  const source = q[field]
  const english = q[`${field}En`]
  if (source === undefined && english === undefined) return !required
  if (bilingual) return text(source) && text(english)
  return (source === undefined || text(source)) && (english === undefined || text(english))
}

/** Reject malformed data before any selector, projection, or grader receives it. */
function validQuestion(value: unknown, subjectId: string): value is AnyQuestion {
  if (!record(value)) return false
  const q = value
  const bilingual = hasBilingualDsePaper(subjectId)
  if (q.subject !== subjectId || !text(q.id) || q.id.length > 120 || /[\s<>"'\\]/.test(q.id)) return false
  if (!['mc', 'text', 'long'].includes(String(q.type))) return false
  if (!['easy', 'medium', 'hard'].includes(String(q.difficulty))) return false
  if (!Number.isInteger(q.year) || !finitePositive(q.year) || !finitePositive(q.marks)) return false
  if (typeof q.frameworkEmoji !== 'string') return false
  for (const field of ['topic', 'framework', 'topicZh', 'frameworkZh', 'content']) {
    if (!text(q[field])) return false
  }
  for (const field of ['topicEn', 'frameworkEn', 'contentEn']) {
    if (bilingual ? !text(q[field]) : q[field] !== undefined && !text(q[field])) return false
  }
  if (!feedbackPair(q, 'explanation', bilingual, bilingual)) return false
  if (q.type !== 'long' && !text(q.explanation)) return false

  if (q.type === 'mc') {
    if (!textList(q.options) || q.options.length < 2 || q.options.length > 6) return false
    if (bilingual && q.options.length !== 4) return false
    if (!Number.isInteger(q.correctIndex) || (q.correctIndex as number) < 0 || (q.correctIndex as number) >= q.options.length) return false
    if (bilingual || q.optionsEn !== undefined) {
      if (!textList(q.optionsEn) || q.optionsEn.length !== q.options.length) return false
    }
    // checkMc matches text, Chinese first. The same text must never identify two
    // distinct stored option indices, either within or across locale arrays.
    const indices = new Map<string, number>()
    for (const options of [q.options, q.optionsEn]) {
      if (!Array.isArray(options)) continue
      for (let i = 0; i < options.length; i++) {
        const option = options[i] as string
        if (indices.has(option) && indices.get(option) !== i) return false
        indices.set(option, i)
      }
    }
    if (!feedbackPair(q, 'mcHack', bilingual)) return false
    if (bilingual || q.steps !== undefined || q.stepsEn !== undefined) {
      if (!textList(q.steps)) return false
      if (bilingual || q.stepsEn !== undefined) {
        if (!textList(q.stepsEn) || q.stepsEn.length !== q.steps.length) return false
      }
    }
    if (bilingual || q.optionNotes !== undefined) {
      if (!Array.isArray(q.optionNotes) || q.optionNotes.length !== q.options.length) return false
      const noted = new Set<number>()
      for (const note of q.optionNotes) {
        if (!record(note) || !Number.isInteger(note.optionId)) return false
        const id = note.optionId as number
        if (id < 0 || id >= q.options.length || noted.has(id) || !text(note.zh)) return false
        if (bilingual ? !text(note.en) : note.en !== undefined && !text(note.en)) return false
        noted.add(id)
      }
    }
  } else {
    if (!text(q.referenceAnswer) || !feedbackPair(q, 'referenceAnswer', bilingual)) return false
    if (q.type === 'long' && !feedbackPair(q, 'markingScheme', bilingual, bilingual)) return false
  }
  return true
}

/** Load a fresh bank, excluding incomplete rows rather than supplying fallbacks. */
export async function loadSubjectQuestionsFromSupabase(subjectId: string): Promise<AnyQuestion[]> {
  if (!/^[a-z0-9-]{1,40}$/.test(subjectId)) throw new Error('Invalid question bank subject')
  const credentials = getPracticeBankCredentials()
  if (!credentials) throw new Error('Supabase question bank server credentials are not configured')
  const { baseUrl, key } = credentials
  const out: AnyQuestion[] = []
  const seenIds = new Set<string>()
  const duplicateIds = new Set<string>()
  try {
    for (let from = 0; ; from += PAGE_SIZE) {
      const res = await fetch(
        `${baseUrl}/rest/v1/questions?subject=eq.${encodeURIComponent(subjectId)}&published=eq.true&grade=eq.A&select=data&order=id.asc`,
        {
          headers: { apikey: key, Authorization: `Bearer ${key}`, Range: `${from}-${from + PAGE_SIZE - 1}` },
          cache: 'no-store',
          signal: AbortSignal.timeout(10_000),
        },
      )
      if (!res.ok) throw new Error('Unavailable question bank')
      const rows: unknown = await res.json()
      if (!Array.isArray(rows) || rows.length > PAGE_SIZE) throw new Error('Invalid question bank response')
      for (const row of rows) {
        if (!record(row)) continue
        // Duplicate JSON ids are unsafe even if one of the rows is malformed.
        if (record(row.data) && text(row.data.id)) {
          if (seenIds.has(row.data.id)) duplicateIds.add(row.data.id)
          seenIds.add(row.data.id)
        }
        if (validQuestion(row.data, subjectId)) out.push(row.data)
      }
      if (rows.length < PAGE_SIZE) break
    }
  } catch {
    // Do not surface raw DB payloads, credentials, or fetch error URLs to callers.
    throw new Error('Supabase question bank is unavailable')
  }
  return withoutWithheld(subjectId, out.filter((q) => !duplicateIds.has(q.id)))
}

/** Compatibility hook: student banks no longer retain content between calls. */
export function clearSupabaseBankCache(): void {
  // Intentionally empty: every read is live, including after a database failure.
}
