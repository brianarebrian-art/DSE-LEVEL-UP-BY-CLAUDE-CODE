import 'server-only'

import { unstable_cache } from 'next/cache'
import type { AnyQuestion } from '../../data/questions/types'
import { withoutWithheld } from '../../data/questions/hidden-topics'
import {
  subjectDbMapping,
  topicBelongsToFrontendSubject,
  type SubjectDbMapping,
} from './subjectMap'
import { normalizeBankRows, type RawBankRow } from './normalizeBank'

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
const PAGE_CONCURRENCY = 3
const VERSION_TTL_MS = 30_000
/** 版本查唔到（null）時，舊池最多頂幾耐先至強制全庫重拉。 */
const STALE_MAX_MS = 10 * 60_000
const VERSION_TIMEOUT_MS = 3_000
const PAGE_TIMEOUT_MS = 10_000
const PAGE_MAX_ATTEMPTS = 3
const CROSS_INSTANCE_TTL_WITH_VERSION_S = 3600
const CROSS_INSTANCE_TTL_NO_VERSION_S = 300

type CachedEntry = {
  version: string | null
  /** 上次查版本嘅時間（TTL 用）。 */
  fetchedAt: number
  /** 題池本身載入完成嘅時間（stale 上限用，唔好同 fetchedAt 混淆）。 */
  loadedAt: number
  questions: AnyQuestion[]
}

const memCache = new Map<string, CachedEntry>()
/**
 * 同一科同時有多個請求撞正 cache miss（cold start／版本更新）時，
 * 共用同一個載入 promise，唔好每個請求各自全庫分頁拉一次 ——
 * 2026-12-12 math 事故就係咁：並發全庫查詢令 Supabase 回 500，
 * 之後每個請求都未處理拋錯變 catalog 500（Sentry JAVASCRIPT-NEXTJS-E）。
 */
const inFlight = new Map<string, Promise<AnyQuestion[]>>()

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** 單次 fetch 加 timeout；逾時 abort，唔好等到 Vercel function timeout。 */
async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } finally {
    clearTimeout(timer)
  }
}

/**
 * 分頁查詢專用：Supabase 暫時性 5xx／逾時／網絡錯誤就退避重試嗰一頁，
 * 唔好一頁失敗就成科 500。非暫時性狀態（4xx）即刻交返俾 caller 處理。
 */
async function fetchPageWithRetry(url: string, init: RequestInit): Promise<Response> {
  let lastError: unknown = null
  for (let attempt = 1; attempt <= PAGE_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetchWithTimeout(url, init, PAGE_TIMEOUT_MS)
      const transient = res.status === 429 || res.status >= 500
      if (!transient || attempt === PAGE_MAX_ATTEMPTS) return res
      lastError = new Error(`Supabase questions fetch failed (${res.status})`)
    } catch (err) {
      lastError = err
      if (attempt === PAGE_MAX_ATTEMPTS) throw err
    }
    await sleep(attempt * 400)
  }
  throw lastError instanceof Error ? lastError : new Error('Supabase questions fetch failed')
}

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
  // 版本查詢失敗（網絡／逾時／5xx）一律當「未知」回 null，唔准拋錯：
  // 有舊池就照出舊池，冇舊池先至行全庫載入嗰條路自己承擔錯誤。
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/rest/v1/question_bank_versions?subject=eq.${encodeURIComponent(subjectId)}&select=version`,
      { headers: getHeaders(), cache: 'no-store' },
      VERSION_TIMEOUT_MS,
    )
    if (!res.ok) return null
    const rows = (await res.json()) as { version?: string }[]
    return rows[0]?.version ?? null
  } catch {
    return null
  }
}

function buildQuestionsQueryUrl(baseUrl: string, mapping: SubjectDbMapping): string {
  let url = `${baseUrl}/rest/v1/questions?subject=eq.${encodeURIComponent(mapping.db)}&published=eq.true&grade=eq.A`
  if (mapping.topicPrefix) {
    url += `&topic=like.${encodeURIComponent(mapping.topicPrefix)}*`
  } else if (mapping.excludeTopicPrefixes?.length) {
    const clauses = mapping.excludeTopicPrefixes.map((p) => `topic.not.like.${encodeURIComponent(p)}*`)
    url += `&and=(${clauses.join(',')})`
  }
  return `${url}&select=id,subject,topic,type,difficulty,data&order=id.asc`
}

function parseContentRangeTotal(header: string | null): number | null {
  if (!header) return null
  const slash = header.lastIndexOf('/')
  if (slash === -1) return null
  const rawTotal = header.slice(slash + 1).trim()
  if (!rawTotal || rawTotal === '*') return null
  const total = Number.parseInt(rawTotal, 10)
  return Number.isFinite(total) && total >= 0 ? total : null
}

async function fetchQuestionsPage(
  queryUrl: string,
  from: number,
  withExactCount: boolean,
): Promise<{ page: RawBankRow[]; total: number | null }> {
  const headers: Record<string, string> = {
    ...getHeaders(),
    Range: `${from}-${from + PAGE_SIZE - 1}`,
  }
  if (withExactCount) {
    headers.Prefer = 'count=exact'
  }
  const res = await fetchPageWithRetry(queryUrl, { headers, cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`Supabase questions fetch failed (${res.status})`)
  }
  const total = withExactCount ? parseContentRangeTotal(res.headers.get('content-range')) : null
  const page = (await res.json()) as RawBankRow[]
  return { page, total }
}

async function fetchPublishedAGradeRows(
  frontendSubject: string,
  mapping: SubjectDbMapping,
): Promise<AnyQuestion[]> {
  const baseUrl = resolveSupabaseUrl()
  if (!baseUrl) throw new Error('SUPABASE_URL is not configured')
  const queryUrl = buildQuestionsQueryUrl(baseUrl, mapping)

  const first = await fetchQuestionsPage(queryUrl, 0, true)
  const rows: RawBankRow[] = [...first.page]

  if (first.page.length >= PAGE_SIZE) {
    if (first.total !== null && first.total > PAGE_SIZE) {
      const offsets: number[] = []
      for (let from = PAGE_SIZE; from < first.total; from += PAGE_SIZE) {
        offsets.push(from)
      }
      for (let i = 0; i < offsets.length; i += PAGE_CONCURRENCY) {
        const batch = offsets.slice(i, i + PAGE_CONCURRENCY)
        const pages = await Promise.all(
          batch.map((from) => fetchQuestionsPage(queryUrl, from, false).then((r) => r.page)),
        )
        for (const p of pages) rows.push(...p)
      }
    } else {
      for (let from = PAGE_SIZE; ; from += PAGE_SIZE) {
        const { page } = await fetchQuestionsPage(queryUrl, from, false)
        rows.push(...page)
        if (page.length < PAGE_SIZE) break
      }
    }
  }

  // 正規化＋中英合併（normalizeBank），再按前端科目篩 topic（m1／m2 前綴、
  // math 篩走延伸），最後 withoutWithheld 用前端 id（隱藏課題名單係前端 id）。
  const normalized = normalizeBankRows(rows, frontendSubject).filter((q) =>
    topicBelongsToFrontendSubject(frontendSubject, q.topic),
  )
  return withoutWithheld(frontendSubject, normalized)
}

async function loadWithCrossInstanceCache(
  frontendSubject: string,
  mapping: SubjectDbMapping,
  liveVersion: string | null,
): Promise<AnyQuestion[]> {
  const versionKey = liveVersion ?? 'noversion'
  const revalidate = liveVersion
    ? CROSS_INSTANCE_TTL_WITH_VERSION_S
    : CROSS_INSTANCE_TTL_NO_VERSION_S
  const cachedFetch = unstable_cache(
    async () => fetchPublishedAGradeRows(frontendSubject, mapping),
    ['supabase-qbank-v1', frontendSubject, versionKey],
    {
      revalidate,
      tags: ['qbank', `qbank:${frontendSubject}`],
    },
  )
  try {
    return await cachedFetch()
  } catch (err) {
    // 單元測試（tsx --test）冇 Next.js incrementalCache 上下文，直接退回直連。
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes('incrementalCache')) {
      return fetchPublishedAGradeRows(frontendSubject, mapping)
    }
    throw err
  }
}

/**
 * Load all published Grade-A questions for a subject directly from locked Supabase.
 * Automatically invalidates the in-memory cache when `question_bank_versions` changes.
 */
export function loadSubjectQuestionsFromSupabase(
  subjectId: string,
): Promise<AnyQuestion[]> {
  const mapping = subjectDbMapping(subjectId)
  // 未上線科／未知 id：明確回空池，唔查 DB、唔扮有題。
  if (!mapping) return Promise.resolve([])
  const pending = inFlight.get(subjectId)
  if (pending) return pending
  const load = loadSubjectQuestions(subjectId, mapping).finally(() => {
    if (inFlight.get(subjectId) === load) inFlight.delete(subjectId)
  })
  inFlight.set(subjectId, load)
  return load
}

async function loadSubjectQuestions(
  subjectId: string,
  mapping: SubjectDbMapping,
): Promise<AnyQuestion[]> {
  const now = Date.now()
  const existing = memCache.get(subjectId)
  if (existing && now - existing.fetchedAt < VERSION_TTL_MS) {
    return existing.questions
  }

  const liveVersion = await fetchLiveVersion(mapping.db)
  if (existing && liveVersion && existing.version === liveVersion) {
    existing.fetchedAt = now
    return existing.questions
  }
  // 版本未知（版本表冇呢科／查詢失敗）：唔好每 30 秒全庫重拉一次。
  // 舊池未過 stale 上限就照出，過咗先至強制重拉；重拉失敗下面有 stale 兜底。
  if (existing && !liveVersion && now - existing.loadedAt < STALE_MAX_MS) {
    existing.fetchedAt = now
    return existing.questions
  }

  try {
    const questions = await loadWithCrossInstanceCache(subjectId, mapping, liveVersion)
    const loadedAt = Date.now()
    memCache.set(subjectId, {
      version: liveVersion ?? existing?.version ?? null,
      fetchedAt: loadedAt,
      loadedAt,
      questions,
    })
    return questions
  } catch (err) {
    // Stale-while-error：Supabase 暫時 5xx／逾時嗰陣，有舊池就照出題，
    // 唔好俾學生食 500。fetchedAt 推前，唔好每個請求都即刻再撞一次 DB。
    if (existing) {
      console.error(
        `supabaseBank: refresh failed for ${subjectId}, serving stale pool`,
        err,
      )
      existing.fetchedAt = Date.now()
      return existing.questions
    }
    throw err
  }
}

export function clearSupabaseBankCache(): void {
  memCache.clear()
  inFlight.clear()
}
