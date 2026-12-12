// 列印練習卷收費閘純邏輯：未接通唔鎖人、試用先行、checkout 核實、退款比例。
import { test } from 'node:test'
import assert from 'node:assert/strict'

const mod: any = await import('../paper/printAccess.ts')
const { decidePrintAccess, validatePrintCheckout, refundTargetPapers, PRINT_PRODUCTS } =
  mod.default ?? mod

test('products: single HK$12/+1, pack HK$79/+10', () => {
  assert.equal(PRINT_PRODUCTS.single.amountHkdCents, 1200)
  assert.equal(PRINT_PRODUCTS.single.papers, 1)
  assert.equal(PRINT_PRODUCTS.pack.amountHkdCents, 7900)
  assert.equal(PRINT_PRODUCTS.pack.papers, 10)
})

test('not configured: never locks anyone out', () => {
  assert.deepEqual(
    decidePrintAccess({ configured: false, loggedIn: false, trialUsed: true, credits: 0 }),
    { allowed: true, source: 'not_configured' },
  )
})

test('configured: login required, trial first, then credits', () => {
  assert.deepEqual(
    decidePrintAccess({ configured: true, loggedIn: false, trialUsed: false, credits: 0 }),
    { allowed: false, reason: 'login_required' },
  )
  assert.deepEqual(
    decidePrintAccess({ configured: true, loggedIn: true, trialUsed: false, credits: 0 }),
    { allowed: true, source: 'trial' },
  )
  assert.deepEqual(
    decidePrintAccess({ configured: true, loggedIn: true, trialUsed: true, credits: 3 }),
    { allowed: true, source: 'credit' },
  )
  assert.deepEqual(
    decidePrintAccess({ configured: true, loggedIn: true, trialUsed: true, credits: 0 }),
    { allowed: false, reason: 'no_credit' },
  )
})

const paidPack = {
  mode: 'payment',
  payment_status: 'paid',
  currency: 'hkd',
  amount_total: 7900,
  client_reference_id: 'user-1',
  metadata: { kind: 'print_paper', product_code: 'pack', papers: '10', user_id: 'user-1' },
}

test('validatePrintCheckout accepts a paid pack, rejects tampering', () => {
  assert.equal(validatePrintCheckout(paidPack)?.product.papers, 10)
  assert.equal(validatePrintCheckout({ ...paidPack, amount_total: 1200 }), null)
  assert.equal(validatePrintCheckout({ ...paidPack, payment_status: 'unpaid' }), null)
  assert.equal(
    validatePrintCheckout({ ...paidPack, metadata: { ...paidPack.metadata, papers: '100' } }),
    null,
  )
  assert.equal(validatePrintCheckout({ ...paidPack, client_reference_id: 'user-2' }), null)
  assert.equal(
    validatePrintCheckout({ ...paidPack, metadata: { ...paidPack.metadata, kind: 'other' } }),
    null,
  )
})

test('refundTargetPapers: full refund revokes all, partial pro-rata floor', () => {
  assert.equal(refundTargetPapers(10, 7900, 7900), 10)
  assert.equal(refundTargetPapers(10, 7900, 3950), 5)
  assert.equal(refundTargetPapers(1, 1200, 600), 0)
  assert.equal(refundTargetPapers(10, 7900, 0), 0)
})
