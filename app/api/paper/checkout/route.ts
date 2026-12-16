import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import { effectivePrintProduct, getPrintProduct } from '@/lib/paper/printAccess'
import { getPrintStripe, hasChristmasPackGrant } from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'
import { SITE_ORIGIN } from '@/lib/site'
import { guardianConsentMetadata } from '@/lib/guardianConsent'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/**
 * POST /api/paper/checkout { product: 'single' | 'pack', guardianConsent: true }
 * 建立 Stripe Checkout session。
 * 預設用 inline price_data（金額由 PRINT_PRODUCTS 決定），唔依賴
 * 預建 price id：price id 綁死建立嗰個 Stripe 帳戶，沙盒帳戶同
 * 主帳戶 test mode 係兩個帳戶，跨帳戶用 price id 會建立失敗。
 * 如 env 明確設定 STRIPE_PRICE_PRINT_SINGLE/PACK，先用嗰個 price。
 * Stripe 未接通回 503 stripe_not_configured，介面顯示即將推出，唔扮接通。
 */
export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'invalid_origin' }, { status: 403 })
  const user = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'login_required' }, { status: 401 })
  if (!UUID.test(user.id)) return NextResponse.json({ error: 'invalid_account' }, { status: 403 })

  const read = await readJsonLimited<{ product?: unknown; guardianConsent?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  // 未滿 18 歲家長付款確認：冇勾選聲明唔可以建立付款 session。
  // 只驗 boolean；同意紀錄只存版本＋時間入 Stripe metadata，唔收集年齡。
  if (read.value?.guardianConsent !== true) {
    return NextResponse.json({ error: 'guardian_consent_required' }, { status: 400 })
  }
  const baseProduct = getPrintProduct(read.value?.product)
  if (!baseProduct) return NextResponse.json({ error: 'invalid_product' }, { status: 400 })
  let christmasRedeemed = false
  if (baseProduct.code === 'pack') { try { christmasRedeemed = await hasChristmasPackGrant(user.id) } catch { return NextResponse.json({ error: 'checkout_unavailable' }, { status: 503 }) } }
  const product = effectivePrintProduct(baseProduct.code, Date.now(), christmasRedeemed)

  const stripeConfig = getPrintStripe()
  if (!stripeConfig.ok) {
    return NextResponse.json({ error: 'stripe_not_configured' }, { status: 503 })
  }

  const envPriceId = product.christmas ? process.env.STRIPE_PRICE_PRINT_PACK_CHRISTMAS : process.env[product.priceEnvVar]
  if (envPriceId) {
    // env price 金額／幣種唔啱會「收咗錢、唔加額」：建 session 前先核對，
    // 唔啱回 503 唔俾人俾錢。金額只認 PRINT_PRODUCTS（1200／7900）。
    try {
      const price = await stripeConfig.stripe.prices.retrieve(envPriceId)
      if (
        price.active !== true ||
        price.currency !== 'hkd' ||
        price.unit_amount !== product.amountHkdCents ||
        price.type !== 'one_time'
      ) {
        safeLog('warn', 'print checkout env price mismatch', { code: product.code })
        return NextResponse.json({ error: 'checkout_price_misconfigured' }, { status: 503 })
      }
    } catch (error) {
      safeLog('error', 'print checkout price check failed', error)
      return NextResponse.json({ error: 'checkout_unavailable' }, { status: 503 })
    }
  }
  const lineItem = envPriceId
    ? { quantity: 1, price: envPriceId }
    : {
        quantity: 1,
        price_data: {
          currency: 'hkd',
          unit_amount: product.amountHkdCents,
          product_data: {
            name:
              product.code === 'pack'
                ? 'DSE Level Up 列印練習卷套裝 10份'
                : 'DSE Level Up 列印練習卷單份',
            description: '模擬練習材料，並非香港考試及評核局（考評局）試卷。',
          },
        },
      }

  try {
    const session = await stripeConfig.stripe.checkout.sessions.create({
      mode: 'payment',
      // 帳戶預設開 Managed Payments，同 allowed_payment_method_types 衝突，
      // Stripe 會拒絕建 session（runtime log 實證）。明確停用，維持 card-only。
      managed_payments: { enabled: false },
      allowed_payment_method_types: ['card'],
      client_reference_id: user.id,
      customer_email: user.email ?? undefined,
      line_items: [lineItem],
      metadata: {
        ...guardianConsentMetadata(),
        kind: 'print_paper',
        product_code: product.code,
        papers: String(product.papers),
        ...(product.christmas ? { offer: 'christmas_2026' } : {}),
        user_id: user.id,
      },
      payment_intent_data: { metadata: { ...guardianConsentMetadata(), kind: 'print_paper', product_code: product.code, user_id: user.id } },
      success_url: `${SITE_ORIGIN}/paper-warrior?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_ORIGIN}/paper-warrior?checkout=cancelled`,
      locale: 'zh-HK',
      // cast：舊版 SDK 型別可能未有 managed_payments，runtime 會照傳俾 Stripe。
    } as Parameters<typeof stripeConfig.stripe.checkout.sessions.create>[0])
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
