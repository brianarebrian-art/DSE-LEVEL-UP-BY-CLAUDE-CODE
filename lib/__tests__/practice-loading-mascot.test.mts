// 2026-12-12 載入體驗升級：吉祥物動畫＋步驟/貼士輪換＋封頂進度＋超時重試。
// 守住幾條線：輪換文案唔入 aria-live、進度唔假裝 100%、動畫入場可見
// （opacity 唔由 0 起）、prefers-reduced-motion 全停、品牌真理唔寫錯。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const gate = readFileSync('app/practice/PracticeGate.tsx', 'utf8')
const css = readFileSync('app/globals.css', 'utf8')

test('loading mascot reuses the existing asset and stays decorative', () => {
  assert.match(gate, /src="\/illustrations\/mascot-loading\.svg"/)
  assert.match(gate, /className="mascot loading-mascot-bob/)
  assert.match(gate, /alt=""/)
  // /practice 係做題範圍，唔准用 Mascot 組件（mascot.test.mts 同步守住）。
  assert.doesNotMatch(gate, /<Mascot\b/)
})

test('rotating step and tip copy stays out of the live region', () => {
  assert.match(gate, /<p aria-hidden className="mt-1\.5/)
  assert.match(gate, /aria-hidden\n\s+className="loading-tip/)
  // 唯一常駐 live region 仍然係原本嗰句。
  assert.match(gate, /<p role="status" aria-live="polite"/)
})

test('loading indicator is indeterminate and never fakes progress', () => {
  assert.doesNotMatch(gate, /Math\.min\(90,/)
  assert.match(gate, /loading-progress-fill h-full w-1\/3/)
  assert.doesNotMatch(gate, /role="progressbar"/)
})

test('slow loading offers a tappable retry after about 10 seconds', () => {
  assert.match(gate, /LOADING_SLOW_MS = 10_000/)
  assert.match(gate, /min-h-11 touch-manipulation/)
  assert.match(gate, /window\.location\.reload\(\)/)
})

test('tips keep brand truths and never promise results', () => {
  assert.match(gate, /基本功能免費，冇廣告/)
  assert.match(gate, /Basic features are free, with no ads/)
  assert.doesNotMatch(gate, /全部免費|保證|guarantee/i)
})

test('mascot animation is transform-only, visible on entry, and stops for reduced motion', () => {
  // 只掃載入動畫段（bob keyframes 至 reduced-motion 段尾）：之前掃到檔尾，
  // 全站其他 opacity: 0 都誤中。段界搵唔到就 fail，唔好靜靜放寬。
  const start = css.indexOf('@keyframes loading-mascot-bob')
  const endMarker = '/* ══ 按鈕位置重新設計'
  const end = css.indexOf(endMarker, start)
  assert.ok(start > 0 && end > start, 'loading animation block boundaries')
  const block = css.slice(start, end)
  assert.match(block, /@keyframes loading-mascot-bob/)
  assert.match(block, /@keyframes loading-dot-bounce/)
  // 吉祥物本身 transform-only：bob keyframes 入面唔准掂 opacity。
  const bob = block.slice(0, block.indexOf('.loading-mascot-bob {'))
  assert.match(bob, /transform:/)
  assert.doesNotMatch(bob, /opacity/)
  // 入場可見：載入動畫段入面唔准有 opacity: 0（影／點／貼士最低 0.38 起）。
  assert.doesNotMatch(block, /opacity:\s*0;/)
  assert.match(
    block,
    /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.loading-mascot-bob,[\s\S]*?\.loading-mascot-shadow,[\s\S]*?\.loading-dot,[\s\S]*?\.loading-tip \{[\s\S]*?animation: none;/,
  )
  assert.match(block, /\.loading-progress-fill \{\s*animation: none;/)
})
