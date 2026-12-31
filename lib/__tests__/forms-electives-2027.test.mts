// Track B5: 2027 elective overlay for the local matrix.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  ELECTIVE_MATRIX_2027,
  geographyFieldworkIds,
  musicHasElectiveProject,
} from '../forms/electives2027.ts'

test('2027 geography fieldwork has only the two verified units', () => {
  assert.deepEqual(geographyFieldworkIds(), [
    'managing-coastal-environment',
    'building-a-sustainable-city',
  ])
  assert.equal(geographyFieldworkIds().includes('changing-industrial-location'), false)
  const geography = ELECTIVE_MATRIX_2027.find((row) => row.subject === 'geography')
  assert.equal(geography?.choose, 1)
  assert.equal(geography?.units[0]?.en, 'Managing Coastal Environment')
  assert.match(geography?.noteEn ?? '', /Changing Industrial Location/)
})

test('2027 music has no elective project paper', () => {
  assert.equal(musicHasElectiveProject(), false)
  const music = ELECTIVE_MATRIX_2027.find((row) => row.subject === 'music')
  assert.equal(music?.units.length, 0)
})

test('Ethics Paper 2 Unit 1 Buddhism is labelled Chinese only', () => {
  const ethics = ELECTIVE_MATRIX_2027.find((row) => row.subject === 'ethics-religious')
  const buddhism = ethics?.units.find((unit) => unit.id === 'buddhism')
  assert.match(buddhism?.languageNoteEn ?? '', /Chinese only/)
  assert.match(buddhism?.languageNoteZh ?? '', /只設中文/)
})
