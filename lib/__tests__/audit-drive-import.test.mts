// Track A2: Drive inventory importer, line errors, and re-import diff.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  diffDriveReimport,
  driveTotalsReconcile,
  importDriveInventoryJsonl,
  mergeDriveReimport,
} from '../audit/driveImport.ts'
import { driveRecordKey } from '../audit/validate.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('FIXTURE drive-ok.jsonl imports and reconciles clear+partial+unverified', () => {
  const result = importDriveInventoryJsonl(read('lib/audit/fixtures/drive-ok.jsonl'))
  assert.equal(result.errors.length, 0, JSON.stringify(result.errors))
  assert.equal(result.records.length, 4)
  assert.equal(result.totals.total, 4)
  assert.equal(result.totals.clear, 2)
  assert.equal(result.totals.partial, 1)
  assert.equal(result.totals.unverified, 1)
  assert.equal(driveTotalsReconcile(result.totals), true)
})

test('broken FIXTURE drive file lists every bad line and does not drop silently', () => {
  const result = importDriveInventoryJsonl(read('lib/audit/fixtures/drive-broken.jsonl'))
  assert.equal(result.records.length, 1)
  assert.deepEqual(
    result.errors.map((error) => error.line),
    [2, 3, 4, 5],
  )
  assert.match(result.errors[0].reason, /year_signal/)
  assert.match(result.errors[1].reason, /invalid JSON/)
  assert.match(result.errors[2].reason, /unknown fields: copied_text/)
  assert.match(result.errors[3].reason, /duplicate path\+filename/)
})

test('re-import shows changed records only and does not duplicate keys', () => {
  const first = importDriveInventoryJsonl(read('lib/audit/fixtures/drive-ok.jsonl'))
  const second = importDriveInventoryJsonl(read('lib/audit/fixtures/drive-reimport.jsonl'))
  assert.equal(second.errors.length, 0, JSON.stringify(second.errors))
  const diff = diffDriveReimport(first.records, second.records)
  assert.equal(diff.added.length, 1)
  assert.equal(diff.added[0]?.filename, 'p2.pdf')
  assert.equal(diff.removed.length, 0)
  assert.equal(diff.changed.length, 1)
  assert.equal(diff.changed[0]?.after.filename, 'p1-ms.pdf')
  assert.deepEqual(
    diff.changed[0]?.fields.map((field) => field.field).sort(),
    ['final_state', 'text_state'],
  )
  assert.equal(diff.unchanged, 3)
  const merged = mergeDriveReimport(first.records, second.records)
  const keys = merged.map((record) => driveRecordKey(record))
  assert.equal(keys.length, new Set(keys).size)
  assert.equal(merged.length, 5)
})
