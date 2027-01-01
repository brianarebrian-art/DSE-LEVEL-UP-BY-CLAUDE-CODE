import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseLedgerJsonl } from './ledger.ts'
import { buildDashboardModel, type DashboardModel } from './progress.ts'

export function loadFixtureDashboard(root: string = process.cwd()): DashboardModel {
  const ledgerText = readFileSync(join(root, 'lib/audit/fixtures/ledger-ok.jsonl'), 'utf8')
  const before = JSON.parse(readFileSync(join(root, 'lib/audit/fixtures/ledger-before.json'), 'utf8')) as {
    expected_before_by_subject: Record<string, number>
    examined_topics_2027: string[]
  }
  const parsed = parseLedgerJsonl(ledgerText)
  if (parsed.errors.length > 0) {
    throw new Error(`FIXTURE ledger failed to parse: ${parsed.errors.map((error) => error.line).join(', ')}`)
  }
  return buildDashboardModel(
    parsed.records,
    new Set(before.examined_topics_2027),
    before.expected_before_by_subject,
  )
}
