import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { SHELL_FLAG_DEFAULTS, SHELL_FLAGS, isShellEnabled } from '../gap-repair/flags.ts'

test('every non-written shell flag defaults off', () => {
  for (const flag of SHELL_FLAGS) {
    assert.equal(SHELL_FLAG_DEFAULTS[flag], false)
    assert.equal(isShellEnabled(flag, { env: {}, localOn: false, allowLocal: true }), false)
  }
})

test('a local flag can open one shell without opening the others', () => {
  assert.equal(isShellEnabled('listening', { env: {}, localOn: true, allowLocal: true }), true)
  assert.equal(isShellEnabled('speaking', { env: {}, localOn: false, allowLocal: true }), false)
})

test('shells state what they do not do', () => {
  const src = readFileSync('components/gap-repair/ModuleShells.tsx', 'utf8')
  assert.match(src, /不是校本評核/)
  assert.match(src, /不預測等級/)
  assert.match(src, /不使用 AI 批改/)
  assert.equal(src.includes('recording upload'), false)
})

test('speaking shell does not upload or store voice', () => {
  const src = readFileSync('components/gap-repair/ModuleShells.tsx', 'utf8')
  assert.match(src, /不會上載或儲存錄音/)
  assert.equal(/getUserMedia|MediaRecorder/.test(src), false)
})
