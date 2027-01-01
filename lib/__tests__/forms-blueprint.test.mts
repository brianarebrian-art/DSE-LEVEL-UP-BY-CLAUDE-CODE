// Track B6: missing blueprint fields block student preview.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BLUEPRINT_MISSING,
  BLUEPRINT_OK,
  canRenderToStudentPreview,
  missingBlueprintFields,
} from '../forms/blueprint.ts'

test('complete FIXTURE blueprint can enter student preview', () => {
  assert.deepEqual(missingBlueprintFields(BLUEPRINT_OK), [])
  assert.equal(canRenderToStudentPreview(BLUEPRINT_OK), true)
})

test('missing blueprint fields are listed and block student preview', () => {
  const missing = missingBlueprintFields(BLUEPRINT_MISSING)
  assert.deepEqual(missing, ['materialType', 'timeMinutes', 'stemEn'])
  assert.equal(canRenderToStudentPreview(BLUEPRINT_MISSING), false)
})
