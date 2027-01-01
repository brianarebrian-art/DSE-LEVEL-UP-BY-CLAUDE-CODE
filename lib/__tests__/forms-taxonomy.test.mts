// Track B1: taxonomy types for local form shells.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  SHELL_FORMS,
  TASK_FORMS,
  WRITTEN_PREVIEW_FORMS,
  isTaskForm,
  type FormTaxonomy,
} from '../forms/taxonomy.ts'

test('taxonomy includes the six written preview forms and four shells', () => {
  for (const form of ['data-response', 'case', 'source-based', 'structured', 'proof', 'essay']) {
    assert.equal(isTaskForm(form), true)
    assert.equal(WRITTEN_PREVIEW_FORMS.includes(form as (typeof WRITTEN_PREVIEW_FORMS)[number]), true)
  }
  assert.deepEqual(SHELL_FORMS, ['listening', 'speaking', 'sba-support', 'practical'])
  assert.equal(TASK_FORMS.includes('unknown' as never), false)
})

test('a taxonomy record can carry marks, time, weighting, year, and group relation', () => {
  const row: FormTaxonomy = {
    component: 'item',
    taskForm: 'data-response',
    materialType: 'data-table',
    pathKind: 'compulsory',
    marks: 6,
    timeMinutes: 8,
    officialWeighting: { paper: '1', section: 'C', weightPct: 30, derived: false },
    year: 2027,
    group: { groupId: 'FIX-GROUP-1', itemIndex: 1, itemCount: 3 },
  }
  assert.equal(row.year, 2027)
  assert.equal(row.group?.itemCount, 3)
})
