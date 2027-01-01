// Reading-settings entry in the page header (UX loop 18; Yuna decision 1, 2026-09-30;
// audit-fix 2026-12-12: pill button with visible label, all widths).
//
// The bottom-left floating button covered content. It now sits in the header at
// every width with visible text; the floating button hides only when the page
// has a header button, so no page loses its reading-settings entry.
// The bottom-right emotional support button stays where it was.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const panel = read('components/A11yPanel.tsx')
// D14（2026-12-16）：掣拆去輕模組 A11yButton.tsx，面板只 re-export，
// Navbar 唔再拖成個面板入初始 JS。行為斷言跟去新檔，唔放寬。
const buttonFile = read('components/A11yButton.tsx')
const css = read('app/globals.css')

function buttonSource(): string {
  const at = buttonFile.indexOf('export function A11yButton(')
  assert.ok(at > 0, 'A11yButton is exported from A11yButton.tsx')
  return buttonFile.slice(at, buttonFile.indexOf('\n}\n', at))
}

test('the header button opens the same panel, is a labelled pill at all widths', () => {
  const btn = buttonSource()
  assert.match(btn, /data-a11y-trigger/)
  assert.match(btn, /window\.dispatchEvent\(new Event\(OPEN_A11Y_EVENT\)\)/)
  assert.match(buttonFile, /export const OPEN_A11Y_EVENT = 'dse-open-a11y'/)
  assert.match(panel, /export \{ A11yButton, OPEN_A11Y_EVENT \} from '@\/components\/A11yButton'/)
  assert.match(btn, /aria-haspopup="dialog"/)
  assert.match(btn, /aria-label=\{en \? 'Open reading settings' : '開啟閱讀設定'\}/)
  assert.match(btn, /\{en \? 'Reading settings' : '閱讀設定'\}/, 'visible label')
  const cls = btn.match(/className=\{`([^`]+)`\}/)![1]
  // btn-secondary 提供 pill 外觀；!min-h-[44px] 係 px 保底觸控高（≥44）。
  for (const c of ['btn-secondary', '!min-h-[44px]', 'shrink-0', 'whitespace-nowrap']) assert.ok(cls.split(/\s+/).includes(c), c)
  assert.ok(!cls.split(/\s+/).includes('md:hidden'), 'not phone-only')
  // The footer link still opens the panel with the same event name.
  assert.match(read('components/Footer.tsx'), /new Event\('dse-open-a11y'\)/)
})

test('the floating button hides at all widths only when the page has a header button', () => {
  assert.match(panel, /a11y-fab btn-secondary no-print fixed floating-bottom floating-left z-50 !min-h-\[44px\] shrink-0 whitespace-nowrap/)
  assert.match(panel, /open \? 'pointer-events-none opacity-0'/)
  // Unconditional (all widths): header pill is always present where rendered.
  assert.match(css, /^body:has\(\[data-a11y-trigger\]\) \.a11y-fab \{ display: none; \}$/m)
  // Phone pages with a header button, plus practice immersives (sticky A11y always on).
  const hides = css.match(/[^\n{}]*\.a11y-fab[^{]*\{[^}]*display:\s*none/g) ?? []
  assert.ok(hides.length >= 1 && hides.length <= 2, `unexpected a11y-fab hide rules: ${hides.join(' | ')}`)
  assert.ok(hides.some((h) => /body:has\(\[data-a11y-trigger\]\)/.test(h)))
  assert.ok(hides.some((h) => /body:has\(\.practice-session\)/.test(h)), 'practice immersive hides the FAB')
})

test('every header students see carries the button', () => {
  const sites = {
    'components/Navbar.tsx': /<A11yButton \/>/,
    // 練習沉浸：A11y 常駐 sticky 頂欄（含桌面 !inline-flex）。
    'app/practice/PracticeSession.tsx': /<A11yButton className="!inline-flex" \/>/,
    'app/practice/LongPracticeSession.tsx': /<A11yButton className="!inline-flex" \/>/,
  }
  for (const [file, re] of Object.entries(sites)) {
    const src = read(file)
    assert.match(src, /import \{ A11yButton \} from '@\/components\/(A11yPanel|A11yButton)'/, file)
    assert.match(src, re, file)
  }
  // In the practice session it sits in the sticky top row, so it stays reachable mid-question.
  const s = read('app/practice/PracticeSession.tsx')
  const sticky = s.indexOf('practice-sticky-head')
  const btn = s.indexOf('<A11yButton', sticky)
  const headEnd = s.indexOf('</div>', s.indexOf('role="progressbar"', sticky))
  assert.ok(sticky > 0 && sticky < btn && btn < headEnd)

  // Long written session must opt into .practice-session so desktop FAB hides
  // while the sticky header A11yButton stays (!inline-flex). Without the class,
  // md+ shows both controls opening the same panel.
  const long = read('app/practice/LongPracticeSession.tsx')
  assert.match(long, /className="practice-session min-h-screen/)
  const longBtn = long.indexOf('<A11yButton className="!inline-flex"')
  const longSession = long.indexOf('practice-session')
  assert.ok(longSession > 0 && longSession < longBtn, 'A11yButton sits inside practice-session root')
})

test('opening from far away moves focus into the panel and back on close', () => {
  assert.match(panel, /openerRef\.current = document\.activeElement instanceof HTMLElement \? document\.activeElement : null/)
  assert.match(panel, /if \(openerRef\.current\) closeRef\.current\?\.focus\(\)/)
  assert.match(panel, /if \(opener\?\.isConnected\) opener\.focus\(\)/)
  assert.match(panel, /ref=\{closeRef\}\s+onClick=\{\(\) => setOpen\(false\)\}/)
})

test('emotional support has no floating button; entry lives in shell navigation', () => {
  const g = read('components/GlobalA11y.tsx')
  assert.doesNotMatch(g, /floating-bottom|right-4/)
  assert.match(read('components/BottomNav.tsx'), /'\/relax'/)
  assert.match(read('components/Footer.tsx'), /href="\/relax"/)
  assert.doesNotMatch(g, /a11y-fab|data-a11y-trigger/)
  assert.doesNotMatch(css, /body:has\(\[data-a11y-trigger\]\)[^{]*(sos|support)/i)
})

test('practice headers wrap instead of squeezing the subject name vertical (en, 2026-12-23)', () => {
  // English header: Back + "English Language" + "Question 1 / 10" + More +
  // "Reading settings" cannot fit one phone row. The row must wrap and the
  // subject keeps a minimum width, so it never breaks letter by letter and
  // the reading-settings pill is never pushed off screen.
  const s = read('app/practice/PracticeSession.tsx')
  assert.match(s, /flex flex-wrap items-center gap-x-2 gap-y-1\.5 text-sm/)
  assert.match(s, /min-w-\[8\.5rem\] flex-1 break-normal/)
  assert.doesNotMatch(s, /flex-1 break-words text-\[13px\]/)
  assert.match(s, /whitespace-nowrap text-sm sm:text-base text-ink tabular-nums/)
  // 2026-12-23 真機截圖（大字級）：右邊工具組本身闊過手機畫面，
  // shrink-0 會令 Reading settings 出界截斷。工具組要自己換行。
  assert.match(s, /ml-auto flex max-w-full flex-wrap items-center justify-end gap-1\.5/)
  assert.doesNotMatch(s, /ml-auto flex items-center gap-1\.5 shrink-0/)
  for (const file of ['app/practice/LongPracticeSession.tsx', 'app/practice/SetTextMixedSession.tsx']) {
    const src = read(file)
    assert.match(src, /flex flex-wrap items-center justify-between gap-x-2 gap-y-1\.5/, file)
    assert.match(src, /flex min-w-\[8\.5rem\] flex-1 items-center gap-2/, file)
    assert.match(src, /min-w-\[7rem\] flex-1 break-normal text-\[13px\]/, file)
    assert.match(src, /ml-auto flex max-w-full flex-wrap items-center justify-end gap-2/, file)
  }
})
