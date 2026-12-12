// 推薦獎勵碼純規則：碼格式、48 小時兌換窗、獎勵同上限常數。
import { test } from 'node:test'
import assert from 'node:assert/strict'

const mod: any = await import('../paper/referralRules.ts')
const {
  normalizeReferralCode,
  referralWindowOpen,
  REFERRAL_REWARD_PAPERS,
  REFERRAL_WINDOW_HOURS,
  REFERRAL_CODE_CAP,
} = mod.default ?? mod

test('reward 5 each way, 48h window, cap 20', () => {
  assert.equal(REFERRAL_REWARD_PAPERS, 5)
  assert.equal(REFERRAL_WINDOW_HOURS, 48)
  assert.equal(REFERRAL_CODE_CAP, 20)
})

test('code normalization: 8 chars A-Z2-9, case-insensitive', () => {
  assert.equal(normalizeReferralCode(' abcd2345 '), 'ABCD2345')
  assert.equal(normalizeReferralCode('ABCD234'), null)
  assert.equal(normalizeReferralCode('ABCD23456'), null)
  assert.equal(normalizeReferralCode('ABCD2301'), null)
  assert.equal(normalizeReferralCode(12345678), null)
  assert.equal(normalizeReferralCode(null), null)
})

test('window: within 48h of signup only', () => {
  const now = Date.parse('2026-12-13T00:00:00Z')
  assert.equal(referralWindowOpen('2026-12-12T01:00:00Z', now), true)
  assert.equal(referralWindowOpen('2026-12-11T00:00:00Z', now), true)
  assert.equal(referralWindowOpen('2026-12-10T23:59:59Z', now), false)
  assert.equal(referralWindowOpen(undefined, now), false)
  assert.equal(referralWindowOpen('not-a-date', now), false)
})
