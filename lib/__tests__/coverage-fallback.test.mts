// Subject coverage wording without per-subject assessment metadata
// (refinement loop 2, 2026-09-30; prompt §15–§16, ASSESSMENT_METADATA_DEFERRED).
// Not every subject has an oral or a practical, and the site has no reliable
// per-subject component data, so it neither says "complete" nor "not covered" per item.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const code = (p: string) =>
  readFileSync(p, 'utf8').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

test('subject cards and summaries use the neutral fallback', () => {
  // 中性講法而家喺 dictionary introB（全站層面，唔逐科標示），科目頁有顯示。
  const cards = code('app/subjects/SubjectsView.tsx')
  assert.match(cards, /tl\.introB/)
  const dict = code('lib/dictionary.ts')
  assert.match(dict, /本站未有聆聽、說話、實作同校本評核練習/)
  assert.match(dict, /There is no listening, speaking, practical or school-based assessment practice here/)
  for (const f of ['app/subjects/SubjectsView.tsx', 'app/subjects/page.tsx', 'lib/dictionary.ts']) {
    const s = code(f)
    assert.doesNotMatch(s, /口試、實作：未涵蓋|書寫、口試同實作題型未涵蓋|書寫、口試及實作題型暫未涵蓋|oral \/ practical: not covered/, f)
    assert.doesNotMatch(s, /✅\s*完整|全面覆蓋|fully covered/i, f)
  }
})
