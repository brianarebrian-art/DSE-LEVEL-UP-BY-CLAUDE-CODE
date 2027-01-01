import { NextResponse } from 'next/server'
import { requireFounder, founderForbiddenBody } from '@/lib/auth/founderAllowlist'
import { founderCacheHeaders } from '@/lib/founder/env'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const founder = await requireFounder()
  if (!founder) return NextResponse.json(founderForbiddenBody(), { status: 403, headers: founderCacheHeaders() })
  const url = new URL(request.url)
  const status = url.searchParams.get('status') ?? ''
  const category = url.searchParams.get('category') ?? ''
  try {
    let q = getServiceSupabase()
      .from('support_tickets')
      .select('id, reference, category, audience, locale, message, contact_email, attachment_path, attachment_mime, attachment_size, status, public_reply, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(100)
    if (status) q = q.eq('status', status)
    if (category) q = q.eq('category', category)
    const { data, error } = await q
    if (error) throw error
    return NextResponse.json({ ok: true, tickets: data ?? [] }, { headers: founderCacheHeaders() })
  } catch (e) {
    safeLog('error', 'founder support tickets list', e)
    return NextResponse.json({ error: 'failed' }, { status: 500, headers: founderCacheHeaders() })
  }
}
