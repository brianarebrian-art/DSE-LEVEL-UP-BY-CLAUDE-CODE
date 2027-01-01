// Track B4: non-written shells stay honest and flags default off.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { shellFlagState } from '../forms/flags.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const src = readFileSync(join(ROOT, 'components/forms/NonWrittenShell.tsx'), 'utf8')

test('shell flags default off', () => {
  assert.deepEqual(shellFlagState(), {
    listening: false,
    speaking: false,
    sbaSupport: false,
    practical: false,
  })
})

test('shell copy labels gaps and does not claim SBA or AI marking', () => {
  assert.match(src, /不能當作完整聆聽練習/)
  assert.match(src, /不是學校校本評核/)
  assert.match(src, /視藝評賞/)
  assert.match(src, /沒有自動評分|not auto-marked/)
  assert.doesNotMatch(src, /AI grading|AI 批改/)
})
