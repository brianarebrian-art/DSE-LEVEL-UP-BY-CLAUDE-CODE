// ============================================================================
// route-states.test.mts —— 路由層錯誤／載入狀態
// ----------------------------------------------------------------------------
// 守三樣：
//   1. root `error.tsx` 存在，而且【唔會】把錯誤原訊息 render 出去。
//      生產環境下客戶端 render 錯誤嘅原訊息係會送到瀏覽器嘅，
//      裏面可以帶住檔案路徑同內部結構。
//   2. `loading.tsx` 只准出現喺 build 標記 `ƒ`（每次請求即時 render）嘅路由。
//      靜態／SSG 路由加咗只會令仲有用嘅舊頁面提早被骨架屏取代 ——
//      實測客戶端導航嘅空白期係 0ms，冇嘢好填。理由詳見 app/README-loading.md。
//   3. 錯誤頁要畀得返一條搵到人嘅路（錯誤編號 + 回報），
//      同題目勘誤入口同一個原則：唔淨係話「出咗事」。
// ============================================================================
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const APP = new URL('../../app', import.meta.url).pathname

/** build 標記 `ƒ` 嘅使用者頁面路由 —— 只有呢啲准有 loading.tsx。 */
const DYNAMIC_ROUTES = new Set(['admin'])

function walk(dir: string, rel = ''): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'api') continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full, rel ? `${rel}/${name}` : name))
    else if (name === 'loading.tsx') out.push(rel)
  }
  return out
}

test('root error.tsx 存在且唔會外洩錯誤原訊息', () => {
  const src = readFileSync(join(APP, 'error.tsx'), 'utf8')
  assert.ok(/'use client'/.test(src), 'error.tsx 必須係 client component')
  assert.ok(/reset/.test(src), '冇提供重試')
  // 只准展示 digest；render `error.message` 會外洩內部結構。
  assert.ok(!/\{\s*error\.message\s*\}/.test(src), 'error.tsx 唔可以 render error.message')
  assert.ok(/error\.digest/.test(src), '應展示 digest 畀學生報障時引用')
})

test('錯誤頁要畀得返一條搵到人嘅路', () => {
  const src = readFileSync(join(APP, 'error.tsx'), 'utf8')
  assert.ok(/mailto:/.test(src), '冇回報入口')
  assert.ok(/role="alert"/.test(src), '讀屏用戶收唔到錯誤通知')
})

test('loading.tsx 只准出現喺動態路由（靜態路由加咗會製造閃動）', () => {
  const found = walk(APP)
  const bad = found.filter((r) => !DYNAMIC_ROUTES.has(r))
  assert.deepEqual(
    bad,
    [],
    `以下路由喺 build 入面係靜態／SSG，唔應該有 loading.tsx：\n  ${bad.join('\n  ')}\n` +
      '（先睇 app/README-loading.md 嘅實測數據；要加就先確認嗰條路由 build 標記係 ƒ）',
  )
})

// ── 手機底部導航 ────────────────────────────────────────────────────────────
test('底欄高度只喺一個地方定義，浮動掣一律靠變數讓位', () => {
  const css = readFileSync(new URL('../../app/globals.css', import.meta.url).pathname, 'utf8')
  assert.ok(/--bottom-nav-h/.test(css), 'globals.css 冇定義 --bottom-nav-h')
  // 底欄係 md:hidden；變數必須跟返同一個斷點，否則桌面會為咗一條睇唔見嘅欄讓位。
  assert.ok(
    /@media\s*\(min-width:\s*768px\)[\s\S]{0,160}--bottom-nav-h:\s*0/.test(css),
    '桌面斷點冇把 --bottom-nav-h 歸零 —— 浮動掣會為咗一條 display:none 嘅底欄讓出 3.5rem',
  )
  // 浮動掣唔准再硬編 bottom：硬編就唔會跟住底欄郁。
  // PracticeSupport 自 2026-09-30 起冇浮動掣（lib/__tests__/hotfix-0823.test.mts 第三節鎖住）。
  for (const f of ['A11yPanel', 'ReadingRuler']) {
    const src = readFileSync(new URL(`../${f}.tsx`, import.meta.url).pathname, 'utf8')
    assert.ok(
      !/bottom-\[max\(/.test(src),
      `${f}.tsx 仲有硬編 bottom-[max(…)]，應改用 .floating-bottom* —— 否則底欄一出就會壓住佢`,
    )
    assert.ok(/floating-bottom/.test(src), `${f}.tsx 冇用 .floating-bottom*`)
  }
  // 2026-12-11 審計：情緒支援全站浮掣已移除，入口改由底欄「呼吸」格同頁腳承載。
  // 浮掣唔准返嚟，替代入口唔准消失。
  const sos = readFileSync(new URL('../GlobalA11y.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(!/floating-bottom|fixed/.test(sos), 'GlobalA11y 浮掣返咗嚟')
  const bottomNav = readFileSync(new URL('../BottomNav.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(bottomNav.includes("'/relax'"), '底欄冇 /relax 呼吸入口')
  const footer = readFileSync(new URL('../Footer.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(footer.includes('href="/relax"'), '頁腳冇 /relax 入口')
})

test('底欄入口指向真實路由，全學生頁固定頂底常駐', () => {
  const src = readFileSync(new URL('../BottomNav.tsx', import.meta.url).pathname, 'utf8')
  // 2026-12-16 學生入口收縮（Ho 批准）：底欄固定五格
  // 練習／筆記／列印卷／我的／陪伴，順序同漢堡主列一致。
  const tabs = [...src.matchAll(/\{ href: '([^']+)', label:/g)].map((m) => m[1])
  assert.deepEqual(tabs, ['/subjects', '/notes', '/paper-warrior', '/dashboard', '/relax'])
  // /bookmarks 唔再佔底欄一格，但唔可以變孤兒頁：入口喺「我的」入面。
  const dashboard = readFileSync(new URL('../../app/dashboard/DashboardPageClient.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(dashboard.includes('href="/bookmarks"'), '收藏入口唔見咗 —— 底欄收縮唔等於剷走入口')
  //
  // 2026-09-02：沉浸式名單由 BottomNav 搬咗入 lib/immersiveRoutes.ts，
  // 因為 AppShell（Navbar／Footer）都要用同一張。呢個斷言跟住搬，
  // 而且順手擴闊：三個消費點缺一唔可 —— 名單、底欄、外殼。
  assert.ok(/isImmersiveRoute/.test(src), '底欄冇用共用嘅沉浸式判斷')

  const list = readFileSync(new URL('../../lib/immersiveRoutes.ts', import.meta.url).pathname, 'utf8')
  assert.ok(/IMMERSIVE_ROUTES/.test(list), '冇沉浸式路由名單')
  // Ho 2026-12-14：全學生頁固定頂底，練習／呼吸／列印卷／答題紙唔喺沉浸名單
  for (const r of ['/practice','/relax','/paper-warrior','/answer-sheet']) {
    assert.ok(!list.includes(`'${r}'`), `${r} 唔應收起頂底欄`)
  }
  assert.ok(list.includes("'/founder'"), 'Founder 例外應保留')

  const shell = readFileSync(new URL('../AppShell.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(/isImmersiveRoute/.test(shell), 'AppShell 冇用沉浸式判斷')
  assert.ok(/!immersive && navbar/.test(shell), 'AppShell 冇喺沉浸式模式收起 Navbar')
  assert.ok(/!immersive && footer/.test(shell), 'AppShell 冇喺沉浸式模式收起 Footer')

  assert.ok(/aria-current/.test(src), '冇標示當前分頁')
  assert.ok(/md:hidden/.test(src), '底欄唔應該喺桌面出現')
})

test('練習頁必須自己有離開路徑 —— 全屏模式冇咗 Navbar', () => {
  const src = readFileSync(new URL('../../app/practice/PracticeSession.tsx', import.meta.url).pathname, 'utf8')
  // 呢條唔係樣式檢查，係防困死：Navbar 一收起，練習頁就係唯一出口。
  assert.ok(
    /href="\/subjects"/.test(src),
    '練習頁冇返回科目頁嘅連結 —— 學生會困死喺全屏狀態，只剩瀏覽器返回掣',
  )
})

// ── 導覽 IA：五入口跨裝置同名（練習、筆記、列印卷、我的、陪伴）──────────
test('漢堡主列五格同底欄；更多只有關於同守護者，冇空白死碼', () => {
  const src = readFileSync(new URL('../Navbar.tsx', import.meta.url).pathname, 'utf8')
  const primaryStart = src.indexOf('}[] = [', src.indexOf('const primaryLinks'))
  const primaryBlock = src.slice(primaryStart, src.indexOf('\n]', primaryStart))
  const primary = [...primaryBlock.matchAll(/href: '([^']+)'/g)].map((m) => m[1])
  assert.deepEqual(primary, ['/subjects', '/notes', '/paper-warrior', '/dashboard', '/relax'])
  assert.doesNotMatch(src, /moreLinks/)
  assert.match(src, /href="\/about"/)
  assert.match(src, /href="\/about#guardians"/)
  assert.doesNotMatch(src, /off-syllabus|offSyllabus|不考之地/)
})

test('頂欄控制項喺 md(768px) 出，唔係 xl(1280px)', () => {
  const src = readFileSync(new URL('../Navbar.tsx', import.meta.url).pathname, 'utf8')
  // 實測：六條連結時連結組 natural 闊度 1,020px，要 xl 先擺得落 ——
  // 即係全部平板同細 mon 手提電腦都淨係得漢堡選單。收成四條之後 815px，
  // 1024px 下兩種語言都唔會斷行（實測 getClientRects().length === 1）。
  assert.ok(!/\bxl:(flex|hidden)\b/.test(src), 'Navbar 仲有 xl 斷點 —— 平板會冇咗橫向導航')
  // 2026-09-30（改進循環 2，prompt §25）：連結早已搬入側欄；側欄 md 起出現，
  // 頂欄控制項及漢堡掣改用 md 斷點，平板不會同時有側欄及漢堡選單。
  assert.ok(/\bmd:flex\b/.test(src) && /\bmd:hidden\b/.test(src), '頂欄控制項／漢堡掣應該用 md 斷點')
})

test('紙筆戰士降級之後仍然有唔止一個入口', () => {
  const places = [
    ['../../app/subjects/SubjectsView.tsx', '科目總覽頁'],
    ['../Footer.tsx', 'Footer'],
  ]
  for (const [rel, name] of places) {
    const src = readFileSync(new URL(rel, import.meta.url).pathname, 'utf8')
    assert.ok(/\/paper-warrior/.test(src), `${name} 冇紙筆戰士入口 —— 由導覽降級落嚟就唔可以兩邊都冇`)
  }
})

test('底欄讓位喺頁尾，唔喺 <main>（R2-11：捲到最底頁尾最後一行被底欄蓋住）', () => {
  const shell = readFileSync(new URL('../AppShell.tsx', import.meta.url).pathname, 'utf8')
  const footer = readFileSync(new URL('../Footer.tsx', import.meta.url).pathname, 'utf8')
  assert.ok(!/paddingBottom: 'var\(--bottom-nav-h\)'/.test(shell), '<main> 仲有底欄讓位')
  assert.ok(/paddingBottom: 'calc\(var\(--bottom-nav-h\) \+ env\(safe-area-inset-bottom\) \+ 1rem\)'/.test(footer), 'Footer 冇底欄讓位')
})
