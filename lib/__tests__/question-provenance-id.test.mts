// Question provenance shows only what the records hold (UX loop 12, P1-G, 2026-09-30).
//
// Each question has an ID; the records do not hold a per-question syllabus year or
// revision date. The disclosure shows the ID and the transparency page says the
// other two are not recorded, instead of inventing them.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const pick = <T,>(m: T): T => ((m as { default?: T }).default ?? m)
const T = pick(await import('../../data/questions/types.ts'))

test('the disclosure does not print the raw question id; the report still sends it', () => {
  const src = read('components/QuestionProvenance.tsx')
  const code = src.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '')
  assert.doesNotMatch(code, /題號 |Question ID /)
  assert.doesNotMatch(code, /font-mono/)
  assert.match(code, /<ReportQuestionButton questionId=\{questionId\}/)
  assert.match(read('components/ReportQuestionButton.tsx'), /Question ID: \$\{questionId\}/)
  assert.doesNotMatch(read('components/ReportQuestionButton.tsx'), /font-mono text-\[11px\].*questionId/)
})

test('no syllabus year, revision date or reviewer is shown, because none is recorded per question', () => {
  const code = read('components/QuestionProvenance.tsx').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '')
  assert.doesNotMatch(code, /課綱年份|修訂日期|syllabus year|revised on|reviewed by|覆核人/i)
})

test('the question type has no per-question syllabus or revision field to show', () => {
  const types = read('data/questions/types.ts')
  assert.doesNotMatch(types, /syllabusYear|syllabusVersion|revisedAt|updatedAt|lastReviewed/, 'a new field exists: show it in QuestionProvenance and update /transparency')
  assert.ok(T, 'types module loads')
})

test('the transparency page says both are not recorded', () => {
  const page = read('app/transparency/TransparencyClient.tsx')
  // Wording updated with the per-question label: unknown where no record exists.
  assert.match(page, /課題層面對照、未逐題驗證，更新日期唔係逐題修訂日期/)
  assert.match(page, /topic-level mapping, not verified question by question, and not a per-question revision date/)
})

test('AI draft and no registered-teacher review are stated, bilingually', () => {
  const page = read('app/transparency/TransparencyClient.tsx')
  assert.match(page, /AI 協作嘅初稿/)
  assert.match(page, /AI-assisted draft/)
  assert.match(page, /題目未經註冊教師審定/)
  assert.match(page, /not been reviewed by registered teachers/)
  const label = read('lib/questionProvenance.ts')
  assert.match(label, /AI 協作初稿，經自動檢查；未經註冊教師逐題審定/)
  assert.match(label, /AI-assisted draft, automated checks only; not reviewed question by question by a registered teacher/)
})
