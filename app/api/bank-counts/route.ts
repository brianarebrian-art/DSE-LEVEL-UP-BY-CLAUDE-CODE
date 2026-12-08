import { readLiveBankCounts } from '@/lib/counts/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
const headers = { 'Cache-Control': 'private, no-store, max-age=0', 'CDN-Cache-Control': 'no-store', 'Vercel-CDN-Cache-Control': 'no-store' }

export async function GET() {
  try {
    return Response.json(await readLiveBankCounts(), { headers })
  } catch {
    return Response.json({ error: 'bank_counts_unavailable' }, { status: 503, headers })
  }
}
