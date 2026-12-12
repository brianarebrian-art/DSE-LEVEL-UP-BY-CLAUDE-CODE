import 'server-only'
import { getServiceSupabase } from '@/utils/supabase/server'

// 推薦獎勵碼（server-only）：雙向各送 5 份列印卷額度。
// 每人專屬碼；新帳戶註冊後 48 小時內兌換一次；唔可以自邀；
// 每組碼上限 20 次。原子性同防濫用喺 RPC（migration
// 20261213010000_referral_rewards.sql），呢度只做驗證同轉發。

export {
  REFERRAL_REWARD_PAPERS,
  REFERRAL_WINDOW_HOURS,
  REFERRAL_CODE_CAP,
  normalizeReferralCode,
  referralWindowOpen,
} from './referralRules'
import { REFERRAL_REWARD_PAPERS } from './referralRules'

export interface ReferralState {
  code: string
  redeemed: boolean
  referralCount: number
}

export async function readReferralState(userId: string): Promise<ReferralState> {
  const supabase = getServiceSupabase()
  const { data, error } = await supabase.rpc('get_or_create_referral_code', {
    p_user: userId,
  })
  if (error) throw new Error(`referral_code:${error.code ?? 'unknown'}`)
  const result = data as { ok: boolean; code?: string }
  if (!result.ok || !result.code) throw new Error('referral_code_failed')

  const [redeemedRes, countRes] = await Promise.all([
    supabase
      .from('referral_redemptions')
      .select('redeemer_id')
      .eq('redeemer_id', userId)
      .maybeSingle(),
    supabase
      .from('referral_redemptions')
      .select('redeemer_id', { count: 'exact', head: true })
      .eq('referrer_id', userId),
  ])
  if (redeemedRes.error) throw new Error(`referral_read:${redeemedRes.error.code ?? 'unknown'}`)
  if (countRes.error) throw new Error(`referral_count:${countRes.error.code ?? 'unknown'}`)
  return {
    code: result.code,
    redeemed: Boolean(redeemedRes.data),
    referralCount: countRes.count ?? 0,
  }
}

export type RedeemResult =
  | { ok: true; reward: number; creditsRemaining: number }
  | {
      ok: false
      reason:
        | 'window_expired'
        | 'code_not_found'
        | 'self_referral'
        | 'already_redeemed'
        | 'code_cap_reached'
    }

export async function redeemReferralCode(
  userId: string,
  accountCreatedAt: string | undefined,
  code: string,
): Promise<RedeemResult> {
  const { data, error } = await getServiceSupabase().rpc('redeem_referral_code', {
    p_redeemer: userId,
    p_code: code,
    p_account_created_at: accountCreatedAt ?? null,
  })
  if (error) throw new Error(`referral_redeem:${error.code ?? 'unknown'}`)
  const result = data as {
    ok: boolean
    reason?: string
    reward?: number
    credits_remaining?: number
  }
  if (!result.ok) {
    const reasons = [
      'window_expired',
      'code_not_found',
      'self_referral',
      'already_redeemed',
      'code_cap_reached',
    ] as const
    const reason = reasons.find((r) => r === result.reason) ?? 'code_not_found'
    return { ok: false, reason }
  }
  return {
    ok: true,
    reward: result.reward ?? REFERRAL_REWARD_PAPERS,
    creditsRemaining: result.credits_remaining ?? 0,
  }
}
