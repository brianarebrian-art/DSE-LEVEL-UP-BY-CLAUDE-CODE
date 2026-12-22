import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// /privacy 嘅「唔可以講大話」測試。
//
// ══ 點解需要 ══
// 一版私隱政策唔會壞喺寫嗰日，佢壞喺【第 90 日】—— 有人加咗一個 key 落同步清單、
// 有人裝咗個分析 SDK、有人加咗張表儲 email。改嗰個人唔會諗起要開 /privacy 睇一睇，
// 因為嗰版嘢喺完全另一個角落。
//
// 所以呢度唔測「頁面 render 到」（嗰個 build 已經測咗），淨係測【頁面聲稱嘅嘢仲係咪真】。

// ⚠️ 呢度【故意唔 import】專案模組，改為讀原始碼解析。
// `npm test` 釘死 tsx@4.19.2，而喺呢個 repo（非 "type":"module"）佢做唔到 .ts/.tsx
// 嘅具名 ESM import —— 會拋 'does not provide an export named …'。全部現有測試都係
// 讀檔，唔係巧合。下次唔好「順手改返 import」，會喺 CI 紅而本機綠。
// 2026-09-30: the cloud key lists moved to lib/cloudKeys.ts (StoredDataInspector re-exports them).
const INSPECTOR = 'lib/cloudKeys.ts'

/** 由原始碼抽出一個 `export const NAME = [ … ] as const` 陣列嘅字串成員。 */
function constArray(file: string, name: string): string[] {
  const src = fs.readFileSync(file, 'utf8')
  const m = new RegExp(`export const ${name}\\s*=\\s*\\[([\\s\\S]*?)\\]`).exec(src)
  assert.ok(m, `${file} 搵唔到 ${name}`)
  return [...m![1].matchAll(/'([^']+)'/g)].map((x) => x[1])
}

const PAGE = 'app/privacy/PrivacyClient.tsx'
const SHELL = 'app/privacy/page.tsx'
const SCAN_DIRS = ['app', 'components', 'lib']

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.tsx?$/.test(e.name)) out.push(p)
  }
  return out
}
const sources = SCAN_DIRS.flatMap((d) => walk(d))

/**
 * 剝註解 —— 同 contrast-guard／claims-guard 一致嘅次序（先行註解、後區塊註解）。
 * 檔頭寫住「我哋掃過 PostHog／Mixpanel」係好事，唔可以當成裝咗佢哋。
 */
const stripComments = (s: string) =>
  s
    .split('\n')
    .map((line) => line.replace(/(^|[^:])\/\/.*$/, '$1'))
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')

/**
 * /privacy 自己兩個檔要排除：佢哋喺【用戶可見文案】入面逐個點名列出我哋掃咗邊啲
 * 追蹤器（「我哋掃過 Google Analytics、PostHog⋯一個都冇」）。剝註解幫唔到，
 * 因為嗰句係 JSX 文字節點。
 */
const PRIVACY_OWN_FILES = new Set([PAGE, SHELL])

test('同步項目數量由代碼算出，唔係硬編喺文案', () => {
  const src = fs.readFileSync(PAGE, 'utf8')
  assert.match(
    src,
    /CLOUD_PROGRESS_KEYS\.length \+ CLOUD_SETTINGS_KEYS\.length/,
    '數量必須由 StoredDataInspector 嘅常數算 —— 硬編一個數，同步清單改嗰日呢版就講錯咗',
  )
  assert.doesNotMatch(src, /【?\d{2} 項】?/, '文案唔可以出現硬編嘅項目數')
})

test('頁面聲稱「心情記錄唔會上傳」—— 佢真係唔喺上雲清單', () => {
  // 呢句係全版最敏感嘅承諾。如果有日有人為咗「跨機睇返心情」而加咗佢落同步清單，
  // 呢條測試就係最後一道防線。
  const cloudKeys = [
    ...constArray(INSPECTOR, 'CLOUD_PROGRESS_KEYS'),
    ...constArray(INSPECTOR, 'CLOUD_SETTINGS_KEYS'),
  ]
  assert.ok(
    !cloudKeys.includes('dse_emotion_log'),
    'dse_emotion_log 入咗上雲清單 —— /privacy 明文寫住佢唔會上傳。' +
      '心理健康紀錄唔應該離開學生部機（見憲章 §7）。',
  )
  // ⚠️ `dse_reverse_log` 2026-09-08 由呢張名單移走 —— 佢而家【會】上傳
  // （選項 C，Yuna 裁決，⬜ 待 Brian 副署，見 docs/charter-amendment-2026-09-08.md），
  // 而 /privacy 亦已經改為明文講明佢會上傳埋你揀嗰個選項同正解。
  // 移走佢唔等於呢條測試鬆咗：上面 `dse_emotion_log` 嗰句仍然係最硬嗰條，
  // 下面三個亦原封不動。條界線由「答題內容一律唔上」改成
  // 「你【揀】嘅可以上，你【寫】嘅永遠唔上」。
  // dse_bookmarks 2026-12-16 起會上傳（何善恒 Brian 批准審計修復 P2），
  // 私隱頁已改為明文講明只存指標。
  // 2026-12-20 何善恒 Brian 批准 B：寫作草稿同邏輯日誌文字同意後同步，
  // 私隱頁同同意書已明文；下面兩個仍然永不上傳。
  for (const k of ['dse_capsule', 'dse_result']) {
    assert.ok(!cloudKeys.includes(k), `/privacy 寫住 ${k} 唔上傳，但佢已經喺上雲清單`)
  }
})

// 2026-10-02 創辦人決定裝 Vercel Web Analytics（同源 script）。
// Speed Insights（@vercel/speed-insights）亦只喺 production 載入 —— 必須同私隱頁對齊，
// 否則 CI「追蹤掃描」會同 layout 打架（WP-CI-SPEEDINSIGHTS）。
// 仍然禁止 npm 套件版 @vercel/analytics 同其他廣告／產品分析 SDK。
test('Vercel Web Analytics＋Speed Insights 只喺 production，私隱頁有寫明', () => {
  const layout = stripComments(fs.readFileSync('app/layout.tsx', 'utf8'))
  assert.match(layout, /process\.env\.VERCEL_ENV === 'production' && \(\s*<Script src="\/_vercel\/insights\/script\.js"/)
  assert.match(layout, /@vercel\/speed-insights\/next/)
  assert.match(layout, /process\.env\.VERCEL_ENV === 'production' && <SpeedInsights/)
  const page = fs.readFileSync(PAGE, 'utf8')
  assert.match(page, /Vercel Web Analytics/)
  assert.match(page, /Vercel Speed Insights/)
  assert.match(page, /我哋用兩個嚟自 Vercel/)
})

test('頁面聲稱「除已披露嘅 Vercel／Sentry 外冇其他分析／追蹤 SDK」—— 掃全站確認', () => {
  // Sentry is allowed only as disclosed error monitoring (no Session Replay).
  // @vercel/speed-insights is allowed only when disclosed (see layout + privacy copy).
  // Other analytics / ad / product-analytics SDKs remain forbidden.
  const TRACKERS =
    /\bgtag\b|google-analytics|googletagmanager|posthog|mixpanel|hotjar|\bfbq\b|\bplausible\b|\bumami\b|@vercel\/analytics/i
  const hits = sources.filter(
    (f) => !PRIVACY_OWN_FILES.has(f) && TRACKERS.test(stripComments(fs.readFileSync(f, 'utf8'))),
  )
  assert.deepEqual(hits, [], `裝咗未披露追蹤／分析 SDK：\n  ${hits.join('\n  ')}`)
  const pkg = fs.readFileSync('package.json', 'utf8')
  assert.doesNotMatch(pkg, TRACKERS, 'package.json 出現未披露追蹤／分析套件')
  assert.match(pkg, /@vercel\/speed-insights/, 'Speed Insights 套件必須存在且已披露')

  const speedHits = sources.filter(
    (f) =>
      f !== 'app/layout.tsx' &&
      !PRIVACY_OWN_FILES.has(f) &&
      /speed-insights|SpeedInsights/i.test(stripComments(fs.readFileSync(f, 'utf8'))),
  )
  assert.deepEqual(speedHits, [], `Speed Insights 只准喺 app/layout.tsx：\n  ${speedHits.join('\n  ')}`)

  const usesSentry =
    /@sentry\/nextjs/.test(pkg) ||
    sources.some((f) => /@sentry\//.test(stripComments(fs.readFileSync(f, 'utf8'))))
  if (usesSentry) {
    const page = fs.readFileSync(PAGE, 'utf8')
    assert.match(page, /Sentry/, '裝咗 Sentry 就必須喺 /privacy 明文交代')
    assert.match(page, /Session Replay/, '必須講明有冇開畫面錄影')
    assert.match(
      page,
      /唔開 Session Replay|do not turn on Session Replay/,
      '現況係關閉 Replay —— 文案要同代碼一致',
    )
    assert.doesNotMatch(
      stripComments(fs.readFileSync('instrumentation-client.ts', 'utf8')),
      /replayIntegration/,
      'instrumentation-client 唔可以靜靜哋再開 Session Replay',
    )
  }
})

test('Supabase Auth 會寫 profiles.email —— 私隱頁必須 storesEmail=true 並有對應文案', () => {
  const shell = fs.readFileSync(SHELL, 'utf8')
  assert.match(shell, /storesEmail=\{true\}/, 'Google／profiles 存電郵時必須 storesEmail=true')
  const page = fs.readFileSync(PAGE, 'utf8')
  assert.match(page, /storesEmail\s*\?/, 'PrivacyClient 要按 storesEmail 分支')
  // 只容許：profiles upsert 嘅 email、內部審題人／版主欄、以及 Founder OS 審計 actor。
  const ALLOWED = /reviewer_email|moderator_email|actor_email|founder_audit|profiles|display_name|avatar_url/
  const bad: string[] = []
  for (const f of sources) {
    const src = fs.readFileSync(f, 'utf8')
    for (const m of src.matchAll(/\.(insert|upsert|update)\(([\s\S]{0,220}?)\)/g)) {
      const payload = m[2]
      if (/\bemail\b/.test(payload) && !ALLOWED.test(payload) && !ALLOWED.test(f)) {
        // profiles upsert in auth callback is expected when storesEmail=true
        if (f.includes('auth/callback') && /email:\s*user\.email/.test(payload)) continue
        // Founder OS 審計寫創辦人電郵（唔係學生）—— 檔名／欄位已標 actor_email。
        if (f.includes('lib/founder/audit') && /actor_email/.test(payload)) continue
        bad.push(`${f} → ${payload.replace(/\s+/g, ' ').slice(0, 80)}`)
      }
    }
  }
  assert.deepEqual(bad, [], `未披露嘅 email 寫入路徑：\n  ${bad.join('\n  ')}`)
})


test('/privacy 必須由頁尾去到，並且喺 sitemap', () => {
  assert.match(fs.readFileSync('components/Footer.tsx', 'utf8'), /href="\/privacy"/, '頁尾冇私隱政策連結')
  assert.match(fs.readFileSync('app/sitemap.ts', 'utf8'), /'\/privacy'/, 'sitemap 冇 /privacy')
})

test('頁面有獨立 metadata（唔用泛用 title）', () => {
  const shell = fs.readFileSync(SHELL, 'utf8')
  // 中英雙版 metadata：generateMetadata 按伺服器語言出 title／description。
  assert.match(shell, /export async function generateMetadata/, '欠獨立 metadata')
  assert.match(shell, /title: en \? 'Privacy policy[^']*\| DSE Level Up' : '私隱政策[^']*\| DSE Level Up'/, 'title 必須具體而且雙版')
  assert.match(shell, /description: en \?/, '欠 description —— 家長／學校係由搜尋結果撳入嚟')
})
