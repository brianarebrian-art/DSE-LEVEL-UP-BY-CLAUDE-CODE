import { heroSection } from './helpers/home-source.mts'
// P1 homepage path, practice thumb-zone gutter, and sign-in timing.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

test('homepage primary path is the no-sign-in subject picker; secondary is outline', () => {
  const home = read('app/HomePageClient.tsx')
  const hero = heroSection(home)
  assert.match(hero, /id="quick-start"/)
  assert.equal('揀'.codePointAt(0), 0x63c0)
  assert.match(hero, /<QuickStartGrid labelledBy="quick-start-label"/)
  assert.doesNotMatch(hero, /擇科|撿科/)
  const practice = read('app/practice/PracticeSession.tsx')
  assert.match(practice, /未揀中/)
  assert.doesNotMatch(practice, /未擇中|未撿中/)
  assert.match(hero, /睇我的進度/)
  assert.match(hero, /href="\/dashboard"/)
  assert.match(hero, /prefetch=\{false\}/)
  // 次要入口係 btn-text（44px、透明底），唔同主 CTA 搶眼。
  assert.match(hero, /href="\/dashboard"\s+prefetch=\{false\}\s+className="btn-text/)
  assert.doesNotMatch(hero, /--color-neon|bg-rose/)
  const grid = home.slice(home.indexOf('function QuickStartGrid'), home.indexOf('function PracticeDemo'))
  // 快選格 56px 高、btn-secondary 描邊，唔係主色實心。
  assert.match(grid, /!min-h-\[56px\]/)
  assert.match(grid, /btn-secondary/)
  assert.doesNotMatch(grid, /prefetch=\{false\}/)
})

test('homepage keeps one solid start path and does not style 繼續練習 as a second primary', () => {
  const pageNav = read('components/PageNav.tsx')
  assert.match(pageNav, /pathname === '\/'/)
  assert.match(pageNav, /bg-accent-strong text-on-accent/)
  assert.match(pageNav, /border border-line-strong bg-transparent/)
  const dashboard = read('app/dashboard/DashboardPageClient.tsx')
  assert.match(dashboard, /練習表現估算（唔係官方等級）/)
  assert.match(dashboard, /Practice estimate \(not an official grade\)/)
  assert.doesNotMatch(dashboard, /title: en \? 'Practice performance' : '練習表現'/)
  assert.doesNotMatch(read('components/Sidebar.tsx'), /href: '\/predictor'/)
})

test('header 開始練習 and the hero picker are one guest path', () => {
  const nav = read('components/Navbar.tsx')
  assert.equal((nav.match(/href="\/#quick-start"/g) ?? []).length, 2)
  assert.doesNotMatch(nav, /href="\/start"/)
  // 頂欄開始練習用 btn-primary／btn-secondary（globals 定義 52／48px），首頁上用次要款。
  assert.match(nav, /pathname === '\/' \? 'btn-secondary' : 'btn-primary'/)
  assert.match(nav, /t\.nav\.startPractice/)
  const qs = read('lib/quickStart.ts')
  assert.match(qs, /return '\/#quick-start'/)
  assert.match(read('app/HomePageClient.tsx'), /id="quick-start"/)
})

test('narrow practice pages keep the next button clear of the support control', () => {
  const css = read('app/globals.css')
  const block = css.slice(css.indexOf('/* practice-revealed-p0'), css.indexOf('/* /practice-revealed-p0 */'))
  // 情緒支援浮掣已移除（入口改殼層導覽），窄屏唔再需要 88px 右墊讓位；
  // 下一題欄維持 sticky 貼底（safe-area 之上），窄屏准換行唔擠爆。
  assert.match(block, /@media \(max-width: 639px\) \{[\s\S]*?\.practice-next-bar \{\s*position: sticky;/)
  assert.match(block, /\.practice-next-bar, \.practice-check-bar \{ flex-wrap: wrap; \}/)
  assert.match(block, /bottom:\s*max\(12px,\s*env\(safe-area-inset-bottom\)\);/)
  assert.match(block, /\.practice-next-btn \{[\s\S]*?height:\s*56px;/)
  assert.match(block, /\.practice-explain\s*\{[^}]*padding-bottom:\s*calc\(72px \+ env\(safe-area-inset-bottom, 0px\)\);/)
  assert.match(block, /body:has\(\.practice-session\) \.a11y-fab\s*\{\s*display:\s*none;/)
  // 2026-12-11 審計：情緒支援浮掣已移除，入口改由殼層導覽承載。
  const sos = read('components/GlobalA11y.tsx')
  assert.doesNotMatch(sos, /Emotional support|data-sos-fab/)
  assert.match(read('components/BottomNav.tsx'), /href: '\/relax'/)
  assert.match(read('components/Sidebar.tsx'), /href: '\/relax'/)
  assert.match(read('components/Footer.tsx'), /href="\/relax"/)
})
