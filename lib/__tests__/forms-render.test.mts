// Track B2: fixture forms exist for practice and print preview.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FORM_FIXTURES, fixtureByForm } from '../forms/fixtures.ts'
import { WRITTEN_PREVIEW_FORMS } from '../forms/taxonomy.ts'
import { localFormsPreviewOpen, shellFlagState } from '../forms/flags.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

test('each written preview form has an original FIXTURE item', () => {
  for (const form of WRITTEN_PREVIEW_FORMS) {
    const item = fixtureByForm(form)
    assert.ok(item, form)
    assert.equal(item?.fixture, true)
    assert.match(item?.stemZh ?? '', /[\u4e00-\u9fff]|FIXTURE|證明|解釋|根據|閱讀|交通/)
    assert.ok((item?.parts.length ?? 0) > 0)
  }
  assert.equal(FORM_FIXTURES.length, 6)
})

test('local form preview and shell flags default closed', () => {
  assert.equal(localFormsPreviewOpen('development', undefined), false)
  assert.equal(localFormsPreviewOpen('production', 'true'), false)
  assert.equal(localFormsPreviewOpen('development', 'true'), true)
  const shells = shellFlagState()
  assert.deepEqual(shells, {
    listening: false,
    speaking: false,
    sbaSupport: false,
    practical: false,
  })
})

test('practice and print renderers exist and do not claim auto-marking', () => {
  const practice = readFileSync(join(ROOT, 'components/forms/TaskFormPractice.tsx'), 'utf8')
  const printView = readFileSync(join(ROOT, 'components/forms/TaskFormPrint.tsx'), 'utf8')
  const fixtures = readFileSync(join(ROOT, 'lib/forms/fixtures.ts'), 'utf8')
  assert.match(practice, /selfCheckEn/)
  assert.match(fixtures, /不設自動評分/)
  assert.match(fixtures, /not auto-marked/)
  assert.match(printView, /不是考評局試卷|Not an HKEAA paper/)
  assert.doesNotMatch(practice, /<svg/)
  assert.doesNotMatch(printView, /<svg/)
})
