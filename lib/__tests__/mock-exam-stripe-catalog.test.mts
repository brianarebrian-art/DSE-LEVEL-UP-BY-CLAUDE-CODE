import test from 'node:test'
import assert from 'node:assert/strict'
import type Stripe from 'stripe'
import { getProductByCode, isConfiguredProductCode, MOCK_EXAM_PRODUCTS, validateCompletedCheckout } from '../mockExam/catalog'

test('HKD 價格以 Stripe 最小貨幣單位設定，金額和卷數與核准商品表一致', () => {
  assert.deepEqual(
    Object.values(MOCK_EXAM_PRODUCTS).map(({ code, amountHkd, credits }) => [code, amountHkd, credits]),
    [
      ['math_core_p2_single', 5800, 1],
      ['math_package_3', 15800, 3],
      ['math_package_5', 24800, 5],
      ['math_package_8', 36800, 8],
    ],
  )
  for (const product of Object.values(MOCK_EXAM_PRODUCTS)) {
    assert.match(product.description, /非官方模擬練習/)
  }
})

test('只接受固定 catalog SKU，不把使用者輸入當作價格或 metadata', () => {
  assert.equal(isConfiguredProductCode('math_core_p2_single'), true)
  assert.equal(isConfiguredProductCode('__proto__'), false)
  assert.equal(isConfiguredProductCode('math_core_p2_single&amount=1'), false)
  assert.equal(getProductByCode('unknown'), null)
})

test('webhook 僅接受已付款、HKD、金額與 SKU metadata 完全一致的 checkout session', () => {
  const product = MOCK_EXAM_PRODUCTS.math_core_p2_single
  const session = {
    mode: 'payment',
    payment_status: 'paid',
    currency: 'hkd',
    amount_total: 5800,
    metadata: { product_code: product.code, subject_code: product.subjectCode },
  } as unknown as Stripe.Checkout.Session
  assert.equal(validateCompletedCheckout(session, product), true)
  assert.equal(validateCompletedCheckout({ ...session, amount_total: 5799 }, product), false)
  assert.equal(validateCompletedCheckout({ ...session, currency: 'usd' }, product), false)
  assert.equal(validateCompletedCheckout({ ...session, payment_status: 'unpaid' }, product), false)
  assert.equal(validateCompletedCheckout({ ...session, metadata: { ...session.metadata, product_code: 'unknown' } }, product), false)
})
