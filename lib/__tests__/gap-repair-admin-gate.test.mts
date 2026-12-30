import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existingQuestionBlueprintLocked, gateNewQuestionSave } from '../gap-repair/admin-blueprint-store.ts'
import { readFileSync } from 'node:fs'

const complete = {
  paper: 'P1',
  component: 'written',
  section: 'A',
  task_form: 'structured',
  material_type: 'none',
  compulsory_optional: 'compulsory',
  material_dependency: 'text_sufficient',
  modality: 'written',
}

test('new question without complete blueprint is blocked', () => {
  const result = gateNewQuestionSave({ stem: 'Fixture stem', marks: 4, blueprint: { task_form: 'essay' } })
  assert.equal(result.ok, false)
  assert.match(result.message, /藍圖/)
  assert.ok(result.missing.length > 0)
})

test('new question with complete blueprint can save locally', () => {
  const result = gateNewQuestionSave({ stem: 'Fixture stem', marks: 4, blueprint: complete })
  assert.equal(result.ok, true)
})

test('metadata leak is warned but does not invent a student-facing field', () => {
  const result = gateNewQuestionSave({
    stem: 'Fixture stem',
    marks: 4,
    blueprint: { ...complete, findings: 'The correct answer is listed here.' },
  })
  assert.equal(result.ok, true)
  assert.ok(result.leaks.length > 0)
})

test('existing questions keep blueprint fields read-only', () => {
  const locked = existingQuestionBlueprintLocked()
  assert.equal(locked.readOnly, true)
  assert.match(locked.message, /只讀/)
})

test('migration draft is marked NOT APPLIED', () => {
  const sql = readFileSync('supabase/migrations/20261230180000_question_blueprint.DRAFT.sql', 'utf8')
  assert.match(sql, /NOT APPLIED/)
  assert.match(sql, /Rollback notes/)
  assert.match(sql, /Egress impact estimate method/)
})
