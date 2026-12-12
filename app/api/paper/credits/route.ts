import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth/server'
import { PRINT_FREE_TRIAL_PAPERS, PRINT_PRODUCTS } from '@/lib/paper/printAccess'
import { getPrintPaywallStatus, readPrintCredits } from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/paper/credits — 列印卷收費狀態同自己額度。
 * configured=false（Stripe 未接通）時列印維持免費，介面顯示即將推出。
 */
export async function GET() {
  const status = getPrintPaywallStatus()
  const user = await getAuthUser()
  let trialUsed = false
  let credits = 0
  if (user && status.configured) {
    try {
      const state = await readPrintCredits(user.id)
      trialUsed = state.trialUsed
      credits = state.credits
    } catch (error) {
      safeLog('error', 'print credits read failed', error)
      return NextResponse.json({ error: 'print_credits_unavailable' }, { status: 503 })
    }
  }
  return NextResponse.json(
    {
      configured: status.configured,
      mode: status.mode,
      loggedIn: Boolean(user),
      freeTrialPapers: PRINT_FREE_TRIAL_PAPERS,
      trialUsed,
      credits,
      products: Object.values(PRINT_PRODUCTS).map((p) => ({
        code: p.code,
        papers: p.papers,
        amountHkdCents: p.amountHkdCents,
      })),
    },
    { headers: { 'cache-control': 'no-store' } },
  )
}
