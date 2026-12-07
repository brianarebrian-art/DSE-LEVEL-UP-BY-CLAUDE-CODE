import 'server-only'
import Stripe from 'stripe'

export { MOCK_EXAM_PRODUCTS, getProductByCode, isConfiguredProductCode, validateCompletedCheckout } from './catalog'
export type { MockExamProduct, MockExamProductCode } from './catalog'
export type StripeMode = 'test' | 'live'

export type StripeConfigResult =
  | { ok: true; stripe: Stripe; mode: StripeMode }
  | { ok: false; error: 'stripe_not_configured' | 'stripe_mode_invalid' | 'stripe_key_mode_mismatch' }

export function getStripeConfig(env: NodeJS.ProcessEnv = process.env): StripeConfigResult {
  const key = env.STRIPE_SECRET_KEY
  const rawMode = env.STRIPE_MODE ?? 'test'
  if (!key) return { ok: false, error: 'stripe_not_configured' }
  if (rawMode !== 'test' && rawMode !== 'live') return { ok: false, error: 'stripe_mode_invalid' }
  const mode = rawMode as StripeMode
  if ((mode === 'test' && !key.startsWith('sk_test_')) || (mode === 'live' && !key.startsWith('sk_live_'))) {
    return { ok: false, error: 'stripe_key_mode_mismatch' }
  }
  return { ok: true, stripe: new Stripe(key), mode }
}
