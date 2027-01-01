import { readLiveBankCounts } from '@/lib/counts/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
// 題數係公開聚合數，唔含個人資料；CDN 快取 5 分鐘（egress 減量 2026-12-18，同 server／client 一致），之後背景更新，
// 學生唔使等冷啟動逐頁數題。錯誤回應唔快取。
const headers = {
  'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600',
  'CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
}
const errorHeaders = { 'Cache-Control': 'private, no-store, max-age=0' }

export async function GET() {
  try {
    return Response.json(await readLiveBankCounts(), { headers })
  } catch {
    return Response.json({ error: 'bank_counts_unavailable' }, { status: 503, headers: errorHeaders })
  }
}
