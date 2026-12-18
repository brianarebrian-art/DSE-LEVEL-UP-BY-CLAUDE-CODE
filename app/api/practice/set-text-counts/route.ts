import { readSetTextCounts } from '@/lib/counts/server'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/practice/set-text-counts
 *
 * 中文科科目頁「按指定文言篇章練習」十二篇的即時題數（分 MC／短答／長答）。
 * 題數係公開聚合數，唔含題目內容同個人資料。DB RPC 分組數
 * （egress 減量 2026-12-18），唔再拉成科中文池；server 同 CDN
 * 快取 5 分鐘。跨篇比較題同時計入相關篇章（見 lib/setTexts.ts），
 * 所以十二篇加埋可以多過課題總數；unclassified 係課題內認唔到
 * 篇章的題，如實回傳。
 */
const headers = {
  'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
  'CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
}
const errorHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    const counts = await readSetTextCounts()
    return Response.json(
      { ...counts, fetchedAt: new Date().toISOString() },
      { headers },
    )
  } catch (err) {
    safeLog('error', 'set-text counts failed', err)
    return Response.json(
      { error: 'set_text_counts_unavailable' },
      { status: 503, headers: errorHeaders },
    )
  }
}
