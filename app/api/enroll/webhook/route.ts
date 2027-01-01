import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Legacy Instagram enrollment webhook: disabled.
 * DSE Level Up does not sell a personalised study plan and does not take
 * payment through DM links. Printable papers are bought only on
 * /paper-warrior through Stripe Checkout.
 */
export async function POST() {
  return NextResponse.json(
    { error: 'enrollment_not_available' },
    { status: 410, headers: { 'cache-control': 'no-store' } },
  )
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')
  const verifyToken = process.env.INSTAGRAM_VERIFY_TOKEN
  if (!verifyToken) {
    return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 })
  }
  if (mode === 'subscribe' && token === verifyToken) {
    return new Response(challenge || 'ok', { status: 200 })
  }
  return NextResponse.json({ error: 'invalid_verify_token' }, { status: 403 })
}
