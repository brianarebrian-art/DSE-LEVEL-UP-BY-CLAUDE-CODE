// One source for every question count, and only published questions reach students
// (UX loop 20, 2026-09-30; Yuna's hardening loop prompt §2–§3).
//
// Before: the home page and practice showed 26,510, /transparency showed 597 withdrawn,
// and nothing on the site explained how they related (an older home page showed 27,106,
// which is the authored total minus the held-back topics). The 13 questions the
// positional check could not classify stayed in practice while they waited for a person.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const { getSubjectQuestions, getSubjectQuestionsRaw } = await import('../../data/questions/index.ts')
const { CLOUD_MIRROR_WITHHELD, CONTENT_STATS, TOTAL_QUESTIONS } = await import('../../data/questions/summary.generated.ts')
const ht: any = await import('../../data/questions/hidden-topics.ts')
const HT = ht.default?.contentStatus ? ht.default : ht
const { subjects } = await import('../../data/subjects.ts')
const active = subjects.filter((s: { isActive?: boolean }) => s.isActive !== false)

test('the five statuses add up to the authored total, and published is the practice pool', () => {
  const s = CONTENT_STATS
  assert.equal(s.published + s.withdrawn + s.withheldTopic + s.pendingReview + s.machineRestored, s.totalAuthored)
  assert.equal(s.published, TOTAL_QUESTIONS)
  const live = active.reduce((n: number, x: { id: string }) => n + getSubjectQuestions(x.id).length, 0)
  assert.equal(live, s.published, 'run npm run gen:summary')
})

test('the generated counts match a recount of the real bank', () => {
  const c = { totalAuthored: 0, published: 0, withdrawn: 0, withheldTopic: 0, pendingReview: 0, machineRestored: 0 }
  const key = { published: 'published', withdrawn: 'withdrawn', withheld_topic: 'withheldTopic', pending_review: 'pendingReview', machine_restored: 'machineRestored' } as const
  for (const s of active) for (const q of getSubjectQuestionsRaw(s.id)) {
    c.totalAuthored++
    c[key[HT.contentStatus(s.id, q) as keyof typeof key]]++
  }
  assert.deepEqual({ ...CONTENT_STATS }, c, 'run npm run gen:summary')
})

test('the homepage count of questions withdrawn for a fault leaves out non-fault withdrawals', async () => {
  const { WITHDRAWN_FOR_FAULT } = await import('../../data/questions/summary.generated.ts')
  let fault = 0
  let notFault = 0
  let recall = 0
  for (const s of active) for (const q of getSubjectQuestionsRaw(s.id)) {
    if (HT.contentStatus(s.id, q) !== 'withdrawn') continue
    const reason = HT.withdrawnReason(s.id, q.id)
    if (reason === 'PURE_RECALL') recall++
    if (HT.countsAsWithdrawnFault(reason)) fault++
    else notFault++
  }
  assert.equal(WITHDRAWN_FOR_FAULT, fault, 'run npm run gen:summary')
  assert.equal(fault + notFault, CONTENT_STATS.withdrawn)
  assert.ok(recall >= 100, 'the 2026-10-09 pure-recall withdrawals are counted')
  assert.equal(HT.countsAsWithdrawnFault('DUPLICATE_STEM'), false)
  assert.equal(HT.countsAsWithdrawnFault('PURE_RECALL'), false)
  assert.equal(HT.countsAsWithdrawnFault('CLOUD_ONLY'), false)
  assert.equal(HT.countsAsWithdrawnFault('IMPOSSIBLE_PREMISE'), true)
})

test('no student-facing pool contains a question that is not published', () => {
  for (const s of active) {
    for (const q of getSubjectQuestions(s.id)) assert.equal(HT.contentStatus(s.id, q), 'published', `${s.id}/${q.id}`)
  }
  // The filter used by both read paths (index.ts and load.ts, cloud and static).
  const [subject, byId] = Object.entries(HT.PENDING_REVIEW)[0] as [string, Record<string, unknown>]
  const pendingId = Object.keys(byId)[0]
  const kept = HT.withoutWithheld(subject, [{ id: pendingId, topic: 't' }, { id: '__live__', topic: 't' }])
  assert.deepEqual(kept.map((q: { id: string }) => q.id), ['__live__'])
  const load = read('data/questions/load.ts')
  assert.equal((load.match(/return withoutWithheld\(subjectId, /g) ?? []).length, 2, 'cloud and static paths both filter')
})

test('pending review is exactly the class C list the positional check could not decide', () => {
  const cls = JSON.parse(read('data/questions/posref-classification.json')) as { rows: { subject: string; id: string; class: string }[] }
  const want = cls.rows.filter((r) => r.class === 'C').map((r) => `${r.subject}/${r.id}`).sort()
  const got = Object.entries(HT.PENDING_REVIEW as Record<string, Record<string, { reason: string }>>)
    .flatMap(([s, ids]) => Object.entries(ids).map(([id, e]) => {
      assert.ok(HT.PENDING_CODES[e.reason], `${s}/${id}: unknown reason ${e.reason}`)
      return `${s}/${id}`
    })).sort()
  assert.deepEqual(got, want, 'run scripts/qbank/classify-posref.mts --write')
  assert.equal(CONTENT_STATS.pendingReview, want.length)
})

test('CLOUD_ONLY ids stay outside the official bank and the fault count', () => {
  const withdrawn = JSON.parse(read('data/questions/withdrawn.json')) as Record<string, Record<string, { reason: string }>>
  let n = 0
  for (const [subject, byId] of Object.entries(withdrawn)) {
    const raw = new Set(getSubjectQuestionsRaw(subject).map((q) => q.id))
    const served = new Set(getSubjectQuestions(subject).map((q) => q.id))
    for (const [id, entry] of Object.entries(byId)) {
      if (entry.reason !== 'CLOUD_ONLY') continue
      n++
      assert.equal(raw.has(id), false, `${subject}/${id} is in the source bank`)
      assert.equal(served.has(id), false, `${subject}/${id} is served`)
    }
  }
  assert.equal(n, 107)
  assert.equal(CLOUD_MIRROR_WITHHELD, n)
  assert.equal(CONTENT_STATS.published, TOTAL_QUESTIONS)
})

test('transparency shows only the live published total and omits unavailable status totals', () => {
  const page = read('app/transparency/page.tsx')
  assert.doesNotMatch(page, /CONTENT_STATS|content=|repairStats\(/)
  const client = read('app/transparency/TransparencyClient.tsx')
  assert.match(client, /import \{ useLiveBankCounts \} from '@\/lib\/counts\/useLiveBankCounts'/)
  assert.match(client, /counts !== null && \(/)
  assert.match(client, /\{counts\.total\.toLocaleString\(\)\}/)
  assert.doesNotMatch(client, /summary\.generated|content\.|stats\.|WITHDRAWN_COUNT/)
  assert.match(client, /Current withdrawn, held-topic, pending-review and program-recomputed totals are not available/)
  const visible = client.replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
  assert.doesNotMatch(visible, /照常出題|stay in practice until/, 'old copy said unclear questions stayed live')
})

test('a bookmarked pending question says it is held back, not gone', () => {
  const src = read('app/bookmarks/BookmarksView.tsx')
  assert.match(src, /isPendingReview\(bm\.subjectId, bm\.questionId\) \?/)
})
