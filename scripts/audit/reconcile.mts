// Local reconciliation for FIXTURE ledger and Drive inventory files.
import { readFileSync } from 'node:fs'
import { importDriveInventoryJsonl } from '../../lib/audit/driveImport.ts'
import { parseLedgerJsonl } from '../../lib/audit/ledger.ts'
import { formatReconcileFailures, reconcileDrive, reconcileLedger } from '../../lib/audit/reconcile.ts'

const ledgerFile = process.argv[2]
const driveFile = process.argv[3]
const beforeFile = process.argv[4]
if (!ledgerFile || !driveFile) {
  console.error('Usage: tsx scripts/audit/reconcile.mts <ledger.jsonl> <drive.jsonl> [before.json]')
  process.exit(2)
}

const ledger = parseLedgerJsonl(readFileSync(ledgerFile, 'utf8'))
const drive = importDriveInventoryJsonl(readFileSync(driveFile, 'utf8'))
const expected = beforeFile
  ? (JSON.parse(readFileSync(beforeFile, 'utf8')) as { expected_before_by_subject?: Record<string, number> })
      .expected_before_by_subject
  : undefined

const ledgerReport = reconcileLedger(ledger.records, expected)
const driveReport = reconcileDrive(drive.records)
if (ledger.errors.length > 0) {
  for (const error of ledger.errors) console.error(`ledger line ${error.line}: ${error.reason}`)
}
if (drive.errors.length > 0) {
  for (const error of drive.errors) console.error(`drive line ${error.line}: ${error.reason}`)
}
if (!ledgerReport.ok) console.error(formatReconcileFailures(ledgerReport.failures))
if (!driveReport.ok) console.error(formatReconcileFailures(driveReport.failures))

console.log(JSON.stringify({ fixture: true, ledger: ledgerReport, drive: driveReport }, null, 2))
const failed =
  ledger.errors.length > 0 || drive.errors.length > 0 || !ledgerReport.ok || !driveReport.ok
process.exit(failed ? 1 : 0)
