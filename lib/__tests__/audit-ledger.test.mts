// Track A1: audit ledger types, validators, and FIXTURE records.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseLedgerJsonl, validateLedgerCollection } from '../audit/ledger.ts'
import { parseLedgerObject } from '../audit/validate.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('FIXTURE ledger-ok.jsonl parses with zero errors', () => {
  const result = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  assert.equal(result.errors.length, 0, JSON.stringify(result.errors))
  assert.equal(result.records.length, 5)
  assert.equal(result.records.filter((row) => row.decision === 'replace')[0]?.replaced, true)
  assert.equal(result.records.filter((row) => row.subject === 'chinese')[0]?.single_language, true)
})

test('broken FIXTURE ledger reports line numbers and reasons', () => {
  const result = parseLedgerJsonl(read('lib/audit/fixtures/ledger-broken.jsonl'))
  assert.equal(result.records.length, 1)
  const lines = result.errors.map((error) => error.line)
  assert.deepEqual(lines, [2, 3, 4])
  assert.match(result.errors[0].reason, /decision/)
  assert.match(result.errors[1].reason, /revise and replace/)
  assert.match(result.errors[2].reason, /unknown fields|question_id or locator/)
})

test('unknown ledger fields are rejected', () => {
  const parsed = parseLedgerObject(
    {
      subject: 'geography',
      question_id: 'FIX-1',
      locator: null,
      decision: 'retain',
      severity: null,
      problem: null,
      final_stem_zh: null,
      final_stem_en: null,
      options_zh: [],
      options_en: [],
      answer: null,
      explanation_zh: null,
      explanation_en: null,
      topic_tag: 'coasts',
      level_tag: 'core',
      difficulty_tag: 'medium',
      estimated_minutes: null,
      change_reason: null,
      evidence_2027: null,
      drive_evidence: null,
      recheck_result: 'pass',
      single_language: false,
      replaced: false,
      replacement_ref: null,
      mystery: 1,
    },
    9,
  )
  assert.equal(parsed.error?.line, 9)
  assert.match(parsed.error?.reason ?? '', /unknown fields: mystery/)
})

test('replace without original question_id fails', () => {
  const parsed = parseLedgerObject(
    {
      subject: 'geography',
      question_id: null,
      locator: 'fixture://geo FIXTURE stem text here',
      decision: 'replace',
      severity: 'P0',
      problem: 'x',
      final_stem_zh: 'FIXTURE 題幹',
      final_stem_en: 'FIXTURE stem',
      options_zh: [],
      options_en: [],
      answer: 'A',
      explanation_zh: '解析',
      explanation_en: 'Explain',
      topic_tag: 'coasts',
      level_tag: 'core',
      difficulty_tag: 'medium',
      estimated_minutes: 4,
      change_reason: 'x',
      evidence_2027: 'FIXTURE outline',
      drive_evidence: null,
      recheck_result: 'not_run',
      single_language: false,
      replaced: true,
      replacement_ref: null,
    },
    3,
  )
  assert.match(parsed.error?.reason ?? '', /original question_id/)
})

test('duplicate ids and unlinked examined removals are reported', () => {
  const ok = parseLedgerJsonl(read('lib/audit/fixtures/ledger-ok.jsonl'))
  const dup = [...ok.records, ok.records[0]]
  const examined = new Set(['geography::coasts', 'geography::sustainable-city'])
  const collection = validateLedgerCollection(dup, examined)
  assert.deepEqual(collection.duplicates, ['id:FIX-GEO-001'])
  const unlinked = ok.records.map((row) =>
    row.question_id === 'FIX-GEO-004' ? { ...row, replacement_ref: null } : row,
  )
  const gaps = validateLedgerCollection(unlinked, examined)
  assert.equal(gaps.coverageGaps.length, 1)
  assert.equal(gaps.coverageGaps[0]?.question_id, 'FIX-GEO-004')
})
