// 推薦獎勵碼純規則（無 server 依賴，可獨立測試）。
export const REFERRAL_REWARD_PAPERS = 5
export const REFERRAL_WINDOW_HOURS = 48
export const REFERRAL_CODE_CAP = 20

export function normalizeReferralCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const code = raw.trim().toUpperCase()
  return /^[A-Z2-9]{8}$/.test(code) ? code : null
}

export function referralWindowOpen(
  accountCreatedAt: string | undefined,
  now: number = Date.now(),
): boolean {
  if (!accountCreatedAt) return false
  const created = Date.parse(accountCreatedAt)
  if (Number.isNaN(created)) return false
  return now - created <= REFERRAL_WINDOW_HOURS * 60 * 60 * 1000
}
