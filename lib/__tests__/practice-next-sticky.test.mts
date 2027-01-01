// Practice revealed state (mobile): next stays in the column, a11y control
// sits at the top-right, wrong-answer copy stays neutral.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const css = read('app/globals.css')
const session = read('app/practice/PracticeSession.tsx')
const block = css.slice(css.indexOf('/* practice-revealed-p0'), css.indexOf('/* /practice-revealed-p0 */'))

test('the next bar is sticky inside the content column and only after an answer', () => {
  assert.match(block, /position:\s*sticky;/)
  assert.match(block, /bottom:\s*max\(12px,\s*env\(safe-area-inset-bottom\)\);/)
  assert.match(block, /height:\s*56px;/)
  assert.match(block, /min-height:\s*48px;/)
  assert.match(block, /z-index:\s*20;/)
  assert.match(block, /background:\s*var\(--color-surface-raised\);/)
  assert.match(block, /border-top:\s*1px solid var\(--color-line-strong\);/)
  assert.match(block, /background:\s*var\(--color-accent-strong\);/)
  assert.match(block, /color:\s*var\(--color-on-accent\);/)
  assert.match(session, /answerState \? ' practice-session-revealed'/)
  assert.match(session, /\{answerState !== null && \(\s*<div className="practice-next-bar question-cta-row">/)
})

test('the explanation card keeps 72px under the text and uses a clay tint', () => {
  assert.match(block, /\.practice-explain\s*\{[^}]*padding-bottom:\s*calc\(72px \+ env\(safe-area-inset-bottom, 0px\)\);/)
  assert.match(block, /color-mix\(in srgb, var\(--color-ml-clay\)/)
  assert.doesNotMatch(block, /--color-rose|--color-neon/)
  assert.match(session, /practice-explain practice-miss/)
})

test('practice keeps a11y in the sticky header; the FAB stays off the next button', () => {
  // Phase 3：A11y 常駐 sticky 頂欄；練習沉浸收起 .a11y-fab，唔蓋下一題。
  assert.match(block, /body:has\(\.practice-session\) \.a11y-fab\s*\{\s*display:\s*none;/)
  assert.match(session, /practice-sticky-head/)
  assert.match(session, /<A11yButton className="!inline-flex" \/>/)
  assert.ok(Number(block.match(/\.practice-next-bar\s*\{[^}]*z-index:\s*(\d+)/)?.[1]) < 50)
  // 情緒支援浮掣已移除、練習頁 FAB 由上面規則收起，下一題列唔再留右墊，
  // 掣可以用盡內容欄闊度。右墊返嚟即係有浮掣返嚟遮掣，要重新審。
  assert.match(block, /\.practice-next-bar\s*\{[^}]*padding-right:\s*0;/)
  assert.doesNotMatch(block, /\.practice-next-bar\s*\{[^}]*padding-right:\s*(56|88)px;/)
})

test('revealed copy does not scold', () => {
  assert.match(session, /未揀中/)
  assert.match(session, /想記低原因？（可以唔揀）/)
  assert.doesNotMatch(session, /呢題失手|以後唔好收埋|💡 發現盲點/)
  assert.match(session, /pickedCause === null|useState<ReverseCause \| null>\(null\)/)
})

test('checking is a separate step: the bar stays disabled until an option is picked', () => {
  assert.match(session, /className="practice-check-bar question-cta-row"/)
  assert.match(session, /disabled=\{pendingZh === null \|\| checking\}/)
  assert.match(session, /tr\('檢查', 'Check'\)/)
  assert.match(session, /setPendingZh\(opt\.zh\)/)
  assert.doesNotMatch(session, /上一題/)
  assert.match(read('components/PracticeSyncInvite.tsx'), /想喺第二部裝置繼續？可用 Google 同步呢份進度（可選）。唔同步都得，而家呢 10 題唔會中斷。/)
  // 揭曉句拆開排版：前綴 tr + MathText 顯示所揀選項（跟介面語言）+ 正確答案。
  assert.match(session, /tr\('你選擇了「', 'You chose “'\)/)
  assert.match(session, /answerState\.selectedZh/)
  assert.match(session, /正確答案是「|正確答案已喺上面標示/)
})

test('Wave 2 sticky bar keeps retry beside next after reveal', () => {
  assert.match(session, /practice-retry-btn/)
  assert.match(session, /再試一次/)
  assert.match(block, /\.practice-retry-btn\s*\{/)
  assert.match(block, /display:\s*flex;/)
  assert.match(session, /提示（可選）/)
  assert.match(session, /aria-expanded=\{hintOpen\}/)
})
