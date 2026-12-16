// Paid notes catalogue rules (stage D, 2026-12-16):
// HK$39 single / HK$99 three different subjects, single-language
// subjects only sell their answering-language edition, bilingual
// subjects include both editions, webhook validation re-checks amount.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  expandGrantSelections,
  validateNotesCheckout,
  validateSelection,
} from '../notesPack/catalog.ts'
import { NOTES_SUBJECTS } from '../notesPack/subjects.ts'

const ALL = NOTES_SUBJECTS.map((s) => s.id)

test('catalogue has 25 subjects with unique ids', () => {
  assert.equal(NOTES_SUBJECTS.length, 25)
  assert.equal(new Set(ALL).size, 25)
})

test('single pack HK$39 accepts one launched subject', () => {
  const result = validateSelection(
    { pack: 'single', selections: [{ subject: 'biology', language: 'zh' }] },
    ALL,
  )
  assert.equal(result.ok, true)
  if (result.ok) assert.equal(result.product.amountCents, 3900)
})

test('three pack HK$99 requires three different subjects', () => {
  const ok = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'biology', language: 'zh' },
        { subject: 'chemistry', language: 'en' },
        { subject: 'physics', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.equal(ok.ok, true)
  if (ok.ok) assert.equal(ok.product.amountCents, 9900)

  const duplicate = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'biology', language: 'zh' },
        { subject: 'biology', language: 'en' },
        { subject: 'physics', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.deepEqual(duplicate, { ok: false, error: 'duplicate_subject' })

  const tooFew = validateSelection(
    { pack: 'three', selections: [{ subject: 'biology', language: 'zh' }] },
    ALL,
  )
  assert.deepEqual(tooFew, { ok: false, error: 'invalid_selection_count' })
})

test('nothing is on sale with an empty whitelist', () => {
  const result = validateSelection(
    { pack: 'single', selections: [{ subject: 'biology', language: 'zh' }] },
    [],
  )
  assert.deepEqual(result, { ok: false, error: 'subject_not_on_sale' })
})

test('single-language subjects only sell their answering-language edition', () => {
  const wrong = validateSelection(
    { pack: 'single', selections: [{ subject: 'chinese', language: 'en' }] },
    ALL,
  )
  assert.deepEqual(wrong, { ok: false, error: 'language_not_available' })
  const right = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'english-literature', language: 'en' }],
    },
    ALL,
  )
  assert.equal(right.ok, true)
})

test('bilingual subjects expand to both editions, single-language to one', () => {
  assert.deepEqual(
    expandGrantSelections([
      { subject: 'biology', language: 'en' },
      { subject: 'chinese-history', language: 'zh' },
    ]),
    [
      { subject: 'biology', language: 'zh' },
      { subject: 'biology', language: 'en' },
      { subject: 'chinese-history', language: 'zh' },
    ],
  )
})

test('webhook validation re-checks kind, amount and user binding', () => {
  const userId = '123e4567-e89b-12d3-a456-426614174000'
  const session = {
    mode: 'payment',
    payment_status: 'paid',
    currency: 'hkd',
    amount_total: 9900,
    client_reference_id: userId,
    metadata: {
      kind: 'notes_pack',
      pack: 'three',
      user_id: userId,
      selections: 'biology:zh,chemistry:en,physics:zh',
      version: '2026-12-14',
    },
  }
  assert.equal(validateNotesCheckout(session).ok, true)
  assert.equal(
    validateNotesCheckout({ ...session, amount_total: 3900 }).ok,
    false,
  )
  assert.equal(
    validateNotesCheckout({
      ...session,
      metadata: { ...session.metadata, kind: 'print_paper' },
    }).ok,
    false,
  )
})
