import { NextResponse } from 'next/server'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import {
  REFERRAL_CODE_CAP,
  REFERRAL_REWARD_PAPERS,
  REFERRAL_WINDOW_HOURS,
  normalizeReferralCode,
  readReferralState,
  redeemReferralCode,
  referralWindowOpen,
} from '@/lib/paper/referral'
import { safeLog } from '@/lib/safeLog'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { checkCatalogRateLimit } from '@/lib/practice/antiCheat'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * GET /api/paper/referral — 自己專屬推薦碼同兌換狀態。
 * POST /api/paper/referral { code } — 新帳戶 48 小時內兌換，
 * 邀請人同受邀者各 +5 份列印卷額度。
 */
export async function GET() {
  const user = await getAuthUser()
  if (!user) {
    return NextResponse.json(
      { loggedIn: false, reward: REFERRAL_REWARD_PAPERS },
      { headers: { 'cache-control': 'no-store' } },
    )
  }
  try {
    const state = await readReferralState(user.id)
    return NextResponse.json(
      {
        loggedIn: true,
        code: state.code,
        redeemed: state.redeemed,
        referralCount: state.referralCount,
        cap: REFERRAL_CODE_CAP,
        reward: REFERRAL_REWARD_PAPERS,
        windowHours: REFERRAL_WINDOW_HOURS,
        canRedeem: !state.redeemed && referralWindowOpen(user.created_at),
      },
      { headers: { 'cache-control': 'no-store' } },
    )
  } catch (error) {
    safeLog('error', 'referral state read failed', error)
    return NextResponse.json({ error: 'referral_unavailable' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'invalid_origin' }, { status: 403 })
  }
  const user = await getAuthUser()
  if (!user) return NextResponse.json({ error: 'login_required' }, { status: 401 })
  const rate = checkCatalogRateLimit(`referral:${user.id}`, Date.now(), 10)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rate.retryAfterSeconds },
      { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }
  const read = await readJsonLimited<{ code?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: 'invalid_body' }, { status: read.status })
  const code = normalizeReferralCode(read.value?.code)
  if (!code) return NextResponse.json({ error: 'invalid_code' }, { status: 400 })
  try {
    const result = await redeemReferralCode(user.id, user.created_at, code)
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 })
    }
    return NextResponse.json({
      ok: true,
      reward: result.reward,
      creditsRemaining: result.creditsRemaining,
    })
  } catch (error) {
    safeLog('error', 'referral redeem failed', error)
    return NextResponse.json({ error: 'referral_unavailable' }, { status: 503 })
  }
}
