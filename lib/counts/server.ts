import 'server-only'
import { aggregateCountGroups, type LiveBankCounts } from './model'
import { frontendIdForDbTopic } from '@/lib/practice/subjectMap'
import { contentStatus } from '@/data/questions/hidden-topics'

/**
 * 即時題量（真數）：數題唔數行。
 *
 * 舊 RPC `live_bank_count_groups` 按 DB slug 分組、`count(*)` 計埋英文配對
 * 行（`_en`），雙語科題量翻倍、前端 id 對唔上 slug 嘅科全零。呢度改為
 * 直接向 PostgREST 攞非 `_en` 行嘅欄位（id／subject／topic／type／
 * difficulty，唔攞題目內容），排除 withdrawn／hidden／pending 之後分組，
 * 再經 aggregateCountGroups remap 做前端 id（m1／m2 由 math 拆出）。
 *
 * 結果喺 server instance 內快取 120 秒（題量唔需要秒級即時），
 * 同時只跑一個 fetch；失敗時有舊快取就回舊數，冇先拋錯俾前端顯示
 * 「題數未知」，唔顯示假數。
 */

const PAGE_SIZE = 1000
const CACHE_TTL_MS = 120_000
const CONCURRENCY = 8

interface CountRow {
  id: string
  subject: string
  topic: string
  type: string
  difficulty: string
}

let cached: { at: number; counts: LiveBankCounts } | null = null
let inflight: Promise<LiveBankCounts> | null = null

async function fetchPage(
  base: string,
  key: string,
  from: number,
): Promise<{ rows: CountRow[]; total: number | null }> {
  const query =
    'questions?published=eq.true&grade=eq.A' +
    '&id=not.like.*%5C_en' +
    '&select=id,subject,topic,type,difficulty&order=id.asc'
  const result = await fetch(`${base}/rest/v1/${query}`, {
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Range: `${from}-${from + PAGE_SIZE - 1}`,
      Prefer: 'count=exact',
    },
  })
  if (!result.ok) throw new Error('bank_counts_unavailable')
  const rows = (await result.json()) as CountRow[]
  const range = result.headers.get('content-range')
  const total = range ? Number.parseInt(range.split('/')[1] ?? '', 10) : NaN
  return { rows, total: Number.isFinite(total) ? total : null }
}

async function fetchAllCounts(): Promise<LiveBankCounts> {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('bank_counts_unavailable')
  const base = url.replace(/\/+$/, '')

  const first = await fetchPage(base, key, 0)
  const rows: CountRow[] = [...first.rows]
  if (first.total !== null && first.total > PAGE_SIZE) {
    const offsets: number[] = []
    for (let from = PAGE_SIZE; from < first.total; from += PAGE_SIZE) offsets.push(from)
    for (let i = 0; i < offsets.length; i += CONCURRENCY) {
      const pages = await Promise.all(
        offsets.slice(i, i + CONCURRENCY).map((from) => fetchPage(base, key, from)),
      )
      for (const page of pages) rows.push(...page.rows)
    }
  } else if (first.rows.length === PAGE_SIZE) {
    // 冇 total 時逐頁攞到唔滿一頁為止，唔好靜默截斷。
    for (let from = PAGE_SIZE; ; from += PAGE_SIZE) {
      const page = await fetchPage(base, key, from)
      rows.push(...page.rows)
      if (page.rows.length < PAGE_SIZE) break
    }
  }

  const groups = new Map<string, [string, string, string, string, number]>()
  // 分頁期間有新題入庫會令 offset 視窗移位，同一行可能喺兩頁重複出現；
  // 按 id 去重，唔好將同一題計兩次（題數一時高一時低嘅來源之一）。
  const seenIds = new Set<string>()
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || row.id.endsWith('_en')) continue
    if (seenIds.has(row.id)) continue
    seenIds.add(row.id)
    const frontendId = frontendIdForDbTopic(row.subject, row.topic)
    if (!frontendId) continue
    // 同練習池同一謂詞：withdrawn／hidden topic／pending 唔計入題量。
    if (contentStatus(frontendId, { id: row.id, topic: row.topic }) !== 'published') continue
    const key2 = `${row.subject}:${row.topic}:${row.type}:${row.difficulty}`
    const group = groups.get(key2)
    if (group) group[4] += 1
    else groups.set(key2, [row.subject, row.topic, row.type, row.difficulty, 1])
  }
  return aggregateCountGroups([...groups.values()])
}

export async function readLiveBankCounts(): Promise<LiveBankCounts> {
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.counts
  if (!inflight) {
    inflight = fetchAllCounts()
      .then((counts) => {
        cached = { at: Date.now(), counts }
        return counts
      })
      .catch((err) => {
        if (cached) return { ...cached.counts, stale: true }
        throw err
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}
