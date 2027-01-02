// 2027-01-02 真機三修（B5 報告）：
// A 結果頁本節分數 count-up 中途顯示假分數；B 手機選單俾底部導航欄遮住；
// C 英文版 /about 中文引文同頁尾雙語日期殘留。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

test('A: result session score is the true score on first frame, no count-up', () => {
  const page = read('app/result/ResultPageClient.tsx')
  assert.doesNotMatch(page, /useCountUp|displayScore/)
  assert.match(page, /`\$\{result\.score\} of \$\{result\.total\} chosen`/)
  assert.match(page, /`揀中 \$\{result\.score\} \/ \$\{result\.total\}`/)
  // 上方三格同本節分數同源：揀中格都係 result.score，首幀已經一致。
  assert.match(page, /text-success">\{result\.score\}<\/b>/)
})

test('B: mobile menu sits above bottom nav and fits one screen', () => {
  const nav = read('components/Navbar.tsx')
  const bottom = read('components/BottomNav.tsx')
  assert.match(bottom, /fixed inset-x-0 bottom-0 z-50/)
  assert.match(nav, /fixed top-0 right-0 left-0 z-\[60\]/)
  const menuAt = nav.indexOf('id="site-menu"')
  assert.ok(menuAt > 0)
  const menu = nav.slice(menuAt)
  assert.match(menu, /max-h-\[calc\(100dvh-4rem\)\] overflow-y-auto/)
  assert.match(menu, /pb-\[max\(1rem,env\(safe-area-inset-bottom\)\)\]/)
  // 連結雙欄：手機闊度全部選項一屏可見，唔使捲先搵到主題。
  assert.equal(menu.split('grid grid-cols-2 gap-x-6').length - 1, 2)
  assert.doesNotMatch(menu, /grid-cols-1/)
  assert.match(menu, /<ThemeToggle \/>/)
})

test('C: guardian quote is English in English, original in Chinese', () => {
  const src = read('components/GuardianCredits.tsx')
  assert.match(src, /quoteZh: '掌握邏輯，唔係背答案。寫 code 同溫書，其實都係同一個道理。'/)
  assert.match(src, /quoteEn: 'Master the logic, not memorised answers\./)
  assert.match(src, /en \? `“\$\{g\.quoteEn\}”` : `「\$\{g\.quoteZh\}」`/)
})

test('C: article dates are English-only in English, unchanged bilingual in Chinese', () => {
  const src = read('components/Seo/ArticleJsonLd.tsx')
  assert.match(src, /locale === 'en' \? 'Published: '/)
  assert.match(src, /'Published: ' : '發布 Published：'/)
  assert.match(src, /'Updated: ' : '最後更新 Updated：'/)
})

test('C: skip link is English-only for English server locale', () => {
  const src = read('app/layout.tsx')
  assert.match(
    src,
    /serverLocale === 'en' \? 'Skip to main content' : '跳至主要內容 · Skip to main content'/,
  )
})
