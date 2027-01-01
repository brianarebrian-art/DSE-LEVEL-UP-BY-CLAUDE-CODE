// Track A5: dashboard completion rules. A subject must never be labelled complete
// while any severity or unverified count is above zero.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseLedgerJsonl } from '../audit/ledger.ts'
import { isLocalAuditPreviewOpen } from '../audit/localGate.ts'
import { buildDashboardModel, buildSubjectProgress } from '../audit/progress.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('local audit preview stays closed unless flag is exactly true and not production', () => {
  assert.equal(isLocalAuditPreviewOpen('development', 'true'), true)
  assert.equal(isLocalAuditPreviewOpen('development', 'TRUE'), false)
  assert.equal(isLocalAuditPreviewOpen('production', 'true'), false)
  assert.equal(isLocalAuditPreviewOpen('development', undefined), false)
})

test('FIXTURE dashboard never marks a subject complete while severity remains', () => {
  const ledger = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  const before = JSON.parse(read('lib/audit/fixtures/ledger-before.json')) as {
    expected_before_by_subject: Record<string, number>
    examined_topics_2027: string[]
  }
  const model = buildDashboardModel(
    ledger.records,
    new Set(before.examined_topics_2027),
    before.expected_before_by_subject,
  )
  assert.equal(model.fixture, true)
  assert.equal(model.overallComplete, false)
  for (const subject of model.subjects) {
    if (subject.p0 + subject.p1 + subject.p2 + subject.unverified > 0) {
      assert.equal(subject.complete, false, subject.subject)
    }
  }
})

test('retain-only reconciled subject can be complete', () => {
  const retain = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl')).records.filter(
    (row) => row.decision === 'retain',
  )
  const progress = buildSubjectProgress('geography', retain, new Set(['geography::coasts']), 1)
  assert.equal(progress.p0 + progress.p1 + progress.p2 + progress.unverified, 0)
  assert.equal(progress.complete, true)
})
