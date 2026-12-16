import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { requireFounder, founderForbiddenBody } from '@/lib/auth/founderAllowlist'
import { assertSameOrigin } from '@/lib/founder/origin'
import { founderCacheHeaders } from '@/lib/founder/env'
import { writeFounderAudit } from '@/lib/founder/audit'
import { SUPPORT_STATUSES } from '@/lib/supportTicket'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
const BUCKET = 'support-attachments'
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function guard(request: Request, id: string) {
  const founder = await requireFounder()
  if (!founder) return { error: NextResponse.json(founderForbiddenBody(), { status: 403, headers: founderCacheHeaders() }) }
  if (!assertSameOrigin(request)) return { error: NextResponse.json({ error: 'forbidden' }, { status: 403, headers: founderCacheHeaders() }) }
  if (!UUID.test(id)) return { error: NextResponse.json({ error: 'bad_request' }, { status: 400, headers: founderCacheHeaders() }) }
  return { founder }
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const g = await guard(request, id)
  if ('error' in g) return g.error
  const read = await readJsonLimited<{ status?: string; publicReply?: string | null }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: 'bad_json' }, { status: read.status, headers: founderCacheHeaders() })
  const status = read.value?.status
  const publicReply = typeof read.value?.publicReply === 'string' ? read.value.publicReply.trim() : null
  if (!status || !(SUPPORT_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400, headers: founderCacheHeaders() })
  }
  if (publicReply && [...publicReply].length > 2000) {
    return NextResponse.json({ error: 'reply too long' }, { status: 400, headers: founderCacheHeaders() })
  }
  try {
    const { data, error } = await getServiceSupabase()
      .from('support_tickets')
      .update({ status, public_reply: publicReply || null, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id, reference, status, public_reply, updated_at')
      .maybeSingle()
    if (error) throw error
    if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404, headers: founderCacheHeaders() })
    await writeFounderAudit({
      actor: g.founder,
      action: 'support_ticket.update',
      targetType: 'support_ticket',
      targetId: id,
      result: 'ok',
      summary: `status→${status}${publicReply ? ' with public reply' : ''}`,
    })
    return NextResponse.json({ ok: true, ticket: data }, { headers: founderCacheHeaders() })
  } catch (e) {
    safeLog('error', 'founder support ticket patch', e)
    return NextResponse.json({ error: 'failed' }, { status: 500, headers: founderCacheHeaders() })
  }
}

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  // POST = 取得附件短效簽名連結（唔用 GET，避免連結被預取）。
  const { id } = await ctx.params
  const g = await guard(request, id)
  if ('error' in g) return g.error
  try {
    const supabase = getServiceSupabase()
    const { data, error } = await supabase
      .from('support_tickets')
      .select('attachment_path')
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    if (!data?.attachment_path) return NextResponse.json({ error: 'not_found' }, { status: 404, headers: founderCacheHeaders() })
    const { data: signed, error: signError } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(data.attachment_path, 300)
    if (signError) throw signError
    await writeFounderAudit({
      actor: g.founder,
      action: 'support_ticket.attachment_view',
      targetType: 'support_ticket',
      targetId: id,
      result: 'ok',
      summary: 'signed attachment url issued (5 minutes)',
    })
    return NextResponse.json({ ok: true, url: signed.signedUrl }, { headers: founderCacheHeaders() })
  } catch (e) {
    safeLog('error', 'founder support ticket attachment', e)
    return NextResponse.json({ error: 'failed' }, { status: 500, headers: founderCacheHeaders() })
  }
}

export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params
  const g = await guard(request, id)
  if ('error' in g) return g.error
  try {
    const supabase = getServiceSupabase()
    const { data, error } = await supabase
      .from('support_tickets')
      .select('attachment_path')
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404, headers: founderCacheHeaders() })
    if (data.attachment_path) {
      const { error: removeError } = await supabase.storage.from(BUCKET).remove([data.attachment_path])
      if (removeError) throw removeError
    }
    const { error: deleteError } = await supabase.from('support_tickets').delete().eq('id', id)
    if (deleteError) throw deleteError
    await writeFounderAudit({
      actor: g.founder,
      action: 'support_ticket.delete',
      targetType: 'support_ticket',
      targetId: id,
      result: 'ok',
      summary: 'ticket and attachment deleted',
    })
    return NextResponse.json({ ok: true }, { headers: founderCacheHeaders() })
  } catch (e) {
    safeLog('error', 'founder support ticket delete', e)
    return NextResponse.json({ error: 'failed' }, { status: 500, headers: founderCacheHeaders() })
  }
}
