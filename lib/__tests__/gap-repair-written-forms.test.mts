import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WRITTEN_FORM_FIXTURES, CONCEPT_DIAGNOSIS_FIXTURE } from '../gap-repair/practice-fixtures.ts'
import { applyExtraTime, extraTimeLabel } from '../gap-repair/extra-time.ts'
import { toPublicBlueprint } from '../gap-repair/blueprint.ts'
import { readFileSync } from 'node:fs'

test('written fixtures cover the required forms and stay labelled fixture', () => {
  const forms = new Set(WRITTEN_FORM_FIXTURES.map((item) => item.taskForm))
  for (const form of ['data_response', 'case', 'source_analysis', 'structured', 'proof', 'full_working', 'essay', 'writing', 'unseen_text_analysis']) {
    assert.equal(forms.has(form as typeof WRITTEN_FORM_FIXTURES[number]['taskForm']), true, form)
  }
  for (const item of WRITTEN_FORM_FIXTURES) {
    assert.match(item.id, /^fixture-/)
    assert.equal(item.question.id.startsWith('fixture-'), true)
  }
})

test('data response, case, and source analysis keep a material panel payload', () => {
  for (const form of ['data_response', 'case', 'source_analysis'] as const) {
    const item = WRITTEN_FORM_FIXTURES.find((fixture) => fixture.taskForm === form)
    assert.ok(item?.material)
    assert.ok(item?.material?.altZh)
    assert.ok(item?.material?.altEn)
  }
})

test('structured fixture has marks per subpart', () => {
  const item = WRITTEN_FORM_FIXTURES.find((fixture) => fixture.taskForm === 'structured')
  assert.ok(item?.subparts && item.subparts.length >= 2)
  assert.equal(item?.subparts?.reduce((sum, part) => sum + part.marks, 0), item?.question.marks)
})

test('figure-required fixture uses the same table-or-figure data in both languages', () => {
  const item = WRITTEN_FORM_FIXTURES.find((fixture) => fixture.id === 'fixture-gap-figure')
  assert.equal(item?.question.blueprint?.material_dependency, 'figure_required')
  assert.ok(item?.material?.altZh)
  assert.ok(item?.material?.altEn)
})

test('concept diagnosis fixture is labelled and is not treated as the official form', () => {
  assert.equal(CONCEPT_DIAGNOSIS_FIXTURE.blueprint?.concept_diagnosis_only, true)
  const pub = toPublicBlueprint(CONCEPT_DIAGNOSIS_FIXTURE)
  assert.equal(pub?.concept_diagnosis_only, true)
})

test('extra time lengthens a timer without renaming the task', () => {
  assert.equal(applyExtraTime(60, 1.5), 90)
  assert.equal(extraTimeLabel(1.25, false), '額外時間 25%')
})

test('practice cards render written-form support without adding a new practice tap target name', () => {
  const text = readFileSync('components/TextQuestionCard.tsx', 'utf8')
  const long = readFileSync('components/LongQuestionCard.tsx', 'utf8')
  assert.match(text, /WrittenFormSupport/)
  assert.match(long, /WrittenFormSupport/)
})

test('guest limit wording on the preview stays paired with signed-in practice', () => {
  const preview = readFileSync('app/preview/gap-repair/GapRepairPreviewClient.tsx', 'utf8')
  assert.match(preview, /訪客每日可以做 1 節 10 題練習，登入後無限練習/)
  assert.match(preview, /Guests may practise 1 set of 10 questions per day; signed-in practice has no daily cap/)
})
