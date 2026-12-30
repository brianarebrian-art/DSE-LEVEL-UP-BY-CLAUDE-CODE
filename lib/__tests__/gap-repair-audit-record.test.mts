import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TASK_FORMS, MODALITIES } from '../gap-repair/taxonomy.ts'
import { FIXTURE_AUDIT_RECORDS, cloneFixture, FIXTURE_AUDIT_BY_FORM } from '../gap-repair/audit-fixtures.ts'
import { validateAuditRecord } from '../gap-repair/validate-audit-record.ts'
import { blueprintState, blueprintStatusLabel, readBlueprint } from '../gap-repair/blueprint.ts'
import { metadataHasAnswerLeak } from '../gap-repair/answer-leak.ts'

test('every task form fixture is a valid audit record', () => {
  assert.equal(FIXTURE_AUDIT_RECORDS.length, TASK_FORMS.length)
  for (const record of FIXTURE_AUDIT_RECORDS) {
    const result = validateAuditRecord(record)
    assert.equal(result.ok, true, `${record.task_form}: ${result.issues.map((i) => i.message).join('; ')}`)
    assert.match(record.question_id, /^fixture-/)
    assert.match(record.pair_id, /^fixture-/)
  }
})

test('every modality is covered by a fixture record', () => {
  const covered = new Set(FIXTURE_AUDIT_RECORDS.map((record) => record.modality))
  for (const modality of MODALITIES) {
    assert.equal(covered.has(modality), true, modality)
  }
})

test('unknown task_form is rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.short_answer)
  ;(record as { task_form: string }).task_form = 'not_a_form'
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'unknown_vocabulary'), true)
})

test('missing required field is rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.essay) as unknown as Record<string, unknown>
  delete record.pair_id
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'missing_field' && issue.message.includes('pair_id')), true)
})

test('answer tokens in findings are rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.short_answer)
  record.findings = ['The correct answer is option B.']
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'answer_token'), true)
})

test('figure-required without figure or alt text is rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.practical)
  record.material_dependency = 'figure_required'
  record.language_pair.zh.figure = { present: false, alt: null }
  record.language_pair.en.figure = { present: true, alt: '' }
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'figure_required'), true)
})

test('bilingual pair mismatch in form is rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.structured)
  record.language_pair.en.task_form = 'essay'
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'pair_mismatch'), true)
})

test('bilingual pair mismatch in marks is rejected', () => {
  const record = cloneFixture(FIXTURE_AUDIT_BY_FORM.proof)
  record.language_pair.en.marks = record.marks + 1
  const result = validateAuditRecord(record)
  assert.equal(result.ok, false)
  assert.equal(result.issues.some((issue) => issue.code === 'pair_mismatch'), true)
})

test('old questions without blueprint stay usable and show a missing label', () => {
  const oldQuestion = { id: 'legacy-1', type: 'mc', content: 'Fixture stem only.', blueprint: undefined }
  assert.equal(readBlueprint(oldQuestion), null)
  assert.equal(blueprintState(oldQuestion), 'missing')
  assert.equal(blueprintStatusLabel('missing', false), '尚未標示題目藍圖')
  assert.equal(blueprintStatusLabel('missing', true), 'Blueprint not labelled yet')
})

test('incomplete blueprint is a label state, not a crash', () => {
  const broken = { blueprint: { task_form: 'essay' } }
  assert.equal(readBlueprint(broken), null)
  assert.equal(blueprintState(broken), 'incomplete')
})

test('metadata leak scan flags answer wording', () => {
  assert.equal(metadataHasAnswerLeak({ findings: '正確答案是甲' }), true)
  assert.equal(metadataHasAnswerLeak({ findings: 'Label the form as structured.' }), false)
})
