import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import { getPrintProduct } from '@/lib/paper/printAccess'
import { getPrintStripe, printPriceId } from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'
import { SITE_ORIGIN } from '@/lib/site'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/**
 * POST /api/paper/checkout { product: 'single' | 'pack' }
 * 建立 Stripe Checkout session（沙盒 price，env 可覆寫）。
 * Stripe 未接通回 503 stripe_not_configured，介面顯示即將推出，唔扮接通。
 */
export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'invalid_origin' }, { status: 403 })
  const user = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'login_required' }, { status: 401 })
  if (!UUID.test(user.id)) return NextResponse.json({ error: 'invalid_account' }, { status: 403 })

  const read = await readJsonLimited<{ product?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  const product = getPrintProduct(read.value?.product)
  if (!product) return NextResponse.json({ error: 'invalid_product' }, { status: 400 })

  const stripeConfig = getPrintStripe()
  if (!stripeConfig.ok) {
    return NextResponse.json({ error: 'stripe_not_configured' }, { status: 503 })
  }

  try {
    const session = await stripeConfig.stripe.checkout.sessions.create({
      mode: 'payment',
      allowed_payment_method_types: ['card'],
      client_reference_id: user.id,
      customer_email: user.email ?? undefined,
      line_items: [{ quantity: 1, price: printPriceId(product) }],
      metadata: {
        kind: 'print_paper',
        product_code: product.code,
        papers: String(product.papers),
        user_id: user.id,
      },
      success_url: `${SITE_ORIGIN}/paper-warrior?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_ORIGIN}/paper-warrior?checkout=cancelled`,
      locale: 'zh-HK',
    })
    if (!session.url) throw new Error('checkout_url_missing')
    return NextResponse.json(
      { checkoutUrl: session.url, mode: stripeConfig.mode },
      { headers: { 'cache-control': 'no-store' } },
    )
  } catch (error) {
    safeLog('error', 'print checkout failed', error)
    return NextResponse.json({ error: 'checkout_unavailable' }, { status: 503 })
  }
}
