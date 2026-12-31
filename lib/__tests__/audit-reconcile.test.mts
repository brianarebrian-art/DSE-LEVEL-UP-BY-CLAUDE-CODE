// Track A3: per-subject and overall reconciliation.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { importDriveInventoryJsonl } from '../audit/driveImport.ts'
import { parseLedgerJsonl } from '../audit/ledger.ts'
import { formatReconcileFailures, reconcileDrive, reconcileLedger } from '../audit/reconcile.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('FIXTURE ledger reconciles per subject and overall', () => {
  const ledger = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  const before = JSON.parse(read('lib/audit/fixtures/ledger-before.json')) as {
    expected_before_by_subject: Record<string, number>
  }
  const report = reconcileLedger(ledger.records, before.expected_before_by_subject)
  assert.equal(report.ok, true, formatReconcileFailures(report.failures))
  assert.equal(report.overall.before, 5)
  assert.equal(report.overall.retain + report.overall.revise + report.overall.replace + report.overall.remove, 5)
  assert.equal(report.bySubject.geography.before, 4)
  assert.equal(report.bySubject.chinese.before, 1)
})

test('ledger mismatch fails loudly with both numbers', () => {
  const ledger = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  const report = reconcileLedger(ledger.records, { geography: 9, chinese: 1 })
  assert.equal(report.ok, false)
  const text = formatReconcileFailures(report.failures)
  assert.match(text, /geography: expected_before=9 but counted_before=4/)
  assert.match(text, /overall: expected_before=10 but counted_before=5/)
})

test('FIXTURE drive import reconciles per subject and overall', () => {
  const imported = importDriveInventoryJsonl(read('lib/audit/fixtures/drive-ok.jsonl'))
  const report = reconcileDrive(imported.records)
  assert.equal(report.ok, true, formatReconcileFailures(report.failures))
  assert.equal(report.overall.total, 4)
  assert.equal(report.overall.clear + report.overall.partial + report.overall.unverified, 4)
  assert.equal(report.bySubject.geography.total, 2)
  assert.equal(report.bySubject.music.unverified, 1)
})
