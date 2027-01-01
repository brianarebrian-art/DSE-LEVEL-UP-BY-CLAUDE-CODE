import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const pick = <T,>(m: T): T => ((m as { default?: T }).default ?? m)
const S = pick(await import('../resultSummary.ts'))
const O = pick(await import('../optionNotes.ts'))
const I = pick(await import('../../app/subjects/liveInventory.ts'))

test('F-001 notes alias resolves to bank topic count', () => {
  const counts: any = { subjects: { math: { total: 101, mc: 101, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0,
    topics: { more_about_probability: { total: 101, mc: 101, written: 0, text: 0, long: 0, easy: 0, medium: 0, hard: 0 } } } } }
  assert.equal(I.topicInventory(counts, 'math', 'probability')!.total, 101)
  assert.equal(I.topicInventory(counts, 'math', 'percentage')!.total, 0)
  assert.match(read('app/notes/[subject]/NotesSubjectIndex.tsx'), /筆記課題 · 練習去科目頁揀課題/)
})
test('F-002 fixed labels keep stored order, normal options shuffle', () => {
  const fixed = { options: ['表A 顯示增長', '表B 顯示下降', '表C 不變', '表D 無資料'], optionsEn: undefined }
  assert.deepEqual(O.displayOptions(fixed, () => 0).map((o: any) => o.optionId), [0, 1, 2, 3])
  assert.equal(O.optionsHaveFixedLabels(['Table A rises'], [null]), true)
  assert.equal(O.optionsHaveFixedLabels(['（A）上升'], [null]), true)
  const normal = { options: ['甲', '乙', '丙', '丁'], optionsEn: undefined }
  assert.notDeepEqual(O.displayOptions(normal, () => 0).map((o: any) => o.optionId), [0, 1, 2, 3])
})
test('F-003/F-004 skips are not wrong and weakest is deterministic', () => {
  assert.deepEqual(S.sessionCounts(1, 0, 9), { correct: 1, wrong: 0, skipped: 9, answered: 1, total: 10 })
  const rows = [
    { topic: '變分法', correct: 0, wrong: 0, skipped: 1 },
    { topic: '等差及等比數列', correct: 0, wrong: 0, skipped: 2 },
    { topic: '二次方程', correct: 1, wrong: 0, skipped: 0 },
  ]
  assert.equal(S.weakestFromBreakdown(rows), null)
  const tied = [
    { topic: '乙課題', correct: 0, wrong: 1, skipped: 0 },
    { topic: '甲課題', correct: 0, wrong: 1, skipped: 0 },
  ]
  assert.equal(S.weakestFromBreakdown(tied)!.topic, S.weakestFromBreakdown([...tied].reverse())!.topic)
  assert.equal(S.weakestFromBreakdown([{ topic: 'x', correct: 9, wrong: 1, skipped: 0 }]), null)
})
test('F-005 to F-008 visual guards present', () => {
  const css = read('app/globals.css')
  assert.match(css, /\.practice-check-bar \{\n  position: static;/)
  assert.match(css, /data-theme='cyber'\] \.practice-next-btn:disabled/)
  assert.match(read('app/practice/PracticeSession.tsx'), /已揀.*Selected|Selected/)
  assert.match(read('app/HomePageClient.tsx'), /clamp\(1\.75rem,6vw,3rem\)/)
  assert.match(read('components/Navbar.tsx'), /hidden shrink-0 2xl:block/)
})
