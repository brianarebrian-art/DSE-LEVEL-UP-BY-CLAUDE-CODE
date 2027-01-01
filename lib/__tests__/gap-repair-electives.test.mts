import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { coverageCountLabel, electivePathCoverage } from '../gap-repair/elective-coverage-fixture.ts'
import { hasElectives, electiveRules } from '../electives.ts'

test('a path with zero coverage reports zero', () => {
  const row = electivePathCoverage('buddhism')
  assert.equal(row.coverage_count, 0)
  assert.equal(coverageCountLabel(0, false), '覆蓋：0')
  assert.equal(coverageCountLabel(0, true), 'Coverage: 0')
})

test('unknown coverage stays unknown', () => {
  assert.equal(coverageCountLabel(null, false), '覆蓋：未知')
})

test('subjects with electives still expose every path from the existing elective API', () => {
  assert.equal(hasElectives('physics'), true)
  const units = electiveRules('physics').flatMap((rule) => rule.units)
  assert.ok(units.length > 0)
  for (const unit of units) {
    const row = electivePathCoverage(unit.id)
    assert.equal(row.coverage_count, 0)
  }
})

test('matrix and subject page keep empty paths visible and label route type in text', () => {
  const matrix = readFileSync('components/gap-repair/ElectiveCoverageMatrix.tsx', 'utf8')
  const view = readFileSync('app/subjects/[subject]/SubjectDetailView.tsx', 'utf8')
  assert.match(matrix, /覆蓋：0|Coverage: 0|coverageCountLabel/)
  assert.match(matrix, /Compulsory/)
  assert.match(matrix, /Optional/)
  assert.match(matrix, /必修/)
  assert.match(matrix, /選修/)
  assert.match(view, /ElectiveCoverageMatrix/)
  assert.match(view, /ElectiveSelector/)
})

test('elective coverage fixture does not import paper formats', () => {
  const src = readFileSync('lib/gap-repair/elective-coverage-fixture.ts', 'utf8')
  assert.equal(src.includes('dse-paper-formats'), false)
})
