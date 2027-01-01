// D12 家長同意紀錄：只記聲明版本同確認時間，唔記年齡／出生日期。
// 紀錄隨 Stripe checkout／payment metadata 保存，方便退款／爭議核對。
export const GUARDIAN_CONSENT_VERSION = '2026-12-16.v1'
export function guardianConsentMetadata(now = new Date()): Record<string, string> {
  return {
    guardian_consent: 'confirmed',
    guardian_consent_version: GUARDIAN_CONSENT_VERSION,
    guardian_consent_at: now.toISOString(),
  }
}
export const REFUND_WINDOW_DAYS = 14
