import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { COVERAGE_FIXTURES, coverageForSubject, weightingLabel } from '../gap-repair/coverage-fixture.ts'
import { subjects } from '../../data/subjects.ts'

test('every active subject has a coverage fixture with source and verified_at', () => {
  for (const subject of subjects) {
    const coverage = coverageForSubject(subject.id)
    assert.ok(coverage, subject.id)
    assert.equal(coverage?.source, 'fixture-gap-repair-20261230')
    assert.equal(coverage?.verified_at, '2026-12-30')
    assert.equal(coverage?.official_weighting, null)
  }
  assert.equal(COVERAGE_FIXTURES.length, subjects.length)
})

test('unknown weighting stays unknown and no percentage is invented', () => {
  assert.equal(weightingLabel(null, false), '官方比重：未知')
  assert.equal(weightingLabel(null, true), 'Official weighting: unknown')
  for (const coverage of COVERAGE_FIXTURES) {
    assert.equal(coverage.official_weighting, null)
    const blob = JSON.stringify(coverage)
    assert.equal(/%/.test(blob), false, coverage.subject)
  }
})

test('music and visual arts gaps are labelled honestly', () => {
  const music = coverageForSubject('music')
  const arts = coverageForSubject('visual-arts')
  assert.ok(music?.not_covered.some((line) => line.id === 'listening'))
  assert.ok(arts?.not_covered.some((line) => line.id === 'artwork'))
})

test('subject page wires the coverage card', () => {
  const view = readFileSync('app/subjects/[subject]/SubjectDetailView.tsx', 'utf8')
  assert.match(view, /CoverageCard/)
})

test('coverage fixture does not import HKEAA-derived paper formats', () => {
  const src = readFileSync('lib/gap-repair/coverage-fixture.ts', 'utf8')
  assert.equal(src.includes('dse-paper-formats'), false)
})
