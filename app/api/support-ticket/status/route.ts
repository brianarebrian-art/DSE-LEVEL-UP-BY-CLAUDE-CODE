import { NextResponse } from 'next/server'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

// GET /api/support-ticket/status?ref=<reference>
// 只回分類、狀態、公開回覆同日期。唔回訊息、電郵或附件。

export const dynamic = 'force-dynamic'

const REFERENCE_FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const NO_STORE = { 'cache-control': 'no-store' }

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get('ref') ?? ''
  if (!REFERENCE_FORMAT.test(ref)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404, headers: NO_STORE })
  }
  const { data, error } = await getServiceSupabase()
    .from('support_tickets')
    .select('category, status, public_reply, created_at, updated_at')
    .eq('reference', ref.toLowerCase())
    .maybeSingle()
  if (error) {
    safeLog('error', 'api/support-ticket/status', error)
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
  }
  if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404, headers: NO_STORE })
  return NextResponse.json(
    {
      kind: 'support',
      category: data.category,
      status: data.status,
      reply: data.public_reply,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    },
    { headers: NO_STORE },
  )
}
