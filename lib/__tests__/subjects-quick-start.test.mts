// /subjects: start a session from the subject list (UX loop 5, 2026-09-30).
//
// Each card used to be one link to the subject page, with 開始練習 written at the
// bottom; the student then had to find 立即開始 on the subject page. The card now
// holds two separate links: the subject name (stretched over the card, to the
// subject page as before) and 開始 10 題 (straight to a session).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const src = readFileSync(join(ROOT, 'app/subjects/SubjectsView.tsx'), 'utf8')
const code = src.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '')
const card = code.slice(code.indexOf('const SubjectCard'), code.indexOf('const ComingSoonCard'))

test('live cards use published inventory to select MC or written practice and cap the session', () => {
  assert.match(card, /livePracticePath\(s\.id, null, counts\)/)
  assert.match(card, /inventory === null/)
  assert.match(card, /Math\.min\(SESSION_SIZE, inventory\.mc\)/)
  // The count comes from SESSION_SIZE, never a literal.
  assert.match(card, /開始 \$\{size\} 題/)
  assert.doesNotMatch(card, /開始 10 題|Start 10 questions/)
})

test('the subject page is still one tap away, through the subject name', () => {
  // 科目名連結拉伸成全卡（after:inset-0），本身 44px 高。
  assert.match(card, /<Link\s+href=\{`\/subjects\/\$\{s\.id\}`\}\s+className="inline-flex min-h-11 items-center after:absolute after:inset-0/)
  // The start link sits above the stretched link, or taps on it would open the subject page.
  assert.match(card, /href=\{withAttribution\(startHref, search\)\}[\s\S]{0,400}className="btn-secondary relative z-10/)
})

test('links are not nested and the card no longer says 開始練習 while opening the subject page', () => {
  // The card's root is a <div> (左圖右文 flex-row), with three sibling links:
  // subject name (stretched), start, and topics & papers. None nested.
  assert.match(card, /return \(\s*<div className=\{`group relative flex flex-row/)
  assert.equal(card.match(/<Link\b/g)?.length, 3)
  assert.doesNotMatch(card, /tl\.startPractice/)
})

test('the start link is a 48px target with a name that includes its visible text', () => {
  const start = card.indexOf('href={withAttribution(startHref, search)}')
  assert.ok(start > 0, 'start link in card')
  const link = card.slice(start, card.indexOf('</Link>', start))
  // btn-secondary 喺 globals 定義 min-height 48px（桌面 44px）。
  assert.match(link, /btn-secondary relative z-10/)
  const css = readFileSync(join(ROOT, 'app/globals.css'), 'utf8')
  assert.match(css, /\.btn-secondary \{\s*min-height: 48px;/)
  assert.match(link, /aria-label=\{en \? `\$\{s\.nameEn\}: \$\{startLabel\}` : `\$\{s\.name\}：\$\{startLabel\}`\}/)
  assert.match(link, /\{startLabel\}/)
})

test('the printable-paper mode keeps an entry on this page, after the subject grid', () => {
  const grid = code.indexOf('sortGroup(matched)')
  const paper = code.indexOf('href="/paper-warrior"')
  assert.ok(grid > 0 && paper > grid, 'paper-warrior link after the grid')
})
