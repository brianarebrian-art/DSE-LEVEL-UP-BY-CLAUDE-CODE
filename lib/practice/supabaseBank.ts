import 'server-only'

import type { AnyQuestion } from '../../data/questions/types'
import { withoutWithheld } from '../../data/questions/hidden-topics'

/**
 * Server-side read-only Supabase question bank loader (v2.1 — Competitor-Protected).
 *
 * Security model:
 * - `public.questions` is locked down to `service_role` ONLY (anon/authenticated revoked)
 *   so competitors cannot dump the bank directly via PostgREST with the public anon key.
 * - Next.js server routes authenticate using `SUPABASE_SERVICE_ROLE_KEY` (never exposed to browser)
 *   and strictly filter `published=eq.true&grade=eq.A`.
 * - Cached per server instance and auto-invalidated via `public.question_bank_versions`
 *   so newly published Grade-A bilingual topics go live automatically with zero rebuild.
 */

const PAGE_SIZE = 1000
const VERSION_TTL_MS = 30_000

type CachedEntry = {
  version: string | null
  fetchedAt: number
  questions: AnyQuestion[]
}

const memCache = new Map<string, CachedEntry>()

function resolveSupabaseUrl(): string | null {
  const raw = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const trimmed = raw.trim().replace(/\/+$/, '')
  return trimmed ? trimmed : null
}

function resolveSupabaseKey(): string | null {
  const raw = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  const trimmed = raw.trim()
  return trimmed ? trimmed : null
}

export function isSupabaseQuestionSourceEnabled(): boolean {
  if (process.env.QBANK_SOURCE === 'static') return false
  return Boolean(resolveSupabaseUrl() && resolveSupabaseKey())
}

function getHeaders(): Record<string, string> {
  const key = resolveSupabaseKey()
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for locked Supabase question bank access')
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
  }
}

async function fetchLiveVersion(subjectId: string): Promise<string | null> {
  const baseUrl = resolveSupabaseUrl()
  if (!baseUrl) return null
  const res = await fetch(
    `${baseUrl}/rest/v1/question_bank_versions?subject=eq.${encodeURIComponent(subjectId)}&select=version`,
    { headers: getHeaders(), cache: 'no-store' },
  )
  if (!res.ok) return null
  const rows = (await res.json()) as { version?: string }[]
  return rows[0]?.version ?? null
}

async function fetchPublishedAGradeRows(subjectId: string): Promise<AnyQuestion[]> {
  const baseUrl = resolveSupabaseUrl()
  if (!baseUrl) throw new Error('SUPABASE_URL is not configured')
  const out: AnyQuestion[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const res = await fetch(
      `${baseUrl}/rest/v1/questions?subject=eq.${encodeURIComponent(subjectId)}&published=eq.true&grade=eq.A&select=data&order=id.asc`,
      {
        headers: {
          ...getHeaders(),
          Range: `${from}-${from + PAGE_SIZE - 1}`,
        },
        cache: 'no-store',
      },
    )
    if (!res.ok) {
      throw new Error(`Supabase questions fetch failed (${res.status}) for ${subjectId}`)
    }
    const rows = (await res.json()) as { data: AnyQuestion }[]
    for (const r of rows) {
      if (r && r.data) out.push(r.data)
    }
    if (rows.length < PAGE_SIZE) break
  }
  return withoutWithheld(subjectId, out)
}

/**
 * Load all published Grade-A questions for a subject directly from locked Supabase.
 * Automatically invalidates the in-memory cache when `question_bank_versions` changes.
 */
export async function loadSubjectQuestionsFromSupabase(
  subjectId: string,
): Promise<AnyQuestion[]> {
  const now = Date.now()
  const existing = memCache.get(subjectId)
  if (existing && now - existing.fetchedAt < VERSION_TTL_MS) {
    return existing.questions
  }

  const liveVersion = await fetchLiveVersion(subjectId)
  if (existing && liveVersion && existing.version === liveVersion) {
    existing.fetchedAt = now
    return existing.questions
  }

  const questions = await fetchPublishedAGradeRows(subjectId)
  memCache.set(subjectId, {
    version: liveVersion,
    fetchedAt: now,
    questions,
  })
  return questions
}

export function clearSupabaseBankCache(): void {
  memCache.clear()
}
