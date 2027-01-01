import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { readRawBodyLimited } from '@/lib/api/readJson'
import { getProductByCode, getStripeConfig, validateCompletedCheckout } from '@/lib/mockExam/stripe'
import { safeLog } from '@/lib/safeLog'
import { getServiceSupabase } from '@/utils/supabase/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const MAX_WEBHOOK_BYTES = 512 * 1024
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const EVENT_STALE_MS = 2 * 60 * 1000

type ClaimResult = { claimed: true } | { claimed: false; reason: 'processed' | 'busy' }

async function claimEvent(eventId: string, eventType: string): Promise<ClaimResult> {
  const supabase = getServiceSupabase()
  const now = new Date().toISOString()
  const { error: insertError } = await supabase.from('mock_exam_stripe_events').insert({
    stripe_event_id: eventId,
    event_type: eventType,
    status: 'processing',
    attempt_count: 1,
    updated_at: now,
  })
  if (!insertError) return { claimed: true }
  if (insertError.code !== '23505') throw new Error(`stripe_event_insert:${insertError.code ?? 'unknown'}`)

  const { data: existing, error: readError } = await supabase
    .from('mock_exam_stripe_events')
    .select('status,attempt_count,updated_at')
    .eq('stripe_event_id', eventId)
    .maybeSingle()
  if (readError || !existing) throw new Error(`stripe_event_read:${readError?.code ?? 'missing'}`)
  if (existing.status === 'processed') return { claimed: false, reason: 'processed' }
  if (existing.status === 'processing' && Date.now() - Date.parse(existing.updated_at) < EVENT_STALE_MS) {
    return { claimed: false, reason: 'busy' }
  }

  const { data: reclaimed, error: reclaimError } = await supabase
    .from('mock_exam_stripe_events')
    .update({ status: 'processing', attempt_count: existing.attempt_count + 1, last_error_code: null, updated_at: now })
    .eq('stripe_event_id', eventId)
    .eq('status', existing.status)
    .eq('updated_at', existing.updated_at)
    .select('stripe_event_id')
    .maybeSingle()
  if (reclaimError) throw new Error(`stripe_event_reclaim:${reclaimError.code ?? 'unknown'}`)
  return reclaimed ? { claimed: true } : { claimed: false, reason: 'busy' }
}

async function markEvent(eventId: string, status: 'processed' | 'failed', errorCode?: string) {
  const values = status === 'processed'
    ? { status, processed_at: new Date().toISOString(), updated_at: new Date().toISOString(), last_error_code: null }
    : { status, updated_at: new Date().toISOString(), last_error_code: errorCode ?? 'processing_failed' }
  const { error } = await getServiceSupabase()
    .from('mock_exam_stripe_events')
    .update(values)
    .eq('stripe_event_id', eventId)
    .eq('status', 'processing')
  if (error) throw new Error(`stripe_event_mark:${error.code ?? 'unknown'}`)
}

async function recordPaidPurchase(session: Stripe.Checkout.Session, product: NonNullable<ReturnType<typeof getProductByCode>>) {
  const ownerId = session.metadata?.user_id
  if (!ownerId || !UUID.test(ownerId) || session.client_reference_id !== ownerId) {
    throw new Error('checkout_owner_mismatch')
  }
  if (session.metadata?.product_type !== product.productType) throw new Error('checkout_product_type_mismatch')

  const supabase = getServiceSupabase()
  const { data: subject, error: subjectError } = await supabase
    .from('mock_exam_subjects')
    .select('id')
    .eq('code', product.subjectCode)
    .maybeSingle()
  if (subjectError || !subject) throw new Error(`checkout_subject_unavailable:${subjectError?.code ?? 'missing'}`)

  const paymentIntentId = typeof session.payment_intent === 'string'
    ? session.payment_intent
    : session.payment_intent?.id ?? null
  const { data: existing, error: readError } = await supabase
    .from('mock_exam_purchases')
    .select('id,user_id,product_type,subject_id,paper_code,package_code,amount_paid,currency,status,credits_remaining')
    .eq('stripe_checkout_session_id', session.id)
    .maybeSingle()
  if (readError) throw new Error(`checkout_purchase_read:${readError.code ?? 'unknown'}`)

  if (existing) {
    const purchaseMatches = existing.user_id === ownerId
      && existing.product_type === product.productType
      && existing.subject_id === subject.id
      && existing.paper_code === product.paperCode
      && existing.package_code === product.packageCode
      && existing.amount_paid === product.amountHkd
      && existing.currency === 'hkd'
    if (!purchaseMatches) throw new Error('checkout_purchase_mismatch')
    if (existing.status === 'paid') return
    if (existing.status !== 'pending') throw new Error('checkout_purchase_not_pending')
    const { error: updateError } = await supabase.from('mock_exam_purchases').update({
      status: 'paid',
      credits_remaining: product.credits,
      stripe_payment_intent_id: paymentIntentId,
    }).eq('id', existing.id).eq('status', 'pending')
    if (updateError) throw new Error(`checkout_purchase_update:${updateError.code ?? 'unknown'}`)
    return
  }

  const { error: insertError } = await supabase.from('mock_exam_purchases').insert({
    user_id: ownerId,
    product_type: product.productType,
    subject_id: subject.id,
    paper_code: product.paperCode,
    package_code: product.packageCode,
    stripe_checkout_session_id: session.id,
    idempotency_key: `webhook:${session.id}`,
    stripe_payment_intent_id: paymentIntentId,
    amount_paid: product.amountHkd,
    currency: 'hkd',
    status: 'paid',
    credits_remaining: product.credits,
  })
  if (insertError) throw new Error(`checkout_purchase_insert:${insertError.code ?? 'unknown'}`)
}

export async function POST(request: Request) {
  const stripeConfig = getStripeConfig()
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripeConfig.ok || !webhookSecret) return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 })

  const signature = request.headers.get('stripe-signature')
  if (!signature) return NextResponse.json({ error: 'missing_signature' }, { status: 400 })
  const rawBody = await readRawBodyLimited(request, MAX_WEBHOOK_BYTES)
  if (!rawBody.ok) return NextResponse.json({ error: 'invalid_webhook_body' }, { status: rawBody.status })

  let event: Stripe.Event
  try {
    event = stripeConfig.stripe.webhooks.constructEvent(Buffer.from(rawBody.value), signature, webhookSecret)
  } catch {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 })
  }
  if (event.livemode !== (stripeConfig.mode === 'live')) {
    return NextResponse.json({ error: 'stripe_mode_mismatch' }, { status: 400 })
  }

  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true, ignored: true })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const product = getProductByCode(session.metadata?.product_code)
  if (!product || !validateCompletedCheckout(session, product)) {
    safeLog('warn', 'mock-exam Stripe checkout rejected', { code: 'invalid_completed_checkout', eventId: event.id })
    return NextResponse.json({ error: 'invalid_completed_checkout' }, { status: 400 })
  }

  try {
    const claim = await claimEvent(event.id, event.type)
    if (!claim.claimed && claim.reason === 'processed') return NextResponse.json({ received: true, duplicate: true })
    if (!claim.claimed) return NextResponse.json({ error: 'event_processing' }, { status: 409 })

    await recordPaidPurchase(session, product)
    await markEvent(event.id, 'processed')
    return NextResponse.json({ received: true })
  } catch (error) {
    try {
      await markEvent(event.id, 'failed', 'processing_failed')
    } catch (markError) {
      safeLog('error', 'mock-exam Stripe event state update failed', markError)
    }
    safeLog('error', 'mock-exam Stripe webhook processing failed', error)
    return NextResponse.json({ error: 'webhook_processing_failed' }, { status: 500 })
  }
}
