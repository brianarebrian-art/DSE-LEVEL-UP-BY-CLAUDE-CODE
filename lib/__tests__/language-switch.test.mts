// 學生介面語言按鈕及練習題正文切換。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
// package.json 沒有 "type": "module"，具名 import .ts 會被編成 CJS，.mts 只見到 default。
import * as localeNs from '../localePreference.ts'

const localeMod = (localeNs as unknown as { default?: typeof localeNs }).default ?? localeNs
const {
  expiredLocaleCookieString,
  immersiveLanguageOffset,
  localeCookieString,
  localeFromAcceptLanguage,
  resolveServerLocale,
  defaultLocale,
  interfaceLanguageAnnouncement,
  parseStoredLocale,
  resolveLocale,
  showsStudentLanguageControl,
  practiceText,
  tr,
} = localeMod

const read = (rel: string) =>
  readFileSync(fileURLToPath(new URL(`../../${rel}`, import.meta.url)), 'utf8')

test('新訪客預設使用繁體中文；已儲存的介面選擇優先', () => {
  assert.equal(defaultLocale(), 'zh')
  assert.equal(parseStoredLocale('en'), 'en')
  assert.equal(parseStoredLocale('zh'), 'zh')
  assert.equal(parseStoredLocale('EN'), null)
  assert.equal(parseStoredLocale('zh-HK'), null)
  assert.equal(parseStoredLocale(''), null)
  assert.equal(parseStoredLocale(null), null)
  assert.equal(resolveLocale('en'), 'en')
  assert.equal(resolveLocale('zh'), 'zh')
  assert.equal(resolveLocale('nope'), 'zh')
  assert.equal(resolveLocale(null), 'zh')
})

test('考卷語言不跟介面：數學用原文，英文科用英文欄', () => {
  assert.equal(localeMod.paperText('math', '化簡', 'Simplify'), '化簡')
  assert.equal(localeMod.paperText('english', '中文題幹', 'Which register fits?'), 'Which register fits?')
  assert.equal(localeMod.paperText('english', '只有原文', ''), '只有原文')
  assert.equal(localeMod.paperText('chinese', '文言', 'classical'), '文言')
  assert.equal(localeMod.isEnglishPaperSubject('english-literature'), true)
  assert.equal(localeMod.isEnglishPaperSubject('math'), false)
})

test('練習題跟隨語言；譯文缺漏時回落原文，英文卷仍保留原題', () => {
  assert.equal(practiceText('math', '求解', 'Find the value', 'en'), 'Find the value')
  assert.equal(practiceText('math', '求解', 'Find the value', 'zh'), '求解')
  assert.equal(practiceText('math', '求解', '  ', 'en'), '求解')
  assert.equal(practiceText('english', '中文翻譯', 'Original English', 'zh'), 'Original English')
  assert.equal(practiceText('english', '中文翻譯', 'Original English', 'en'), 'Original English')
})

test('tr：英文缺漏回落到中文，兩邊皆空白才是空字串', () => {
  assert.equal(tr('中文', 'English', 'en'), 'English')
  assert.equal(tr('中文', 'English', 'zh'), '中文')
  assert.equal(tr('中文', '', 'en'), '中文')
  assert.equal(tr('中文', '   ', 'en'), '中文')
  assert.equal(tr('中文', null, 'en'), '中文')
  assert.equal(tr('', 'English', 'zh'), 'English')
  assert.equal(tr('  ', '', 'en'), '')
})

test('朗讀文案：英文與中文，呼叫前的空字串由元件負責', () => {
  assert.equal(interfaceLanguageAnnouncement('en'), 'Interface language: English')
  assert.equal(interfaceLanguageAnnouncement('zh'), '介面語言：中文')
})

test('創辦人與管理頁不顯示學生語言按鈕；練習頁不加整頁上內距', () => {
  assert.equal(showsStudentLanguageControl('/'), true)
  assert.equal(showsStudentLanguageControl('/practice'), true)
  assert.equal(showsStudentLanguageControl('/relax/breathing'), true)
  assert.equal(showsStudentLanguageControl('/founder'), false)
  assert.equal(showsStudentLanguageControl('/founder/ops'), false)
  assert.equal(showsStudentLanguageControl('/admin'), false)
  assert.equal(showsStudentLanguageControl('/admin/quality'), false)
  assert.equal(showsStudentLanguageControl('/research'), false)
  assert.equal(showsStudentLanguageControl('/research/admin'), false)
  assert.equal(showsStudentLanguageControl(null), false)
  assert.equal(immersiveLanguageOffset('/practice'), false)
  assert.equal(immersiveLanguageOffset('/relax'), true)
  assert.equal(immersiveLanguageOffset('/paper-warrior'), true)
  assert.equal(immersiveLanguageOffset('/answer-sheet'), true)
  assert.equal(immersiveLanguageOffset('/founder'), false)
  assert.equal(immersiveLanguageOffset('/'), false)
})

test('掛載時不寫入 localStorage；只有 setLocale / toggle 會寫', () => {
  const src = read('lib/i18n.tsx').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
  assert.match(src, /useState<Locale>\('zh'\)/)
  assert.match(src, /useState\(''\)/)
  const mount = src.match(/useEffect\(\(\) => \{([\s\S]*?)\}, \[\]\)/)
  assert.ok(mount, '找不到只跑一次的掛載 effect')
  assert.match(mount[1], /resolveLocale\(/)
  assert.doesNotMatch(mount[1], /navigator\.language/)
  assert.doesNotMatch(mount[1], /setItem/)
  assert.match(src, /function writeStored\(next: Locale\)/)
  assert.match(src, /localStorage\.setItem\(LOCALE_STORAGE_KEY, next\)/)
  assert.match(src, /if \(!userActed\.current\) return/)
  assert.match(src, /aria-live="polite"/)
  assert.doesNotMatch(src, /Interface language: English/)
})

test('語言按鈕寫出將要切換去的語言，而且是真正的 button', () => {
  const src = read('components/LanguageToggle.tsx')
  assert.match(src, /type="button"/)
  assert.match(src, /locale === 'zh' \? 'English' : '中文'/)
  // px 保底觸控高，字級縮細都唔跌穿 44px。
  assert.match(src, /!min-h-\[44px\]/)
  assert.match(src, /shrink-0/)
  assert.doesNotMatch(src, /'EN'|"EN"|'中'|"中"/)
  assert.match(src, /語言 \/ Language：切換介面至 English（英文）/)
  assert.match(src, /Language \/ 語言: switch interface to 中文（Chinese）/)
})

test('右上角按鈕在選單之外，導覽列留出空位', () => {
  const shell = read('components/AppShell.tsx')
  const nav = read('components/Navbar.tsx')
  assert.match(shell, /showsStudentLanguageControl/)
  // 2026-12-11 審計：語言切換入頂欄本身（compact），唔再用 fixed 浮掣＋預留空位。
  assert.match(nav, /showLanguage && <LanguageToggle compact \/>/)
  // 沉浸頁（練習等）冇 Navbar：語言列入流排喺內容之前，唔浮住遮題幹；
  // 只有 /relax 保留右上 fixed（連 safe-area），因為嗰度有 pt-14 讓位。
  assert.match(shell, /immersive && studentLanguage && !pathname\?\.\s*startsWith\('\/relax'\) && \(\s*<div className="immersive-lang-bar no-print">\s*<LanguageToggle compact \/>/)
  assert.match(shell, /immersive && studentLanguage && pathname\?\.\s*startsWith\('\/relax'\) && \([\s\S]*?fixed right-\[max\(12px,env\(safe-area-inset-right\)\)\] top-\[max\(10px,env\(safe-area-inset-top\)\)\] z-\[110\]/)
  assert.doesNotMatch(nav, /languageGutter/)
  const menuAt = nav.indexOf('id="site-menu"')
  assert.ok(menuAt > 0)
  assert.equal(nav.slice(menuAt).includes('Language'), false)
})

test('練習頂欄在語言按鈕下方開始，避免蓋住題幹', () => {
  const session = read('app/practice/PracticeSession.tsx')
  const stickyAt = session.indexOf('practice-sticky-head -mt-2')
  const sticky = session.slice(Math.max(0, stickyAt - 80), stickyAt + 220)
  // 語言列已入流（immersive-lang-bar 排喺 children 之前），頂欄唔再要
  // pt-14 避浮掣；sticky 本身貼頂，唔會同語言列重疊。
  assert.match(sticky, /sticky top-16 z-30 practice-sticky-head/)
  assert.doesNotMatch(sticky, /pt-14/)
  const shell = read('components/AppShell.tsx')
  assert.ok(
    shell.indexOf('immersive-lang-bar') > 0 &&
      shell.indexOf('immersive-lang-bar') < shell.indexOf('{children}'),
    'immersive language bar renders in flow before page content',
  )
  assert.match(session, /practiceText\(subjectId, currentQ\.content, currentQ\.contentEn, locale\)/)
  assert.match(session, /practiceText\(subjectId, opt\.zh, opt\.en, locale\)/)
  assert.match(session, /practiceText\(subjectId, reveal\?\.explanation \?\? '', reveal\?\.explanationEn, locale\)/)
  assert.match(session, /locale === 'en' && reveal\?\.stepsEn\?\.length/)
  assert.doesNotMatch(session, /paperText\(subjectId, currentQ\.content/)
  assert.doesNotMatch(session, /tr\(currentQ\.content/)
  assert.doesNotMatch(session, /tr\(opt\.zh, opt\.en\)/)
  const textCard = read('components/TextQuestionCard.tsx')
  const longCard = read('components/LongQuestionCard.tsx')
  assert.match(textCard, /practiceText\(q\.subject, q\.content, q\.contentEn, locale\)/)
  assert.match(longCard, /practiceText\(q\.subject, q\.content, q\.contentEn, locale\)/)
  const long = read('app/practice/LongPracticeSession.tsx')
  // 同 MC 一樣靠入流語言列，書寫頂欄 sticky 貼頂連 safe-area，唔用 pt-14。
  assert.match(long, /sticky top-16 z-30[^"]*pt-\[max\(12px,env\(safe-area-inset-top\)\)\]/)
  assert.doesNotMatch(long, /pt-14/)
  assert.match(read('components/founder/FounderShell.tsx'), /^(?![\s\S]*LanguageToggle)/)
})


test('伺服器 metadata 語言：cookie 明確選擇 > Accept-Language > 中文預設', () => {
  // 冇 cookie、冇英文 Accept-Language（爬蟲／社交預覽嘅常態）→ 中文，同改版前一樣。
  assert.equal(resolveServerLocale(null, null), 'zh')
  assert.equal(resolveServerLocale(null, 'zh-HK,zh;q=0.9,en;q=0.8'), 'zh')
  // 英文瀏覽器首次到訪 → 英文 metadata。
  assert.equal(resolveServerLocale(null, 'en-GB,en;q=0.9'), 'en')
  assert.equal(resolveServerLocale(null, 'en-US'), 'en')
  // 學生明確揀過就跟 cookie，唔理瀏覽器語言。
  assert.equal(resolveServerLocale('en', 'zh-HK'), 'en')
  assert.equal(resolveServerLocale('zh', 'en-GB'), 'zh')
  // 壞 cookie 值當冇揀過；唔識嘅語言唔猜，跌返中文預設。
  assert.equal(resolveServerLocale('fr', 'fr-FR'), 'zh')
  assert.equal(localeFromAcceptLanguage('ja-JP'), null)
  assert.equal(localeFromAcceptLanguage('en;q=0,zh-HK'), 'zh')
  assert.equal(localeFromAcceptLanguage('*'), null)
  assert.equal(localeFromAcceptLanguage(''), null)
})

test('語言 cookie 字串：只載 zh/en，wipe 用嘅過期字串清得走', () => {
  assert.match(localeCookieString('en'), /^dse_locale=en; Path=\/; Max-Age=\d+; SameSite=Lax$/)
  assert.match(localeCookieString('zh'), /^dse_locale=zh;/)
  assert.match(expiredLocaleCookieString(), /^dse_locale=; Path=\/; Max-Age=0;/)
  // i18n 切換時鏡像寫 cookie；掛載只讀唔寫（上一條測試守住 setItem 嗰半）。
  const src = read('lib/i18n.tsx')
  assert.match(src, /document\.cookie = localeCookieString\(next\)/)
  const wipe = read('lib/privacy/wipeDevice.ts')
  assert.match(wipe, /expiredLocaleCookieString\(\)/)
})
