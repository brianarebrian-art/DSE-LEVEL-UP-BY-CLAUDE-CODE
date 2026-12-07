import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import { getProductByCode, getStripeConfig, isConfiguredProductCode } from '@/lib/mockExam/stripe'
import { safeLog } from '@/lib/safeLog'
import { SITE_ORIGIN } from '@/lib/site'
import { getServiceSupabase } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const REQUEST_KEY = /^[A-Za-z0-9._:-]{12,100}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'invalid_origin' }, { status: 403 })
  const user = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })

  const read = await readJsonLimited<{ productCode?: unknown; idempotencyKey?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  if (!isConfiguredProductCode(read.value?.productCode)) {
    return NextResponse.json({ error: 'invalid_product' }, { status: 400 })
  }
  if (typeof read.value.idempotencyKey !== 'string' || !REQUEST_KEY.test(read.value.idempotencyKey)) {
    return NextResponse.json({ error: 'invalid_idempotency_key' }, { status: 400 })
  }
  if (!UUID.test(user.id)) return NextResponse.json({ error: 'invalid_account' }, { status: 403 })

  const product = getProductByCode(read.value.productCode)
  if (!product) return NextResponse.json({ error: 'invalid_product' }, { status: 400 })
  const stripeConfig = getStripeConfig()
  if (!stripeConfig.ok) return NextResponse.json({ error: stripeConfig.error }, { status: 503 })

  const supabase = getServiceSupabase()
  try {
    const { data: subject, error: subjectError } = await supabase
      .from('mock_exam_subjects')
      .select('id,is_active')
      .eq('code', product.subjectCode)
      .maybeSingle()
    if (subjectError) throw new Error('subject_lookup_failed')
    if (!subject?.is_active) return NextResponse.json({ error: 'product_unavailable' }, { status: 409 })

    if (product.paperCode) {
      const { data: paper, error: paperError } = await supabase
        .from('mock_exam_papers')
        .select('id,is_active')
        .eq('paper_code', product.paperCode)
        .eq('subject_id', subject.id)
        .maybeSingle()
      if (paperError) throw new Error('paper_lookup_failed')
      if (!paper?.is_active) return NextResponse.json({ error: 'product_unavailable' }, { status: 409 })
    }

    const idempotencyKey = `${product.code}:${read.value.idempotencyKey}`
    const session = await stripeConfig.stripe.checkout.sessions.create({
      mode: 'payment',
      allowed_payment_method_types: ['card'],
      client_reference_id: user.id,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'hkd',
          unit_amount: product.amountHkd,
          product_data: {
            name: product.name,
            description: product.description,
            metadata: { product_code: product.code, subject_code: product.subjectCode },
          },
        },
      }],
      metadata: {
        product_code: product.code,
        subject_code: product.subjectCode,
        product_type: product.productType,
        user_id: user.id,
      },
      success_url: `${SITE_ORIGIN}/credits?checkout=complete`,
      cancel_url: `${SITE_ORIGIN}/credits?checkout=cancelled`,
      locale: 'zh-HK',
    }, {
      idempotencyKey: `mock-exam-checkout:${user.id}:${idempotencyKey}`,
    })

    if (!session.url) throw new Error('checkout_url_missing')
    const { error: purchaseError } = await supabase.from('mock_exam_purchases').upsert({
      user_id: user.id,
      product_type: product.productType,
      subject_id: subject.id,
      paper_code: product.paperCode,
      package_code: product.packageCode,
      stripe_checkout_session_id: session.id,
      idempotency_key: idempotencyKey,
      amount_paid: product.amountHkd,
      currency: 'hkd',
      status: 'pending',
      credits_remaining: 0,
    }, { onConflict: 'stripe_checkout_session_id', ignoreDuplicates: true })

    if (purchaseError) {
      safeLog('error', 'mock-exam checkout purchase insert', { code: purchaseError.code })
      return NextResponse.json({ error: 'purchase_record_unavailable' }, { status: 503 })
    }

    return NextResponse.json({
      checkoutUrl: session.url,
      mode: stripeConfig.mode,
      feeDisclosure: 'Stripe 手續費由商戶承擔；顯示價格為學生應付總額。',
    }, { headers: { 'cache-control': 'no-store' } })
  } catch (error) {
    safeLog('error', 'mock-exam checkout failed', error)
    return NextResponse.json({ error: 'checkout_unavailable' }, { status: 503 })
  }
}
