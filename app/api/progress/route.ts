import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { CLOUD_PROGRESS_KEYS } from '@/lib/cloudKeys'
import { getSyncUserId } from '@/lib/auth/server'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'
import { hasCurrentPolicyConsent } from '@/lib/privacy/consentServer'

// Per-user, request-time only — never cached or prerendered.
export const dynamic = 'force-dynamic'

const TABLE = 'user_progress'

// Identity = Supabase Auth `auth.users.id` (uuid) via getSyncUserId().
// Never trust a client-supplied user_id. Legacy Google `sub` rows migrate via
// auth_identity_map (see docs/auth + migration 0030) — do not switch the row key back.
async function currentUserId(): Promise<string | null> {
  return getSyncUserId()
}

// Server 端同意閘：讀寫進度之前，核實已同意現行 POLICY_VERSION。
// Client 同意閘 fail-closed 只係唔主動同步；改過嘅 client 可以直接打呢度，
// 所以 server 要自己查（lib/privacy/consentServer，沿用 privacy_consents）。
// 未同意／版本舊／查詢出錯一律 403，唔回傳、唔寫入 —— fail-closed。
// 回傳 null = 已同意，可以繼續；回傳 NextResponse = 拒絕，直接 return。
async function requireCurrentConsent(userId: string): Promise<NextResponse | null> {
  try {
    if (await hasCurrentPolicyConsent(getServiceSupabase(), userId)) return null
  } catch (e) {
    safeLog('error', 'api/progress consent check', e)
  }
  return NextResponse.json({ error: 'privacy consent required' }, { status: 403 })
}

// GET — pull this user's cloud progress (null if they have none yet).
export async function GET() {
  const userId = await currentUserId()
  if (!userId) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  const denied = await requireCurrentConsent(userId)
  if (denied) return denied

  try {
    const supabase = getServiceSupabase()
    const { data, error } = await supabase
      .from(TABLE)
      .select('progress_data, updated_at')
      .eq('user_id', userId) // ownership enforced here (service role bypasses RLS)
      .maybeSingle()
    if (error) throw error
    return NextResponse.json({
      progress: data?.progress_data ?? null,
      updated_at: data?.updated_at ?? null,
    })
  } catch (e) {
    // Never echo the raw error to the client — a Supabase/Postgres message can leak
    // table/column names or constraint details. Log server-side, return a generic body.
    safeLog('error', 'api/progress GET', e)
    return NextResponse.json({ error: 'internal error' }, { status: 500 })
  }
}

// POST — upsert this user's progress snapshot. Body: { progress: <snapshot object> }.
export async function POST(request: Request) {
  const userId = await currentUserId()
  if (!userId) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })
  // 同意閘喺讀 body 之前：未同意連 payload 都唔處理，更加唔會寫入。
  const denied = await requireCurrentConsent(userId)
  if (denied) return denied

  const read = await readJsonLimited<{ progress?: unknown }>(request, BODY_LIMIT.progress)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  const body = read.value
  if (body?.progress == null || typeof body.progress !== 'object' || Array.isArray(body.progress)) {
    return NextResponse.json({ error: 'missing progress object' }, { status: 400 })
  }
  // Server-side allow-list (charter §16.E): only the approved keys are stored, whatever the
  // client sends. The browser already sends only these; this makes the promise hold even for
  // a modified client. updatedAt / syncedAt are bookkeeping the merge needs.
  const allowed = new Set<string>([...CLOUD_PROGRESS_KEYS, 'updatedAt', 'syncedAt'])
  const progress = Object.fromEntries(
    Object.entries(body.progress as Record<string, unknown>).filter(([k]) => allowed.has(k)),
  )

  try {
    const supabase = getServiceSupabase()
    const updated_at = new Date().toISOString()
    const { error } = await supabase
      .from(TABLE)
      .upsert(
        { user_id: userId, progress_data: progress, updated_at },
        { onConflict: 'user_id' },
      )
    if (error) throw error
    return NextResponse.json({ ok: true, updated_at })
  } catch (e) {
    safeLog('error', 'api/progress POST', e)
    return NextResponse.json({ error: 'internal error' }, { status: 500 })
  }
}
