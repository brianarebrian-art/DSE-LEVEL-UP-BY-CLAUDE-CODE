// Local old-versus-new comparison. FIXTURE inputs only.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { buildComparisonRows, comparisonToCsv, comparisonToMarkdown } from '../../lib/audit/compare.ts'
import { parseLedgerJsonl } from '../../lib/audit/ledger.ts'

const previousFile = process.argv[2]
const ledgerFile = process.argv[3]
const outDir = process.argv[4] ?? 'artifacts/audit-fixture'
if (!previousFile || !ledgerFile) {
  console.error('Usage: tsx scripts/audit/compare.mts <previous.json> <ledger.jsonl> [outDir]')
  process.exit(2)
}

const previous = JSON.parse(readFileSync(previousFile, 'utf8')) as {
  records: Array<{
    question_id: string | null
    locator: string | null
    stem_zh: string | null
    stem_en: string | null
    answer: string | null
  }>
}
const ledger = parseLedgerJsonl(readFileSync(ledgerFile, 'utf8'))
if (ledger.errors.length > 0) {
  for (const error of ledger.errors) console.error(`ledger line ${error.line}: ${error.reason}`)
  process.exit(1)
}
const rows = buildComparisonRows(previous.records, ledger.records)
mkdirSync(outDir, { recursive: true })
const csvPath = `${outDir}/comparison.csv`
const mdPath = `${outDir}/comparison.md`
writeFileSync(csvPath, comparisonToCsv(rows))
writeFileSync(mdPath, comparisonToMarkdown(rows))
console.log(JSON.stringify({ fixture: true, rows: rows.length, csvPath, mdPath, dir: dirname(csvPath) }, null, 2))
