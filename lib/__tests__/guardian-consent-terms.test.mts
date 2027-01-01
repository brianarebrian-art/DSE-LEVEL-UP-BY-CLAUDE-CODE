// P1 (2026-12-16): under-18 guardian payment confirmation + terms completeness.
// Both checkouts must refuse to create a Stripe session without the ticked
// statement, in both languages, without collecting age/personal data.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

test('guardian consent statement is bilingual and collects no extra data', () => {
  const src = read('components/GuardianConsent.tsx')
  assert.match(src, /我確認我已滿 18 歲；或者我未滿 18 歲，而家長／監護人已同意呢次付款/)
  assert.match(src, /I confirm I am 18 or over, or I am under 18 and my parent or guardian has agreed/)
  assert.match(src, /唔會要求出生日期或年齡/)
  assert.match(src, /do not ask for your date of birth/)
  assert.doesNotMatch(src, /type="date"|dateOfBirth|localStorage/)
})

test('paper checkout: button gated and server refuses without consent', () => {
  const client = read('app/paper-warrior/PaperWarriorClient.tsx')
  assert.match(client, /<GuardianConsent/)
  assert.match(client, /disabled=\{buying !== null \|\| !guardianConsent/)
  assert.match(client, /guardianConsent: true/)
  const route = read('app/api/paper/checkout/route.ts')
  assert.match(route, /guardianConsent !== true/)
  assert.match(route, /guardian_consent_required/)
  // D12 consent record: version + time only in Stripe metadata, no age data.
  assert.match(route, /guardianConsentMetadata\(\)/)
})

test('notes checkout: button gated and server refuses without consent', () => {
  const client = read('app/notes-pack/NotesPackClient.tsx')
  assert.match(client, /<GuardianConsent/)
  assert.match(client, /disabled=\{busy \|\| !guardianConsent/)
  assert.match(client, /guardianConsent: true/)
  const route = read('app/api/notes/checkout/route.ts')
  assert.match(route, /guardianConsent !== true/)
  assert.match(route, /guardian_consent_required/)
})

test('terms: operator, Hong Kong law, disputes email, liability, no lawyer claim', () => {
  const terms = read('app/terms/TermsClient.tsx')
  assert.match(terms, /邊個營運本站/)
  assert.match(terms, /Who runs this site/)
  assert.match(terms, /dselevelup@gmail\.com/)
  assert.match(terms, /香港法律管轄/)
  assert.match(terms, /governed by the laws of Hong Kong/)
  assert.match(terms, /香港法院/)
  assert.match(terms, /courts of Hong Kong/)
  assert.match(terms, /我哋責任嘅邊界/)
  assert.match(terms, /Limits of our responsibility/)
  assert.match(terms, /未經律師審定/)
  assert.match(terms, /not a contract reviewed by a lawyer/)
  // No invented company / address.
  assert.doesNotMatch(terms, /有限公司|Limited|Unit \d|Room \d/)
})
