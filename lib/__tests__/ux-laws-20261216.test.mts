import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(p, 'utf8')

test('UX laws doc maps all nine laws and bans fake progress', () => {
  const doc = read('docs/ux-laws-20261216.md')
  for (const law of ['Jakob', 'Hick', 'Fitts', 'Von Restorff', 'Doherty', 'Miller', 'Goal-Gradient', 'Aesthetic', 'Peak-End']) {
    assert.match(doc, new RegExp(law))
  }
  assert.match(doc, /唔做假進度/)
})

test('monthly report: one distinct primary action, large targets, honest end', () => {
  const s = read('app/guardians/report/MonthlyReportClient.tsx')
  assert.equal((s.match(/btn-primary/g) ?? []).length, 1)
  assert.match(s, /btn-primary pressable/)
  assert.match(s, /min-h-\[52px\]/)
  assert.match(s, /上面每一節都真係發生過/)
  assert.doesNotMatch(s, /streak|連續打卡|就快升級/)
})

test('accessibility statement does not claim full WCAG conformance', () => {
  const s = read('app/accessibility/AccessibilityClient.tsx')
  assert.match(s, /唔會聲稱完全符合/)
  assert.match(s, /AXE_CHECK/)
})

test('perf p75 is labelled lab data, not field data', () => {
  const s = read('components/PerfP75Section.tsx')
  assert.match(s, /實驗室數據，唔係真實用戶數據/)
  assert.match(s, /p75/)
})
