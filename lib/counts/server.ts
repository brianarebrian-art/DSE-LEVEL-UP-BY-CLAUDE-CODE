import 'server-only'
import { aggregateCountGroups, type LiveBankCounts } from './model'
import { subjectDbMapping } from '@/lib/practice/subjectMap'
import { HIDDEN_TOPICS, PENDING_REVIEW, WITHDRAWN } from '@/data/questions/hidden-topics'
import { MACHINE_RESTORED_IDS } from '@/data/questions/machine-restored-ids'

/**
 * 即時題量（真數）：數題唔數行。
 *
 * 資料庫 RPC `live_bank_count_groups_v2` 一次過分組數完，只回分組數
 * （約二千組），唔再逐頁拎三萬幾行返 server 自己數。RPC 排除英文配對
 * 行（`_en`）；收起／待覆核／機器恢復題 id 同隱藏課題由呢度傳入，
 * 同練習池同一謂詞。分組再經 aggregateCountGroups remap 做前端 id
 * （m1／m2 由 math 拆出）。
 *
 * 結果喺 server instance 內快取 120 秒，接口另加 CDN 快取；
 * 失敗時有舊快取就回舊數，冇先拋錯俾前端顯示載入中，唔顯示假數。
 */

const CACHE_TTL_MS = 120_000

let cached: { at: number; counts: LiveBankCounts } | null = null
let inflight: Promise<LiveBankCounts> | null = null

function excludedIds(): string[] {
  const ids = new Set<string>(MACHINE_RESTORED_IDS)
  for (const bySubject of [WITHDRAWN, PENDING_REVIEW]) {
    for (const entries of Object.values(bySubject)) {
      for (const id of Object.keys(entries)) ids.add(id)
    }
  }
  return [...ids]
}

function hiddenTopics(): [string, string][] {
  const pairs: [string, string][] = []
  for (const [frontendId, topics] of Object.entries(HIDDEN_TOPICS)) {
    const db = subjectDbMapping(frontendId)?.db
    if (!db) continue
    for (const topic of topics) pairs.push([db, topic])
  }
  return pairs
}

async function fetchAllCounts(): Promise<LiveBankCounts> {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('bank_counts_unavailable')
  const base = url.replace(/\/+$/, '')

  const result = await fetch(`${base}/rest/v1/rpc/live_bank_count_groups_v2`, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_excluded_ids: excludedIds(),
      p_hidden_topics: hiddenTopics(),
    }),
  })
  if (!result.ok) throw new Error('bank_counts_unavailable')
  return aggregateCountGroups(await result.json())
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
