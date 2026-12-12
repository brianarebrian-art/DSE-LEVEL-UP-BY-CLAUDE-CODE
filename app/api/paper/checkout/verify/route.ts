import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import { getPrintStripe, grantFromCheckoutSession } from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]+$/

/**
 * POST /api/paper/checkout/verify { sessionId }
 * 付款回跳後向 Stripe 核實 session 先加額（webhook 嘅後備路，
 * 兩邊都以 session id 做唯一鍵，唔會重複加額）。
 */
export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'invalid_origin' }, { status: 403 })
  const user = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'login_required' }, { status: 401 })

  const read = await readJsonLimited<{ sessionId?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  const sessionId = read.value?.sessionId
  if (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId)) {
    return NextResponse.json({ error: 'invalid_session' }, { status: 400 })
  }

  const stripeConfig = getPrintStripe()
  if (!stripeConfig.ok) {
    return NextResponse.json({ error: 'stripe_not_configured' }, { status: 503 })
  }

  try {
    const session = await stripeConfig.stripe.checkout.sessions.retrieve(sessionId)
    if (session.livemode !== (stripeConfig.mode === 'live')) {
      return NextResponse.json({ error: 'stripe_mode_mismatch' }, { status: 400 })
    }
    if (session.metadata?.user_id !== user.id || session.client_reference_id !== user.id) {
      return NextResponse.json({ error: 'checkout_owner_mismatch' }, { status: 403 })
    }
    const granted = await grantFromCheckoutSession(session)
    if (!granted) {
      return NextResponse.json({ error: 'checkout_not_paid' }, { status: 409 })
    }
    return NextResponse.json(
      { ok: true, papers: granted.papers, credits: granted.creditsRemaining },
      { headers: { 'cache-control': 'no-store' } },
    )
  } catch (error) {
    safeLog('error', 'print checkout verify failed', error)
    return NextResponse.json({ error: 'verify_unavailable' }, { status: 503 })
  }
}
