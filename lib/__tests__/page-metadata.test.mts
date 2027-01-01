import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// 每一版公開頁都要有自己嘅 <title> 同 description。
//
// ══ 點解 ══
// 2026-08-20 嘅信譽審核發現 7 個核心頁（about／methodology／transparency／reading／
// writing／focus／waiting）全部用緊同一個泛用標題。老師同家長好多時就係由搜尋結果
// 撳入嚟 —— 一個泛用標題等於冇講過呢版係咩。
//
// 呢個唔會由 build 捉到（冇 metadata 唔係錯誤，只係會 fallback 落 layout 嘅預設），
// 亦唔會由人手 review 捉到（加新頁嗰個 PR 唔會有人去對比全站 title）。所以要用閘。
//
// ⚠️ 讀原始碼而唔係 import —— npm test 釘死 tsx@4.19.2，做唔到 .ts/.tsx 具名 ESM import。

/** 唔需要獨立 metadata 嘅頁，每個要有理由。 */
const EXEMPT: { route: string; why: string }[] = [
  { route: 'app/page.tsx', why: '首頁 —— title/description 由 app/layout.tsx 嘅預設提供，本身就係最貼切嗰個。' },
  { route: 'app/admin/page.tsx', why: '管理員後台，noindex，唔會出現喺搜尋結果。' },
  { route: 'app/notes-pack/page.tsx', why: '純轉址頁（2026-12-18 合併入 /notes#paid-notes）：唔 render 內容、喺 lib/seoPolicy.ts noindex 名單、唔入 sitemap，metadata 冇搜尋或社交預覽用途。' },
]

/** Founder OS 全部子頁共用 app/founder/layout.tsx（noindex）；唔使每頁重複 metadata。 */
function isFounderOsPage(route: string): boolean {
  return route === 'app/founder/page.tsx' || route.startsWith('app/founder/')
}

function isPreviewResearchPage(route: string): boolean {
  return route === 'app/dev/research/page.tsx' || route.startsWith('app/dev/research/')
}

function pages(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name === 'api') continue // route handler，冇 metadata 概念
      pages(p, out)
    } else if (e.name === 'page.tsx') out.push(p)
  }
  return out
}

const all = pages('app')

test('每一版都有獨立 metadata（或者喺豁免名單並寫明理由）', () => {
  // layout 必須真係有 noindex metadata，先至准批量豁免 founder 子頁。
  const founderLayout = fs.readFileSync('app/founder/layout.tsx', 'utf8')
  assert.match(founderLayout, /robots:\s*\{[^}]*index:\s*false/, 'founder layout 必須 noindex')
  assert.match(founderLayout, /completeSeoMetadata|export const metadata/, 'founder layout 必須有 metadata')
  const previewLayout = fs.readFileSync('app/dev/research/layout.tsx', 'utf8')
  assert.match(previewLayout, /robots:\s*\{[^}]*index:\s*false/, 'preview research layout 必須 noindex')
  assert.match(previewLayout, /export const metadata/, 'preview research layout 必須有 metadata')

  const missing: string[] = []
  for (const f of all) {
    if (EXEMPT.some((e) => e.route === f)) continue
    if (isFounderOsPage(f) || isPreviewResearchPage(f)) continue
    const src = fs.readFileSync(f, 'utf8')
    // 動態路由由 generateMetadata 提供，一樣算數。
    if (/export const metadata|export async function generateMetadata|export function generateMetadata/.test(src)) continue
    missing.push(f)
  }
  assert.deepEqual(
    missing,
    [],
    `以下頁面冇獨立 metadata，會喺搜尋結果同社交預覽用泛用標題：\n  ${missing.join('\n  ')}\n` +
      "client component 加唔到 metadata —— 要拆成「殼（server + metadata）＋ 內容（client）」，" +
      '參考 app/privacy/page.tsx。',
  )

  // notes-pack 豁免只成立喺佢仍然係純轉址：有一日佢 render 返內容，
  // 豁免即刻失效，要補返 metadata，唔可以靠舊豁免矇混過關。
  const notesPack = fs.readFileSync('app/notes-pack/page.tsx', 'utf8')
  assert.match(notesPack, /redirect\(`\/notes/, 'notes-pack 唔再轉址去 /notes —— 豁免失效，要加 metadata')
  assert.doesNotMatch(notesPack, /return\s*[(<]/, 'notes-pack 開始 render 內容 —— 豁免失效，要加 metadata')
  assert.match(fs.readFileSync('lib/seoPolicy.ts', 'utf8'), /'\/notes-pack'/, 'notes-pack 唔喺 noindex 名單')
})

test('title 唔可以係泛用嘅 —— 要講返呢版係咩', () => {
  const GENERIC = /title:\s*['"`](DSE Level Up|首頁|Home|Page)\s*['"`]/i
  const bad = all.filter((f) => GENERIC.test(fs.readFileSync(f, 'utf8')))
  assert.deepEqual(bad, [], `以下頁面嘅 title 太泛用：\n  ${bad.join('\n  ')}`)
})

function hasMetadataDescription(src: string): boolean {
  if (/description:/.test(src)) return true
  // SEO helper 的 input 可以安全地轉交已命名的常數。兩項都要存在，避免只宣告而
  // 沒有接入 metadata，或只出現一個無來源的 object shorthand。
  return /const description\s*=\s*['"`]/.test(src) &&
    /(?:createSeoMetadata|completeSeoMetadata)\(\{[\s\S]*?\bdescription\s*,/.test(src)
}

test('有 metadata 就要有 description —— 搜尋結果嗰兩行係佢', () => {
  const noDesc: string[] = []
  for (const f of all) {
    const src = fs.readFileSync(f, 'utf8')
    if (!/export const metadata/.test(src)) continue
    // noindex 頁唔會出現喺搜尋結果，description 冇意義。
    if (/robots:\s*\{[^}]*index:\s*false/.test(src)) continue
    if (!hasMetadataDescription(src)) noDesc.push(f)
  }
  assert.deepEqual(noDesc, [], `以下頁面有 title 但冇 description：\n  ${noDesc.join('\n  ')}`)
})

test('豁免名單每項都真實存在，並且有實質理由', () => {
  for (const e of EXEMPT) {
    assert.ok(fs.existsSync(e.route), `豁免名單指向唔存在嘅頁：${e.route}`)
    assert.ok(e.why.length > 20, `豁免 ${e.route} 欠實質理由`)
  }
})

// 2026-10-09: the founders set the homepage title shown in search results.
// 2026-12-12: metadata became generateMetadata with a server-locale English
// variant. The Chinese title is still the founders' one, byte for byte, in
// both the layout fallback and the homepage; the English title is locked too
// so the two cannot drift apart. Page/OG/Twitter all read the same `title`
// variable, which is SITE_TITLE unless the server locale is English.
test('the homepage title is the one the founders chose, everywhere it is published', () => {
  const src = fs.readFileSync(path.join(process.cwd(), 'app/layout.tsx'), 'utf8')
  assert.match(src, /const SITE_TITLE = 'DSE Level Up \| DSE 溫習平台 \| 選擇題練判斷'/)
  assert.match(src, /const SITE_TITLE_EN = 'DSE Level Up \| DSE revision platform \| Master the logic, not memorised answers'/)
  assert.match(src, /const title = en \? SITE_TITLE_EN : SITE_TITLE/)
  const home = fs.readFileSync(path.join(process.cwd(), 'app/page.tsx'), 'utf8')
  assert.match(home, /'DSE Level Up \| DSE 溫習平台 \| 選擇題練判斷'/)
  assert.match(home, /'DSE Level Up \| DSE revision platform \| Master the logic, not memorised answers'/)
  // Page title, OG title and Twitter title: three bare `title,` entries fed by
  // the one variable above — no second literal to drift.
  assert.equal(src.match(/^\s+title,$/gm)?.length, 3, 'page, OG and Twitter titles')
})
