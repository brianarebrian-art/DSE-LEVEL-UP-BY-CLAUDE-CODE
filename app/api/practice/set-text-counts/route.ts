import { loadBank } from '@/lib/practice/bankCache'
import { countSetTextQuestions, SET_TEXT_TOPIC } from '@/lib/setTexts'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const maxDuration = 60

/**
 * GET /api/practice/set-text-counts
 *
 * 中文科科目頁「按指定文言篇章練習」十二篇的即時題數（分 MC／短答／長答）。
 * 題數係公開聚合數，唔含題目內容同個人資料；同 /api/bank-counts 一樣
 * CDN 快取 2 分鐘。題池同練習 catalog 共用 loadBank 快取，數的係
 * 同一個已出版 A 級池 —— 頁面顯示幾多題，撳入去就真係有幾多題。
 * 跨篇比較題同時計入相關篇章（見 lib/setTexts.ts），所以十二篇加埋
 * 可以多過課題總數；unclassified 係課題內認唔到篇章的題，如實回傳。
 */
const headers = {
  'Cache-Control': 'public, max-age=0, s-maxage=120, stale-while-revalidate=600',
  'CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
}
const errorHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    const bank = await loadBank('chinese')
    const pool = bank.filter((q) => q.topic === SET_TEXT_TOPIC)
    const counts = countSetTextQuestions(pool)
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
