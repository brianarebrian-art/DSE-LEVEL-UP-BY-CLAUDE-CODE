// Local Drive inventory importer. Reads a JSONL file of classification records.
// Does not open Drive, download papers, or read question text.
import { readFileSync } from 'node:fs'
import { importDriveInventoryJsonl, driveTotalsReconcile } from '../../lib/audit/driveImport.ts'

const file = process.argv[2]
if (!file) {
  console.error('Usage: tsx scripts/audit/import-drive.mts <fixture.jsonl>')
  process.exit(2)
}

const result = importDriveInventoryJsonl(readFileSync(file, 'utf8'))
for (const error of result.errors) {
  console.error(`line ${error.line}: ${error.reason}`)
}
console.log(
  JSON.stringify(
    {
      fixture: true,
      imported: result.records.length,
      errors: result.errors.length,
      totals: result.totals,
      reconciled: driveTotalsReconcile(result.totals),
    },
    null,
    2,
  ),
)
process.exit(result.errors.length > 0 || !driveTotalsReconcile(result.totals) ? 1 : 0)
