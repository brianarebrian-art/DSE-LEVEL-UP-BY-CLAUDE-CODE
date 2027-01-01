// Track A4: old versus new comparison generator.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  COMPARISON_HEADERS_ZH,
  buildComparisonRows,
  comparisonToCsv,
  comparisonToMarkdown,
} from '../audit/compare.ts'
import { parseLedgerJsonl } from '../audit/ledger.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('comparison Markdown and CSV use Traditional Chinese headers', () => {
  const ledger = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  const previous = JSON.parse(read('lib/audit/fixtures/ledger-previous.json')) as {
    records: Array<{
      question_id: string | null
      locator: string | null
      stem_zh: string | null
      stem_en: string | null
      answer: string | null
    }>
  }
  const rows = buildComparisonRows(previous.records, ledger.records)
  assert.equal(rows.length, 5)
  const csv = comparisonToCsv(rows)
  const markdown = comparisonToMarkdown(rows)
  assert.equal(csv.split('\n')[0], COMPARISON_HEADERS_ZH.join(','))
  assert.match(markdown, /\| 科目 \| 題號 \| 定位 \| 決定 \|/)
  assert.match(csv, /FIX-GEO-002/)
  assert.match(markdown, /FIXTURE 修訂題/)
  assert.match(markdown, /FIXTURE 舊題：列出海岸管理措施/)
  assert.doesNotMatch(csv, /HKEAA|考評局原題/)
})
