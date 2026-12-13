import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { readRawBodyLimited } from '@/lib/api/readJson'
import {
  getPrintStripe,
  grantFromCheckoutSession,
  refundFromCharge,
} from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const MAX_WEBHOOK_BYTES = 512 * 1024

/**
 * POST /api/stripe/print-paper-webhook
 * 簽名驗證（STRIPE_WEBHOOK_SECRET，只入 Vercel env）。
 *   checkout.session.completed          → 加額（session id 唯一，防重複）
 *   charge.refunded                     → 扣回未用額度（按退款比例）
 *   checkout.session.async_payment_failed
 *   payment_intent.payment_failed       → 唔加額，照 ack
 * 其他事件 ack 忽略。處理失敗回 500 等 Stripe 重送；加額／扣回
 * 本身冪等，重送唔會重複。
 */
export async function POST(request: Request) {
  const stripeConfig = getPrintStripe()
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripeConfig.ok || !webhookSecret) {
    return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 })
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) return NextResponse.json({ error: 'missing_signature' }, { status: 400 })
  const rawBody = await readRawBodyLimited(request, MAX_WEBHOOK_BYTES)
  if (!rawBody.ok) return NextResponse.json({ error: 'invalid_webhook_body' }, { status: rawBody.status })

  let event: Stripe.Event
  try {
    event = stripeConfig.stripe.webhooks.constructEvent(
      Buffer.from(rawBody.value),
      signature,
      webhookSecret,
    )
  } catch {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 })
  }
  if (event.livemode !== (stripeConfig.mode === 'live')) {
    return NextResponse.json({ error: 'stripe_mode_mismatch' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.metadata?.kind !== 'print_paper') {
          return NextResponse.json({ received: true, ignored: true })
        }
        const granted = await grantFromCheckoutSession(session)
        if (!granted) {
          // 永久性驗證失敗（金額／metadata 唔啱）：重送唔會變好，
          // ack 停重送風暴，只留告警 log 俾人手跟進，唔加額。
          safeLog('warn', 'print-paper checkout rejected', { code: 'invalid_completed_checkout' })
          return NextResponse.json({ received: true, ignored: true, reason: 'invalid_completed_checkout' })
        }
        return NextResponse.json({ received: true, duplicate: granted.duplicate })
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge
        const refunded = await refundFromCharge(charge)
        if (refunded === 'pending') {
          // grant 未入帳（事件亂序）：回 500 等 Stripe 重送對銷。
          return NextResponse.json({ error: 'refund_grant_pending' }, { status: 500 })
        }
        return NextResponse.json({
          received: true,
          ignored: refunded === null,
          duplicate: refunded?.duplicate ?? false,
        })
      }
      case 'checkout.session.async_payment_failed':
      case 'payment_intent.payment_failed':
        // 付款失敗唔加額；session 未完成就冇 grant，乜都唔使做。
        return NextResponse.json({ received: true, ignored: true })
      default:
        return NextResponse.json({ received: true, ignored: true })
    }
  } catch (error) {
    safeLog('error', 'print-paper webhook processing failed', error)
    return NextResponse.json({ error: 'webhook_processing_failed' }, { status: 500 })
  }
}
