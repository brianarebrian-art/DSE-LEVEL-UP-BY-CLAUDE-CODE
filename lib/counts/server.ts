import 'server-only'
import { aggregateTopicCounts, type LiveBankCounts } from './model'
import { allWithheldIds, hiddenTopicPairs, withheldIdsForSubject } from '@/lib/practice/withheld'
import { SET_TEXTS, SET_TEXT_PATTERN_SOURCES, type SetTextCounts } from '@/lib/setTexts'

/**
 * 即時題量（真數）：數題唔數行。
 *
 * 資料庫 RPC `live_bank_counts_v3` 喺 DB 預聚合到 (subject, topic)
 * 一行連題型／難度分項（約 325 行、~25KB），唔再回二千組
 * (subject,topic,type,difficulty)（egress 減量 2026-12-18）。
 * RPC 排除英文配對行（`_en`）；收起題 id 同隱藏課題由呢度傳入，
 * 同練習池同一謂詞。分行再經 aggregateTopicCounts remap 做前端 id
 * （m1／m2 由 math 拆出）。
 *
 * 結果喺 server instance 內快取 5 分鐘，接口另加 CDN 快取 5 分鐘，
 * client 重攞最短間隔都係 5 分鐘；失敗時有舊快取就回舊數，
 * 冇先拋錯俾前端顯示載入中，唔顯示假數。
 */

const CACHE_TTL_MS = 300_000

let cached: { at: number; counts: LiveBankCounts } | null = null
let inflight: Promise<LiveBankCounts> | null = null
let cachedSetText: { at: number; counts: SetTextCounts } | null = null
let inflightSetText: Promise<SetTextCounts> | null = null

async function postCountsRpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('bank_counts_unavailable')
  const base = url.replace(/\/+$/, '')

  const result = await fetch(`${base}/rest/v1/rpc/${name}`, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!result.ok) throw new Error('bank_counts_unavailable')
  return (await result.json()) as T
}

async function fetchAllCounts(): Promise<LiveBankCounts> {
  const rows = await postCountsRpc<unknown>('live_bank_counts_v3', {
    p_excluded_ids: allWithheldIds(),
    p_hidden_topics: hiddenTopicPairs(),
  })
  return aggregateTopicCounts(rows)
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

/**
 * 指定文言十二篇題數：DB RPC `set_text_counts` 按篇名 pattern 分組數，
 * 唔再拉成科中文池返 server（egress 減量 2026-12-18）。pattern 由
 * lib/setTexts.ts 傳入，單一來源；跨篇題同時計入相關篇章，
 * unclassified 如實回傳。server 快取 5 分鐘，失敗有舊數回舊數。
 */
async function fetchSetTextCounts(): Promise<SetTextCounts> {
  const raw = await postCountsRpc<unknown>('set_text_counts', {
    p_patterns: SET_TEXTS.map((t) => ({ id: t.id, pattern: SET_TEXT_PATTERN_SOURCES[t.id] })),
    p_excluded_ids: withheldIdsForSubject('chinese'),
  })
  return validateSetTextCounts(raw)
}

function validateSetTextCounts(raw: unknown): SetTextCounts {
  if (!raw || typeof raw !== 'object') throw new Error('invalid_set_text_counts')
  const r = raw as Record<string, unknown>
  const textsRaw = r.texts
  if (!textsRaw || typeof textsRaw !== 'object' || Array.isArray(textsRaw)) {
    throw new Error('invalid_set_text_counts')
  }
  const check = (v: unknown) => {
    if (!v || typeof v !== 'object') throw new Error('invalid_set_text_counts')
    const o = v as Record<string, unknown>
    const out = { mc: o.mc, text: o.text, long: o.long, total: o.total }
    for (const n of Object.values(out)) {
      if (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0) {
        throw new Error('invalid_set_text_counts')
      }
    }
    const counts = out as { mc: number; text: number; long: number; total: number }
    if (counts.total !== counts.mc + counts.text + counts.long) {
      throw new Error('invalid_set_text_counts')
    }
    return counts
  }
  const texts: SetTextCounts['texts'] = {}
  for (const t of SET_TEXTS) {
    texts[t.id] = check((textsRaw as Record<string, unknown>)[t.id])
  }
  const topicTotal = r.topicTotal
  if (typeof topicTotal !== 'number' || !Number.isSafeInteger(topicTotal) || topicTotal < 0) {
    throw new Error('invalid_set_text_counts')
  }
  return { texts, topicTotal, unclassified: check(r.unclassified) }
}

export async function readSetTextCounts(): Promise<SetTextCounts> {
  if (cachedSetText && Date.now() - cachedSetText.at < CACHE_TTL_MS) {
    return cachedSetText.counts
  }
  if (!inflightSetText) {
    inflightSetText = fetchSetTextCounts()
      .then((counts) => {
        cachedSetText = { at: Date.now(), counts }
        return counts
      })
      .catch((err) => {
        if (cachedSetText) return cachedSetText.counts
        throw err
      })
      .finally(() => {
        inflightSetText = null
      })
  }
  return inflightSetText
}
