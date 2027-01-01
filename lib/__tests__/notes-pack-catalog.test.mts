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
  isWhitelistedTopic,
  PAID_NOTES_TOPIC_WHITELIST,
  PAID_NOTES_WHITELIST_SUBJECTS,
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
      selections: [{ subject: 'chinese', topic: 'reading_classical', language: 'en' }],
    },
    ALL,
  )
  assert.deepEqual(wrong, { ok: false, error: 'language_not_available' })
  const rightZh = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'chinese', topic: 'reading_classical', language: 'zh' }],
    },
    ALL,
  )
  assert.equal(rightZh.ok, true)
  const wrongEn = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'english', topic: 'p1_inference', language: 'zh' }],
    },
    ALL,
  )
  assert.deepEqual(wrongEn, { ok: false, error: 'language_not_available' })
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

test('whitelist is the 296 sellable topics across 23 subjects, no music or visual arts', () => {
  assert.equal(PAID_NOTES_TOPIC_WHITELIST.length, 296)
  assert.equal(new Set(PAID_NOTES_TOPIC_WHITELIST).size, 296)
  assert.equal(PAID_NOTES_WHITELIST_SUBJECTS.length, 23)
  assert.ok(!PAID_NOTES_WHITELIST_SUBJECTS.includes('music'))
  assert.ok(!PAID_NOTES_WHITELIST_SUBJECTS.includes('visual-arts'))
  assert.ok(PAID_NOTES_TOPIC_WHITELIST.every((k) => !k.startsWith('music/') && !k.startsWith('visual-arts/')))
  assert.equal(isWhitelistedTopic('math', 'quadratic_equations'), true)
  assert.equal(isWhitelistedTopic('biology', 'cells_and_molecules_of_life'), true)
  const outside = validateSelection(
    { pack: 'single', selections: [{ subject: 'physics', topic: 'force_and_motion', language: 'zh' }] },
    ALL,
  )
  assert.deepEqual(outside, { ok: false, error: 'topic_not_on_sale' })
  for (const subject of ['music', 'visual-arts']) {
    const notSold = validateSelection(
      { pack: 'single', selections: [{ subject, topic: 'anything', language: 'zh' }] },
      ALL,
    )
    assert.deepEqual(notSold, { ok: false, error: 'topic_not_on_sale' })
  }
})

test('three pack HK$99 may mix subjects, including single-language topics', () => {
  const cross = validateSelection(
    {
      pack: 'three',
      selections: [
        { subject: 'biology', topic: 'cells_and_molecules_of_life', language: 'zh' },
        { subject: 'chinese', topic: 'reading_classical', language: 'zh' },
        { subject: 'english', topic: 'p1_inference', language: 'en' },
      ],
    },
    ALL,
  )
  assert.equal(cross.ok, true)
  if (cross.ok) assert.equal(cross.product.amountCents, 9900)
  const gated = validateSelection(
    {
      pack: 'single',
      selections: [{ subject: 'biology', topic: 'cells_and_molecules_of_life', language: 'zh' }],
    },
    ['math'],
  )
  assert.deepEqual(gated, { ok: false, error: 'subject_not_on_sale' })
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
  assert.match(section, /paidNotesSubjects/)
  assert.match(section, /PAID_NOTES_WHITELIST_SUBJECTS/)
  assert.doesNotMatch(section, /id === "math"/)
  const client = await readFile(new URL('../../app/notes-pack/NotesPackClient.tsx', import.meta.url), 'utf8')
  assert.match(client, /可跨科揀/)
  assert.match(client, /may mix subjects/)
  assert.match(client, /測試員限定，未公開開賣/)
  assert.match(client, /tester-only and not on public sale yet/)
  assert.doesNotMatch(client, /跨科未開放|mixing subjects is not open yet/)
  assert.doesNotMatch(client, /付費課題筆記：數學|Paid topic notes: Mathematics/)
  assert.match(oldPage, /redirect\(`\/notes/)
  assert.doesNotMatch(oldPage, /HK\$39/)
})
