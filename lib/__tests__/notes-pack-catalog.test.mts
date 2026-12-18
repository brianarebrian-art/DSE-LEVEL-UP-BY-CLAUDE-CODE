// Paid notes catalogue rules (topic pricing, 2026-12-17):
// HK$39 for 1 topic / HK$99 for 3 topics (topics may mix subjects or
// share one), single-language subjects only sell their
// answering-language edition, bilingual subjects include both
// editions, webhook validation re-checks amount, refunds revoke per
// topic, entitlement covers only the bought topic.
import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  decodeSelections,
  encodeSelections,
  entitlementCoversTopic,
  expandGrantSelections,
  refundRevocationTarget,
  validateNotesCheckout,
  validateSelection,
} from '../notesPack/catalog.ts'
import { NOTES_SUBJECTS } from '../notesPack/subjects.ts'

const ALL = NOTES_SUBJECTS.map((s) => s.id)

test('catalogue has 25 subjects with unique ids', () => {
  assert.equal(NOTES_SUBJECTS.length, 25)
  assert.equal(new Set(ALL).size, 25)
})

test('single pack HK$39 accepts one topic', () => {
  const result = validateSelection(
    {
      pack: 'single',
      selections: [
        { subject: 'math', topic: 'basic_properties_of_circles', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.equal(result.ok, true)
  if (result.ok) {
    assert.equal(result.product.amountCents, 3900)
    assert.equal(result.product.topicCount, 1)
  }
})

test('three pack HK$99 accepts three topics, same subject allowed', () => {
  const mixed = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'math', topic: 'equations_straight_lines', language: 'zh' },
        { subject: 'math', topic: 'exp_log_functions', language: 'en' },
        { subject: 'math', topic: 'functions_graphs', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.equal(mixed.ok, true)
  if (mixed.ok) assert.equal(mixed.product.amountCents, 9900)

  const sameSubject = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'math', topic: 'basic_properties_of_circles', language: 'zh' },
        { subject: 'math', topic: 'more_about_probability', language: 'zh' },
        { subject: 'math', topic: 'more_about_trigonometry', language: 'en' },
      ],
    },
    ALL,
  )
  assert.equal(sameSubject.ok, true)
})

test('duplicate topic is refused, even across languages', () => {
  const duplicate = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'math', topic: 'more_about_probability', language: 'zh' },
        { subject: 'math', topic: 'more_about_probability', language: 'en' },
        { subject: 'math', topic: 'functions_graphs', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.deepEqual(duplicate, { ok: false, error: 'duplicate_topic' })

  const tooFew = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'math', topic: 'more_about_probability', language: 'zh' },
      ],
    },
    ALL,
  )
  assert.deepEqual(tooFew, { ok: false, error: 'invalid_selection_count' })

  const badTopic = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'math', topic: '../etc', language: 'zh' }],
    },
    ALL,
  )
  assert.deepEqual(badTopic, { ok: false, error: 'invalid_topic' })
})

test('nothing is on sale with an empty whitelist', () => {
  const result = validateSelection(
    {
      pack: 'single',
      selections: [
        { subject: 'biology', topic: 'genetics_and_evolution', language: 'zh' },
      ],
    },
    [],
  )
  assert.deepEqual(result, { ok: false, error: 'subject_not_on_sale' })
})

test('single-language subjects only sell their answering-language edition', () => {
  const wrong = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'chinese', topic: 'reading', language: 'en' }],
    },
    ALL,
  )
  assert.deepEqual(wrong, { ok: false, error: 'topic_not_on_sale' })
  const right = validateSelection(
    {
      pack: 'single',
      selections: [
        { subject: 'math', topic: 'uses_and_abuses_of_statistics', language: 'en' },
      ],
    },
    ALL,
  )
  assert.equal(right.ok, true)
})

test('bilingual topics expand to both editions, single-language to one', () => {
  assert.deepEqual(
    expandGrantSelections([
      { subject: 'biology', topic: 'genetics_and_evolution', language: 'en' },
      { subject: 'chinese-history', topic: 'qinhan', language: 'zh' },
    ]),
    [
      { subject: 'biology', topic: 'genetics_and_evolution', language: 'zh' },
      { subject: 'biology', topic: 'genetics_and_evolution', language: 'en' },
      { subject: 'chinese-history', topic: 'qinhan', language: 'zh' },
    ],
  )
})

test('selections metadata round-trips subject, topic and language', () => {
  const selections = [
    { subject: 'math', topic: 'basic_properties_of_circles', language: 'zh' as const },
    { subject: 'biology', topic: 'genetics_and_evolution', language: 'en' as const },
  ]
  assert.deepEqual(decodeSelections(encodeSelections(selections)), selections)
  // Old per-subject encoding no longer decodes.
  assert.equal(decodeSelections('math:zh'), null)
  assert.equal(
    decodeSelections('math:probability:zh,math:probability:en'),
    null,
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
      selections:
        'math:quadratic_equations:zh,math:probability:zh,biology:genetics_and_evolution:en',
      version: '2026-12-14',
    },
  }
  const ok = validateNotesCheckout(session)
  assert.equal(ok.ok, true)
  if (ok.ok) assert.equal(ok.selections.length, 3)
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

test('entitlement covers only the bought topic', () => {
  const bought = { subject: 'math', topic: 'more_about_probability' }
  assert.equal(entitlementCoversTopic(bought, 'math', 'more_about_probability'), true)
  assert.equal(
    entitlementCoversTopic(bought, 'math', 'quadratic_equations'),
    false,
  )
  assert.equal(entitlementCoversTopic(bought, 'biology', 'probability'), false)
  // Legacy whole-subject row still covers every topic of that subject.
  const legacy = { subject: 'math', topic: null }
  assert.equal(
    entitlementCoversTopic(legacy, 'math', 'quadratic_equations'),
    true,
  )
  assert.equal(entitlementCoversTopic(legacy, 'biology', 'cells'), false)
})

test('refunds revoke per topic share', () => {
  // Single topic HK$39: full refund revokes it, partial share does not.
  assert.equal(refundRevocationTarget(3900, 3900, 3900, 1), 1)
  assert.equal(refundRevocationTarget(1000, 3900, 3900, 1), 0)
  // Three topics HK$99: HK$33 revokes one, HK$66 two, full all three.
  assert.equal(refundRevocationTarget(3300, 9900, 9900, 3), 1)
  assert.equal(refundRevocationTarget(6600, 9900, 9900, 3), 2)
  assert.equal(refundRevocationTarget(9900, 9900, 9900, 3), 3)
  // Non-share remainder revokes whole shares only.
  assert.equal(refundRevocationTarget(4000, 9900, 9900, 3), 1)
  assert.equal(refundRevocationTarget(0, 9900, 9900, 3), 0)
})

test('only the 8 whitelisted math topics are on sale', () => {
  const outside = validateSelection(
    { pack: 'single', selections: [{ subject: 'math', topic: 'quadratic_equations', language: 'zh' }] },
    ALL,
  )
  assert.deepEqual(outside, { ok: false, error: 'topic_not_on_sale' })
  const otherSubject = validateSelection(
    { pack: 'single', selections: [{ subject: 'physics', topic: 'force_and_motion', language: 'zh' }] },
    ALL,
  )
  assert.deepEqual(otherSubject, { ok: false, error: 'topic_not_on_sale' })
})

test('paid notes merged into /notes, old page redirects', async () => {
  const { readFile } = await import('node:fs/promises')
  const notesPage = await readFile(new URL('../../app/notes/page.tsx', import.meta.url), 'utf8')
  const section = await readFile(new URL('../../app/notes/PaidNotesSection.tsx', import.meta.url), 'utf8')
  const oldPage = await readFile(new URL('../../app/notes-pack/page.tsx', import.meta.url), 'utf8')
  assert.match(notesPage, /PaidNotesSection/)
  // Tester-only: server renders nothing for the public.
  assert.match(section, /paidNotesAccessAllowed\(\)\)\) return null/)
  assert.match(section, /isWhitelistedTopic/)
  assert.match(oldPage, /redirect\(`\/notes/)
  assert.doesNotMatch(oldPage, /HK\$39/)
})
