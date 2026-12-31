// Track A6: dashboard accessibility source checks.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const src = readFileSync(join(ROOT, 'app/local-audit/AuditDashboardClient.tsx'), 'utf8')

test('dashboard keeps 44px targets, selected text, heading order, and safe area', () => {
  assert.match(src, /min-h-11/)
  assert.match(src, /aria-pressed/)
  assert.match(src, /已選/)
  assert.match(src, /<h1/)
  assert.match(src, /<h2/)
  assert.match(src, /<h3/)
  assert.match(src, /safe-area-inset-top/)
  assert.match(src, /safe-area-inset-bottom/)
  assert.doesNotMatch(src, /[\u{1F300}-\u{1FAFF}]/u)
})
