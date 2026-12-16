// 列印練習卷收費閘純邏輯：未接通唔鎖人、試用先行、checkout 核實、退款比例。
import { test } from 'node:test'
import assert from 'node:assert/strict'

const mod: any = await import('../paper/printAccess.ts')
const { decidePrintAccess, validatePrintCheckout, refundTargetPapers, PRINT_PRODUCTS, generatePaperBeforeCharge } =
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

// P0-1 故障注入：生成失敗唔扣額；扣額冪等重試唔重扣。
test('fault injection: generation failure never charges', async () => {
  let credits = 3
  let chargeCalls = 0
  const charge = async () => { chargeCalls++; credits--; return { source: 'credit' } }
  await assert.rejects(
    generatePaperBeforeCharge({
      generate: async () => { throw new Error('supabase_500') },
      charge,
    }),
    /supabase_500/,
  )
  assert.equal(chargeCalls, 0)
  assert.equal(credits, 3)
})

test('fault injection: success charges once; same-spec retry is duplicate, no double charge', async () => {
  let credits = 3
  const ledger = new Set()
  const chargeFor = (key: string) => async () => {
    if (ledger.has(key)) return { source: 'credit', duplicate: true, creditsRemaining: credits }
    ledger.add(key); credits--
    return { source: 'credit', duplicate: false, creditsRemaining: credits }
  }
  const first = await generatePaperBeforeCharge({ generate: async () => ({ items: [1] }), charge: chargeFor('spec-a') })
  assert.equal(first.access.duplicate, false)
  assert.equal(credits, 2)
  // 模擬扣額成功但回應遺失，同一規格（同一 seed）重試
  const retry = await generatePaperBeforeCharge({ generate: async () => ({ items: [1] }), charge: chargeFor('spec-a') })
  assert.equal(retry.access.duplicate, true)
  assert.equal(credits, 2)
  // 換規格係新一份，照扣
  const other = await generatePaperBeforeCharge({ generate: async () => ({ items: [2] }), charge: chargeFor('spec-b') })
  assert.equal(other.access.duplicate, false)
  assert.equal(credits, 1)
})

test('fault injection: leak-guard style failure after build still never charges', async () => {
  let chargeCalls = 0
  await assert.rejects(
    generatePaperBeforeCharge({
      generate: async () => { const paper = { items: [1] }; throw new Error('answer_leak_guard') },
      charge: async () => { chargeCalls++ },
    }),
    /answer_leak_guard/,
  )
  assert.equal(chargeCalls, 0)
})

test('christmas pack HK$59 date gate, limit, webhook validation', () => {
  const { effectivePrintProduct, isChristmasOfferActive } = mod.default ?? mod
  assert.equal(isChristmasOfferActive(Date.parse('2026-12-20T23:59:59+08:00')), false)
  assert.equal(isChristmasOfferActive(Date.parse('2026-12-21T00:00:00+08:00')), true)
  assert.equal(isChristmasOfferActive(Date.parse('2026-12-28T23:59:59+08:00')), true)
  assert.equal(isChristmasOfferActive(Date.parse('2026-12-29T00:00:00+08:00')), false)
  assert.equal(effectivePrintProduct('pack', Date.parse('2026-12-25T12:00:00+08:00'), false).amountHkdCents, 5900)
  assert.equal(effectivePrintProduct('pack', Date.parse('2026-12-25T12:00:00+08:00'), true).amountHkdCents, 7900)
  const xmas = { ...paidPack, amount_total: 5900, metadata: { ...paidPack.metadata, offer: 'christmas_2026' } }
  assert.equal(validatePrintCheckout(xmas)?.product.amountHkdCents, 5900)
  assert.equal(validatePrintCheckout({ ...paidPack, amount_total: 5900 }), null)
})
