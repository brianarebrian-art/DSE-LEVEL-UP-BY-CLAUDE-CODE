import { createHash, randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { readJsonLimited } from '@/lib/api/readJson'
import { parseSupportTicket } from '@/lib/supportTicket'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

// POST /api/support-ticket — 匿名意見／支援工單，唔使登入。
// 反垃圾：proxy report 限流、蜜罐、最少填寫時間、連結上限、重複指紋。
// 截圖先經瀏覽器 canvas 重新編碼（去 EXIF），server 再驗 magic bytes 同大小，
// 放私人 bucket。唔讀 IP／user agent，唔存帳戶。

export const dynamic = 'force-dynamic'

const BUCKET = 'support-attachments'
const BODY_MAX = 1536 * 1024

export async function POST(request: Request) {
  const read = await readJsonLimited(request, BODY_MAX)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  const parsed = parseSupportTicket(read.value)
  if (!parsed.ok) {
    const status = parsed.error === 'spam' ? 429 : parsed.error === 'attachment too large' ? 413 : 400
    return NextResponse.json({ error: parsed.error }, { status })
  }
  const input = parsed.value
  const fingerprint = createHash('sha256')
    .update(`${input.category}\n${input.audience}\n${input.message.toLowerCase()}`)
    .digest('hex')

  const supabase = getServiceSupabase()
  try {
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    const { data: duplicate, error: duplicateError } = await supabase
      .from('support_tickets')
      .select('id')
      .eq('fingerprint', fingerprint)
      .gte('created_at', since)
      .limit(1)
    if (duplicateError) throw duplicateError
    if (duplicate?.length) {
      return NextResponse.json({ error: 'duplicate' }, { status: 429 })
    }

    let attachmentPath: string | null = null
    if (input.attachment) {
      const ext = input.attachment.mime === 'image/png' ? 'png' : input.attachment.mime === 'image/webp' ? 'webp' : 'jpg'
      attachmentPath = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${ext}`
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(attachmentPath, input.attachment.bytes, {
          contentType: input.attachment.mime,
          cacheControl: '0',
          upsert: false,
        })
      if (error) throw error
    }

    const { data, error } = await supabase
      .from('support_tickets')
      .insert({
        category: input.category,
        audience: input.audience,
        locale: input.locale,
        message: input.message,
        contact_email: input.contactEmail,
        attachment_path: attachmentPath,
        attachment_mime: input.attachment?.mime ?? null,
        attachment_size: input.attachment?.bytes.byteLength ?? null,
        fingerprint,
      })
      .select('reference, status, created_at')
      .single()
    if (error) {
      if (attachmentPath) await supabase.storage.from(BUCKET).remove([attachmentPath]).catch(() => {})
      throw error
    }
    return NextResponse.json(
      { ok: true, reference: data.reference, status: data.status, createdAt: data.created_at },
      { status: 201, headers: { 'cache-control': 'no-store' } },
    )
  } catch (e) {
    safeLog('error', 'api/support-ticket', e)
    const missing =
      typeof e === 'object' && e !== null && 'code' in e &&
      ((e as { code?: string }).code === 'PGRST205' || (e as { code?: string }).code === '42P01')
    return NextResponse.json(
      { error: missing ? 'unavailable' : 'internal error' },
      { status: missing ? 503 : 500 },
    )
  }
}
