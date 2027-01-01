// Track B3: coverage card unknown handling.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  COVERAGE_FIXTURES,
  displayCoverageCount,
  subjectCoverageComplete,
} from '../forms/coverage.ts'

test('unknown coverage shows unknown, not zero and not complete', () => {
  const geography = COVERAGE_FIXTURES.find((card) => card.subject === 'geography')
  assert.ok(geography)
  const unknown = geography!.cells.find((cell) => cell.status === 'unknown')
  assert.ok(unknown)
  assert.equal(displayCoverageCount(unknown!), 'unknown')
  assert.equal(subjectCoverageComplete(geography!), false)
})

test('a gap with count 0 stays a gap and is not treated as unknown', () => {
  const music = COVERAGE_FIXTURES.find((card) => card.subject === 'music')
  const gap = music?.cells.find((cell) => cell.form === 'performing')
  assert.equal(gap?.status, 'gap')
  assert.equal(displayCoverageCount(gap!), '0')
  assert.equal(subjectCoverageComplete(music!), false)
})
