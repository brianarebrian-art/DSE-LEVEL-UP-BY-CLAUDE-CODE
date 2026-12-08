import type { AnyQuestion } from '../../data/questions/types'
import { withoutWithheld } from '../../data/questions/hidden-topics'

/**
 * Server-side read-only Supabase question bank loader (v2).
 *
 * Fetches strictly published Grade-A questions from `public.questions`
 * (`published=eq.true&grade=eq.A`) via PostgREST with Range pagination,
 * keyed by `public.question_bank_versions` so newly published topics
 * propagate automatically without requiring a rebuild.
 *
 * Strictly read-only: uses only the public anon key (SELECT-only RLS).
 * Never mutates database state and never falls back to ungraded static banks
 * when Supabase is configured.
 */

const PAGE_SIZE = 1000
const VERSION_TTL_MS = 30_000

type CachedEntry = {
  version: string | null
  fetchedAt: number
  questions: AnyQuestion[]
}

const memCache = new Map<string, CachedEntry>()

export function isSupabaseQuestionSourceEnabled(): boolean {
  if (process.env.QBANK_SOURCE === 'static') return false
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  )
}

function getHeaders(): Record<string, string> {
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
  return {
    apikey: anon,
    Authorization: `Bearer ${anon}`,
  }
}

async function fetchLiveVersion(subjectId: string): Promise<string | null> {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string
  const res = await fetch(
    `${baseUrl}/rest/v1/question_bank_versions?subject=eq.${encodeURIComponent(subjectId)}&select=version`,
    { headers: getHeaders(), cache: 'no-store' },
  )
  if (!res.ok) return null
  const rows = (await res.json()) as { version?: string }[]
  return rows[0]?.version ?? null
}

async function fetchPublishedAGradeRows(subjectId: string): Promise<AnyQuestion[]> {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string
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
 * Load all published Grade-A questions for a subject directly from Supabase.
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
