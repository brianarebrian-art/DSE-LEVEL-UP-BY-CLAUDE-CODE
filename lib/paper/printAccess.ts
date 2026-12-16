// 列印練習卷收費閘（Ho 2026-12-12 拍板，Stripe 沙盒先行）。
//
// 規則：
//   - 基本功能維持免費、冇廣告；收費項目係列印練習卷同 2027-01-01 開賣付費筆記。
//   - 每帳戶免費試 1 份；之後單份 HK$12（+1 份額度）或
//     套裝 HK$79（+10 份額度，每份 $7.9）。
//   - 試用同額度綁登入帳戶（Supabase Auth），唔用裝置／cookie 計數：
//     清 cookie 就重置嘅試用唔安全，未登入要先登入先試得。
//   - Stripe 未接通（STRIPE_SECRET_KEY 未設定或模式唔啱）時唔鎖人：
//     列印維持現時免費全開，收費區顯示「即將推出／沙盒未接通」。
//     一旦 env 設定好，閘即時生效——填 env 前要知呢點。
//
// 額度儲存同原子扣減喺 lib/paper/printCredits.ts（server-only）+
// supabase/migrations/0027_print_paper_credits.sql。呢個檔只放純邏輯，
// 方便單元測試同 client 顯示共用產品資料。

export type PrintProductCode = 'single' | 'pack'

export interface PrintProduct {
  code: PrintProductCode
  /** 付款成功加幾多份額度（同時寫入 checkout session metadata.papers）。 */
  papers: number
  amountHkdCents: number
  /** Stripe 沙盒 price id；正式環境用 env 覆寫，唔好改呢度扮接通。 */
  sandboxPriceId: string
  priceEnvVar: 'STRIPE_PRICE_PRINT_SINGLE' | 'STRIPE_PRICE_PRINT_PACK'
}

export const PRINT_PRODUCTS: Readonly<Record<PrintProductCode, PrintProduct>> = {
  single: {
    code: 'single',
    papers: 1,
    amountHkdCents: 1200,
    sandboxPriceId: 'price_1UlmBnHANzDoBuwtwfQRhcva',
    priceEnvVar: 'STRIPE_PRICE_PRINT_SINGLE',
  },
  pack: {
    code: 'pack',
    papers: 10,
    amountHkdCents: 7900,
    sandboxPriceId: 'price_1UlmAxHANzDoBuwtccONMrKE',
    priceEnvVar: 'STRIPE_PRICE_PRINT_PACK',
  },
}

/**
 * P0-1 生成失敗唔扣額：必須先完整生成試卷，成功先至扣試用／額度。
 * generate 拋錯（題庫 500／逾時、組卷、答案洩漏 guard 等）時 charge
 * 根本唔會被呼叫，額度同試用都唔會郁，唔使事後補償入帳。
 * charge 本身以試卷規格 hash 做 idempotency key（見 printCredits.ts）：
 * 扣額成功但回應遺失時，用同一規格重試只會 duplicate、唔重扣，
 * 並攞返同一份卷。前端重試必須沿用同一 seed 先至成立。
 */
export async function generatePaperBeforeCharge<TPaper, TAccess>(deps: {
  generate: () => Promise<TPaper> | TPaper
  charge: () => Promise<TAccess> | TAccess
}): Promise<{ paper: TPaper; access: TAccess }> {
  const paper = await deps.generate()
  const access = await deps.charge()
  return { paper, access }
}

export const CHRISTMAS_PACK_CENTS = 5900
export const CHRISTMAS_START = Date.parse('2026-12-21T00:00:00+08:00')
export const CHRISTMAS_END = Date.parse('2026-12-28T23:59:59+08:00')
export function isChristmasOfferActive(now = Date.now()) { return now >= CHRISTMAS_START && now <= CHRISTMAS_END }
export function effectivePrintProduct(code: PrintProductCode, now = Date.now(), christmasRedeemed = false): PrintProduct & { christmas: boolean } {
  const base = PRINT_PRODUCTS[code]
  const christmas = code === 'pack' && isChristmasOfferActive(now) && !christmasRedeemed
  return { ...base, amountHkdCents: christmas ? CHRISTMAS_PACK_CENTS : base.amountHkdCents, christmas }
}
export function isPrintProductCode(value: unknown): value is PrintProductCode {
  return value === 'single' || value === 'pack'
}

export function getPrintProduct(value: unknown): PrintProduct | null {
  return isPrintProductCode(value) ? PRINT_PRODUCTS[value] : null
}

/** 每帳戶免費試用份數。 */
export const PRINT_FREE_TRIAL_PAPERS = 1

export interface PrintAccessState {
  /** Stripe 已接通（secret key 設定好兼模式吻合）先至收費。 */
  configured: boolean
  loggedIn: boolean
  trialUsed: boolean
  credits: number
}

export type PrintAccessDecision =
  | { allowed: true; source: 'not_configured' | 'trial' | 'credit' }
  | { allowed: false; reason: 'login_required' | 'no_credit' }

/**
 * 純判斷（唔扣額）：實際扣減由 server RPC 原子完成，呢度只決定
 * 介面顯示同閘嘅預判。configured=false 時一律放行，唔鎖現有用戶。
 */
export function decidePrintAccess(state: PrintAccessState): PrintAccessDecision {
  if (!state.configured) return { allowed: true, source: 'not_configured' }
  if (!state.loggedIn) return { allowed: false, reason: 'login_required' }
  if (!state.trialUsed) return { allowed: true, source: 'trial' }
  if (state.credits >= 1) return { allowed: true, source: 'credit' }
  return { allowed: false, reason: 'no_credit' }
}

/**
 * 核實一張已完成 checkout session 係咪真係我哋嘅列印卷付款。
 * webhook 同回跳核實共用；任何一項唔啱都唔加額。
 */
export function validatePrintCheckout(session: {
  mode?: string | null
  payment_status?: string | null
  currency?: string | null
  amount_total?: number | null
  client_reference_id?: string | null
  metadata?: Record<string, string> | null
}): { product: PrintProduct; userId: string } | null {
  const product = getPrintProduct(session.metadata?.product_code)
  if (!product) return null
  const userId = session.metadata?.user_id
  if (!userId || session.client_reference_id !== userId) return null
  if (session.metadata?.kind !== 'print_paper') return null
  if (session.metadata?.papers !== String(product.papers)) return null
  if (session.mode !== 'payment') return null
  if (session.payment_status !== 'paid') return null
  if (session.currency !== 'hkd') return null
  const christmas = product.code === 'pack' && session.metadata?.offer === 'christmas_2026'
  const expected = christmas ? CHRISTMAS_PACK_CENTS : product.amountHkdCents
  if (session.amount_total !== expected) return null
  return { product: { ...product, amountHkdCents: expected }, userId }
}

/**
 * 退款應扣回幾多份（總數，唔係今次增量）：按退款金額比例，
 * 全額退款扣晒購買份數。實際只扣未用額度，喺 RPC 處理。
 */
export function refundTargetPapers(
  grantedPapers: number,
  amountTotalCents: number,
  amountRefundedCents: number,
): number {
  if (grantedPapers < 1 || amountTotalCents < 1 || amountRefundedCents < 1) return 0
  if (amountRefundedCents >= amountTotalCents) return grantedPapers
  return Math.floor((grantedPapers * amountRefundedCents) / amountTotalCents)
}
