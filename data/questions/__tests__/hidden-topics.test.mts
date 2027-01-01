// Withheld topics (data/questions/hidden-topics.ts; docs/UNMAPPED-220.md).
// Yuna 2026-09-26: the two "not found" Ethics and Religious Studies topics are not
// shown to students, but the questions stay in the repo for audit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const idx: any = await import('../index.ts')
const I = idx.default?.getSubjectQuestions ? idx.default : idx
const ht: any = await import('../hidden-topics.ts')
const H = ht.default?.HIDDEN_TOPICS ? ht.default : ht

const HIDDEN = ['religion_philosophy', 'religion_society']

test('the withheld list is exactly the two unmapped ERS topics', () => {
  assert.deepEqual(H.HIDDEN_TOPICS, { 'ethics-religious': HIDDEN })
})

test('students get none of them; the raw bank still has all 220', () => {
  const served = I.getSubjectQuestions('ethics-religious')
  assert.equal(served.filter((q: any) => HIDDEN.includes(q.topic)).length, 0)
  const raw = I.getSubjectQuestionsRaw('ethics-religious')
  assert.equal(raw.filter((q: any) => HIDDEN.includes(q.topic)).length, 220)
  // Questions withdrawn one by one (withdrawn.json) are also held back; since
  // 2026-09-29 one ERS question is among them (positional explanation).
  const withdrawn = Object.keys(JSON.parse(readFileSync('data/questions/withdrawn.json', 'utf8'))['ethics-religious'] ?? {})
  const withdrawnOutsideHidden = raw.filter((q: any) => withdrawn.includes(q.id) && !HIDDEN.includes(q.topic)).length
  assert.equal(raw.length - served.length, 220 + withdrawnOutsideHidden)
})

test('the topic list does not show them', () => {
  const ids = I.getSubjectTopics('ethics-religious').map((t: any) => t.id)
  for (const t of HIDDEN) assert.ok(!ids.includes(t), `${t} is still listed`)
})

test('the client loader filters both the cloud and the static path', () => {
  const src = readFileSync('data/questions/load.ts', 'utf8')
  // Both cloud and static paths must still pass through withoutWithheld (overlay may wrap first).
  assert.match(
    src,
    /if \(cloud\?\.length\) \{\s*return withoutWithheld\(subjectId,/,
  )
  assert.match(src, /applyDifficultyOverrides\(all, DIFFICULTY_OVERRIDES\[subjectId\]\)/)
  assert.equal(
    (src.match(/return withoutWithheld\(subjectId,/g) ?? []).length,
    2,
    'cloud and static paths both filter',
  )
  // Practice MC uses the default filter. Only the regrade key may keep machine-restored items.
  assert.match(src, /return \(await loadSubjectQuestions\(subjectId\)\)\.filter/)
  assert.match(src, /loadSubjectQuestions\(subjectId, \{ keepMachineRestored: true \}\)/)
})

test('the record lists every withheld id', () => {
  const doc = readFileSync('docs/UNMAPPED-220.md', 'utf8')
  const raw = I.getSubjectQuestionsRaw('ethics-religious').filter((q: any) => HIDDEN.includes(q.topic))
  const missing = raw.filter((q: any) => !doc.includes(q.id))
  assert.equal(missing.length, 0, `not in docs/UNMAPPED-220.md: ${missing.slice(0, 5).map((q: any) => q.id).join(', ')}`)
})

// ── Withdrawal after publication (charter §12, Yuna 2026-09-26) ──────────────
test('every withdrawn entry points at a real question and says when and why', () => {
  const W = JSON.parse(readFileSync('data/questions/withdrawn.json', 'utf8'))
  for (const [subject, m] of Object.entries<Record<string, { date: string; reason: string }>>(W)) {
    const raw = new Set(I.getSubjectQuestionsRaw(subject).map((q: any) => q.id))
    const served = new Set(I.getSubjectQuestions(subject).map((q: any) => q.id))
    for (const [id, e] of Object.entries(m)) {
      const cloudOnlyOutsideBank = e.reason === 'CLOUD_ONLY' && !raw.has(id)
      if (!cloudOnlyOutsideBank) {
        assert.ok(raw.has(id), `${subject}/${id}: withdrawn id does not exist`)
      }
      assert.ok(!served.has(id), `${subject}/${id}: withdrawn but still served`)
      assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/)
      assert.ok(e.reason.trim().length > 0, `${subject}/${id}: a withdrawal needs a reason`)
    }
  }
})

test('withdrawn questions are filtered wherever withheld topics are', () => {
  const src = readFileSync('data/questions/hidden-topics.ts', 'utf8')
  // 2026-09-30: one status function decides; withdrawn and hidden topics are both in it.
  // Regrade may keep machine_restored. It must not keep a withdrawn id.
  assert.match(src, /if \(status === 'published'\) return true/)
  assert.match(src, /options\?\.keepMachineRestored === true && status === 'machine_restored'/)
  assert.match(src, /if \(isWithdrawn\(subjectId, q\.id\)\) return 'withdrawn'/)
  assert.match(src, /if \(isHiddenTopic\(subjectId, q\.topic\)\) return 'withheld_topic'/)
  assert.match(readFileSync('scripts/qbank/withdraw.mts', 'utf8'), /data\/questions\/withdrawn\.json/)
  const withdrawn = JSON.parse(readFileSync('data/questions/withdrawn.json', 'utf8')) as Record<string, Record<string, unknown>>
  const subject = Object.keys(withdrawn)[0]
  const id = Object.keys(withdrawn[subject])[0]
  const kept = H.withoutWithheld(subject, [{ id, topic: 't' }, { id: 'live', topic: 't' }], { keepMachineRestored: true })
  assert.deepEqual(kept.map((q: { id: string }) => q.id), ['live'])
})
