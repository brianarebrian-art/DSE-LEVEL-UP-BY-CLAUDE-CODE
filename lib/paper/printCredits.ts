import 'server-only'
import { createHash } from 'node:crypto'
import type Stripe from 'stripe'
import { getStripeConfig, type StripeMode } from '@/lib/mockExam/stripe'
import { getServiceSupabase } from '@/utils/supabase/server'
import {
  validatePrintCheckout,
  refundTargetPapers,
  type PrintProduct,
} from './printAccess'

// 列印練習卷額度（server-only）。
//
// 儲存：Supabase print_paper_credits + print_paper_ledger
// （supabase/migrations/0027_print_paper_credits.sql），一律經
// service role RPC 原子操作；anon / authenticated 零權限。
//
// Stripe 未接通（STRIPE_SECRET_KEY 未設定／模式唔啱）時 configured=false，
// 閘唔生效、列印維持免費，唔鎖現有用戶。密鑰只讀 env，唔入 repo。

export interface PrintPaywallStatus {
  configured: boolean
  mode: StripeMode | null
}

export function getPrintPaywallStatus(): PrintPaywallStatus {
  const config = getStripeConfig()
  return config.ok
    ? { configured: true, mode: config.mode }
    : { configured: false, mode: null }
}

export function getPrintStripe() {
  return getStripeConfig()
}

/** 沙盒 price id 為預設；正式環境以 env 覆寫（live price 要另建）。 */
export function printPriceId(product: PrintProduct): string {
  return process.env[product.priceEnvVar] || product.sandboxPriceId
}

export interface PrintCreditState {
  trialUsed: boolean
  credits: number
}

export async function readPrintCredits(userId: string): Promise<PrintCreditState> {
  const { data, error } = await getServiceSupabase()
    .from('print_paper_credits')
    .select('trial_used,credits')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new Error(`print_credits_read:${error.code ?? 'unknown'}`)
  return { trialUsed: data?.trial_used ?? false, credits: data?.credits ?? 0 }
}

/** 卷號擁有權：該帳戶曾為同一規格扣試用／額度（ledger 有 build key）。 */
export async function hasPaperOwnership(
  userId: string,
  specFingerprints: string[],
): Promise<boolean> {
  const keys = [...new Set(specFingerprints)].map(
    (fp) => `build:${userId}:${createHash('sha256').update(fp).digest('hex')}`,
  )
  if (keys.length === 0) return false
  const { data, error } = await getServiceSupabase()
    .from('print_paper_ledger')
    .select('id')
    .eq('user_id', userId)
    .in('idempotency_key', keys)
    .limit(1)
  if (error) throw new Error(`print_ownership_read:${error.code ?? 'unknown'}`)
  return (data?.length ?? 0) > 0
}

export type ConsumeResult =
  | { ok: true; source: 'trial' | 'credit'; duplicate: boolean; creditsRemaining: number }
  | { ok: false; reason: 'no_credit' | 'key_conflict' }

/**
 * 原子扣一份（先試用後額度）。idempotency key 綁試卷規格 hash：
 * 同一份卷重試／重印唔重扣，換規格就係新一份、照扣。
 */
export async function consumePrintPaper(
  userId: string,
  specFingerprint: string,
): Promise<ConsumeResult> {
  const key = `build:${userId}:${createHash('sha256').update(specFingerprint).digest('hex')}`
  const { data, error } = await getServiceSupabase().rpc('consume_print_paper', {
    p_user: userId,
    p_key: key,
  })
  if (error) throw new Error(`print_consume:${error.code ?? 'unknown'}`)
  const result = data as {
    ok: boolean
    reason?: string
    source?: string
    duplicate?: boolean
    credits_remaining?: number
  }
  if (!result.ok) {
    return { ok: false, reason: result.reason === 'key_conflict' ? 'key_conflict' : 'no_credit' }
  }
  return {
    ok: true,
    source: result.source === 'trial' ? 'trial' : 'credit',
    duplicate: result.duplicate === true,
    creditsRemaining: result.credits_remaining ?? 0,
  }
}

/**
 * 付款成功加額（webhook 同回跳核實共用）。session id 做唯一鍵，
 * 兩條路同時到都只加一次。核實唔過回 null，唔加額。
 */
export async function grantFromCheckoutSession(
  session: Stripe.Checkout.Session,
): Promise<{ papers: number; duplicate: boolean; creditsRemaining: number } | null> {
  const valid = validatePrintCheckout(session)
  if (!valid) return null
  const paymentIntentId =
    typeof session.payment_intent === 'string'
      ? session.payment_intent
      : session.payment_intent?.id ?? null
  const { data, error } = await getServiceSupabase().rpc('grant_print_papers', {
    p_user: valid.userId,
    p_papers: valid.product.papers,
    p_key: `grant:${session.id}`,
    p_session: session.id,
    p_payment_intent: paymentIntentId,
    p_amount_cents: valid.product.amountHkdCents,
  })
  if (error) throw new Error(`print_grant:${error.code ?? 'unknown'}`)
  const result = data as { ok: boolean; duplicate?: boolean; credits_remaining?: number }
  if (!result.ok) throw new Error('print_grant_rejected')
  return {
    papers: valid.product.papers,
    duplicate: result.duplicate === true,
    creditsRemaining: result.credits_remaining ?? 0,
  }
}

/**
 * 退款扣回未用額度（charge.refunded）。按退款比例計應扣總數，
 * RPC 只扣尚餘額度、唔追討已用嘅卷；refund id 做唯一鍵防重扣。
 * 搵唔到對應 grant（例如唔係列印卷嘅 charge）回 null，唔當錯誤。
 */
export async function refundFromCharge(
  charge: Stripe.Charge,
): Promise<{ deducted: number; duplicate: boolean } | 'pending' | null> {
  const paymentIntentId =
    typeof charge.payment_intent === 'string'
      ? charge.payment_intent
      : charge.payment_intent?.id ?? null
  if (!paymentIntentId) return null

  const supabase = getServiceSupabase()
  const { data: grant, error } = await supabase
    .from('print_paper_ledger')
    .select('delta')
    .eq('stripe_payment_intent_id', paymentIntentId)
    .eq('kind', 'grant')
    .order('id', { ascending: true })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`print_refund_read:${error.code ?? 'unknown'}`)
  if (!grant) {
    // 事件亂序：charge.refunded 可能先於 checkout.session.completed 到。
    // 金額同幣種吻合列印卷產品時當 pending，webhook 回 500 等 Stripe
    // 重送，grant 入帳後再對銷；唔好 ack 吞掉。其他 charge 先忽略。
    const looksLikePrint =
      charge.currency === 'hkd' && (charge.amount === 1200 || charge.amount === 7900 || charge.amount === 5900)
    return looksLikePrint ? 'pending' : null
  }

  const target = refundTargetPapers(grant.delta, charge.amount, charge.amount_refunded)
  if (target < 1) return { deducted: 0, duplicate: false }

  const latestRefundId = charge.refunds?.data?.[0]?.id
  const key = latestRefundId
    ? `refund:${latestRefundId}`
    : `refund:${charge.id}:${charge.amount_refunded}`
  const { data, error: rpcError } = await supabase.rpc('refund_print_papers', {
    p_payment_intent: paymentIntentId,
    p_key: key,
    p_target_revoked: target,
  })
  if (rpcError) throw new Error(`print_refund:${rpcError.code ?? 'unknown'}`)
  const result = data as { ok: boolean; deducted?: number; duplicate?: boolean }
  if (!result.ok) return null
  return { deducted: result.deducted ?? 0, duplicate: result.duplicate === true }
}

export async function hasChristmasPackGrant(userId: string): Promise<boolean> {
  const { data, error } = await getServiceSupabase().from('print_paper_ledger').select('id').eq('user_id', userId).eq('kind','grant').eq('amount_hkd_cents',5900).limit(1)
  if (error) throw new Error(`print_christmas_read:${error.code ?? 'unknown'}`)
  return (data?.length ?? 0) > 0
}
