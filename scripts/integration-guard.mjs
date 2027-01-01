// integration-guard —— 接線檢查（憲章第 4 條）
//
// ══ 點解需要 ══
// 憲章第 4 條：「新模組未完成，直到已 wire 入 live app 並可於運行中 UI 手動驗證。」
// 呢條係本項目最常犯、而且最難自己發現嘅錯：組件寫好、測試全綠、tsc 過、
// build 過 —— 但全世界冇一個地方 import 過佢，學生永遠見唔到。
// 冇任何現有工具會就住呢件事出聲。
//
// 掃三樣：
//   ① components/ 入面有冇檔案完全冇被 import
//   ② lib/ 入面有冇模組完全冇被 import
//   ③ app/ 入面有冇靜態路由，全站冇任何一條連結指過去
//
// ③ 有一張明示豁免名單（ALLOW_UNLINKED）。豁免要寫低理由 ——
// 一條「知道佢冇連結」嘅路由同一條「唔覺意漏咗連結」嘅路由，喺掃描器眼中
// 一模一樣，分別只喺有冇人講過。/waiting 就係咁樣漏咗好耐（2026-08-23 修正）。
//
// 落閘當日實測：components 0、lib 0、未連結路由 3（全部喺豁免名單）。

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()

/** 明示豁免：唔應該有站內連結嘅路由，逐條寫低理由。 */
const ALLOW_UNLINKED = {
  '/admin': '題目審批後台，只俾管理員直接輸入網址入',
  '/preview/gap-repair': '本機預覽原創示範題型與模組外殼，只供擁有者覆核，不向學生導航',
  '/practice/modules/[kind]': '非筆試模組外殼，預設關閉，學生導航不連過去',
  '/calm-demo': '僅 development 可用的 UI 示範，production／preview 回 404，不應加入學生入口',
  '/dev/answer-cards': '開發用預覽頁，唔屬於學生流程',
  '/dev/long-session': '開發用預覽頁，唔屬於學生流程',
  '/dev/loop-disclosure': '披露文案預覽，正式環境回 404，唔屬於學生流程',
  '/dev/loop-week58': '第 5–8 星期升級草稿預覽，正式環境回 404，學生練習不經此頁',
  '/dev/first-pass-grades': '首輪分級預覽，正式環境回 404，唔屬於學生流程',
  '/dev/rubric-100-grades': '100 分預覽分級，正式環境回 404，唔屬於學生流程',
  '/local-audit': '本地審核進度預覽，只在非正式環境直接輸入網址開啟，不入學生導航',
  '/local-forms': '本地題型預覽，只在非正式環境直接輸入網址開啟，不入學生導航',
  '/sign-in-error': '登入失敗時由 OAuth／callback 重新導向入嚟，唔應該有站內連結',
  '/relax/group': '官方帳戶同專業熱線深連結落腳頁。站外未受控 IG 群組連結已於 2026-12-16 移除，刻意冇站內連結，唔加返',
}

/**
 * 明示豁免：刻意未接線嘅組件／模組，逐個寫低理由（2026-12-22 QA 閘修復）。
 * 同 ALLOW_UNLINKED 同一原則：知道佢未接線，同唔覺意漏咗接線，喺掃描器
 * 眼中一模一樣，分別只喺有冇人講過。豁免咗嘅檔如果之後真係接咗線、
 * 或者個檔唔存在，個閘會出聲叫人清走豁免，唔俾名單腐爛。
 * 真死碼唔入名單，直接刪（同日已刪 EditorialEnglishSummary、OwlMark）。
 */
const ALLOW_UNWIRED = {
  'components/Mascot.tsx': '舊貼紙吉祥物系統，學生頁已改用 public/illustrations 圖資產；lib/__tests__/mascot.test.mts 釘住 .mascot／aria-hidden／空 alt，.design-sync 目錄亦引用，刪要連測試同目錄一齊改',
  'components/loop/FirstPassGradePreview.tsx': '首輪分級內部預覽，dev 預覽頁已於 2026-12-11 刪除；first-pass-abc 測試 import 渲染核對，刻意唔入學生頁',
  'components/loop/LoopDisclosurePreview.tsx': '披露文案內部預覽，dev 預覽頁已刪；loop-engineering-week12 測試讀檔核對文案，刻意唔入練習／成績頁',
  'components/loop/LoopWeek58Preview.tsx': '第 5–8 星期草稿內部預覽，dev 預覽頁已刪；loop-engineering-week58 測試讀檔核對，刻意唔入學生頁',
  'components/practice/StudentBankDisclosure.tsx': '題庫披露雙語組件；week12 測試釘住文案並明文禁止入練習／成績頁，上邊個學生頁要另行決定，唔擅自接線',
  'lib/mockExam/assembly.ts': '模擬卷組卷引擎，未有產品頁接線；mock-exam-assembly 測試覆蓋，刪會失已驗證邏輯，待產品接線',
  'lib/notes/practiceLink.ts': '筆記 QR 練習連結規格，study-notes-coverage 測試釘住 URL 形狀；站內 QR 用 livePracticePath（多 mode=long），換用會改行為，保留作規格對照',
  'lib/practice/interactiveFixture.ts': '配對／填空／真假格式示範 fixture，檔頭明示只供 tests 同日後批次跟形狀，唔俾學生',
  'lib/practice/tableFixture.ts': '表格題格式示範 fixture，檔頭明示原創假設、唔可以當真題俾學生，只供 tests 同批次跟形狀',
  'lib/practice/writtenFormatsFixture.ts': '繪圖／材料／程式碼／五線譜格式示範 fixture，檔頭明示只供 tests 同格式樣本，唔入正式題庫',
}

const files = []
function walk(dir) {
  if (!existsSync(join(ROOT, dir))) return
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`
    if (e.isDirectory()) {
      if (e.name !== '__tests__') walk(rel)
      continue
    }
    if (/\.(ts|tsx)$/.test(e.name)) files.push(rel)
  }
}
walk('app')
walk('components')
walk('lib')
walk('data')

const src = new Map(files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]))

// Next.js 按慣例自己載入嘅根目錄檔 —— 佢哋係真正嘅「使用者」，但唔喺上面
// 四個目錄入面。只當佢哋係 importer（加入 src），唔會拎佢哋去檢查有冇接線。
// 2026-09-25：proxy.ts 改用 lib/rateLimit.ts 之後，個閘誤報「模組冇被任何地方
// import」—— 唔係冇接線，係個閘睇唔到 proxy.ts。修個閘，唔加豁免：一個
// 靠豁免過關嘅閘，下一個真係冇接線嘅模組都會一樣靠豁免過關。
for (const f of ['proxy.ts', 'auth.ts', 'instrumentation.ts', 'next.config.ts']) {
  if (existsSync(join(ROOT, f))) src.set(f, readFileSync(join(ROOT, f), 'utf8'))
}

// npm scripts may import a lib module. They are NOT website navigation:
// keep them out of `src`, or a script that mentions href: '/sensei' would
// make that route look linked.
const scriptImporters = new Map()
function addScriptImporters(dir) {
  if (!existsSync(join(ROOT, dir))) return
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`
    if (e.isDirectory()) {
      if (e.name !== 'node_modules' && e.name !== '__tests__') addScriptImporters(rel)
      continue
    }
    if (/\.(mts|mjs|ts|tsx)$/.test(e.name)) scriptImporters.set(rel, readFileSync(join(ROOT, rel), 'utf8'))
  }
}
addScriptImporters('scripts')

function stripComments(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:])\/\/[^\n]*/g, '$1')
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** True only for an import specifier, not a comment or a bare path string. */
function moduleImportedBy(code, short, leaf) {
  const bare = stripComments(code)
  const spec = escapeRe(short)
  const leafRe = escapeRe(leaf)
  if (new RegExp(`@/lib/${spec}(['"\`/]|$)`, 'm').test(bare)) return true
  if (new RegExp(`(?:from\\s+|import\\s*\\(\\s*)['"\`][^'"\`]*\\/lib\\/${spec}(?:\\.tsx?)?['"\`]`).test(bare)) return true
  if (new RegExp(`from\\s+['"]\\.\\.?\\/[^'"]*${leafRe}(?:\\.tsx?)?['"]`).test(bare)) return true
  return false
}

const importSelfCheck = [
  [moduleImportedBy("// from '../../lib/not-a-module.ts'", 'not-a-module', 'not-a-module'), false],
  [moduleImportedBy("await import('../../lib/loop-engineering/asset-map.ts')", 'loop-engineering/asset-map', 'asset-map'), true],
  [moduleImportedBy("const p = '../../lib/loop-engineering/asset-map.ts'", 'loop-engineering/asset-map', 'asset-map'), false],
]
if (importSelfCheck.some(([got, want]) => got !== want)) {
  console.error('integration-guard import matcher failed its self-check')
  process.exit(1)
}
const findings = []
const exempted = []
for (const rel of Object.keys(ALLOW_UNWIRED)) {
  if (!files.includes(rel)) findings.push([rel, 'ALLOW_UNWIRED 豁免指向唔存在嘅檔 —— 清走豁免'])
}

// ── ① components/ ──────────────────────────────────────────────────────────
for (const rel of files.filter((f) => f.startsWith('components/'))) {
  const base = rel.replace(/^components\//, '').replace(/\.tsx?$/, '')
  const leaf = base.split('/').pop()
  let used = 0
  for (const [other, code] of src) {
    if (other === rel) continue
    if (new RegExp(`@/components/${base}(['"\`])`).test(code)) used++
    else if (new RegExp(`from '\\./${leaf}'`).test(code)) used++
  }
  if (used === 0 && !(rel in ALLOW_UNWIRED)) findings.push([rel, '組件冇被任何地方 import —— 學生永遠見唔到'])
  else if (used > 0 && rel in ALLOW_UNWIRED) findings.push([rel, '已接線但仲喺 ALLOW_UNWIRED 豁免名單 —— 清走豁免'])
  else if (used === 0) exempted.push(rel)
}

// ── ② lib/ ─────────────────────────────────────────────────────────────────
for (const rel of files.filter((f) => f.startsWith('lib/'))) {
  const short = rel.replace(/^lib\//, '').replace(/\.tsx?$/, '')
  const leaf = short.split('/').pop()
  let used = 0
  for (const [other, code] of src) {
    if (other === rel) continue
    if (moduleImportedBy(code, short, leaf)) used++
  }
  if (used === 0) {
    for (const code of scriptImporters.values()) {
      if (moduleImportedBy(code, short, leaf)) used++
    }
  }
  if (used === 0 && !(rel in ALLOW_UNWIRED)) findings.push([rel, '模組冇被任何地方 import'])
  else if (used > 0 && rel in ALLOW_UNWIRED) findings.push([rel, '已接線但仲喺 ALLOW_UNWIRED 豁免名單 —— 清走豁免'])
  else if (used === 0) exempted.push(rel)
}

// ── ③ 路由 ─────────────────────────────────────────────────────────────────
const routes = files
  .filter((f) => /^app\/.*page\.tsx$/.test(f))
  .map((f) => '/' + f.replace(/^app\//, '').replace(/\/?page\.tsx$/, ''))
  .map((r) => r.replace(/\/\((.*?)\)/g, '') || '/')

const unlinked = []
for (const r of routes) {
  if (r === '/' || r.includes('[')) continue
  let linked = 0
  for (const code of src.values()) {
    if (new RegExp(`href=["'\`]${r}(["'\`?#/])`).test(code)) linked++
    else if (new RegExp(`href=\\{\`${r}`).test(code)) linked++
    else if (new RegExp(`push\\(['"\`]${r}['"\`]`).test(code)) linked++
    // 導覽陣列寫法：`{ href: '/sensei', key: 'sensei' }`，之後由 `href={l.href}` 渲染。
    // 呢個係真實接線，但上面三個 pattern 全部睇唔到 —— 2026-08-25 誤報過一次。
    else if (new RegExp(`href:\\s*['"\`]${r}['"\`]`).test(code)) linked++
  }
  if (linked === 0 && !(r in ALLOW_UNLINKED)) {
    findings.push([r, '路由全站冇任何連結指過去 —— 只有搜尋引擎入得到'])
  } else if (linked === 0) {
    unlinked.push(r)
  }
}

const LINE = '─'.repeat(70)
console.log(`\n${LINE}`)
console.log('  integration-guard —— 接線檢查（憲章第 4 條）')
console.log(LINE)
if (findings.length === 0) {
  console.log(`  ✅ INTEGRATION GUARD PASSED —— 冇孤兒組件／模組／路由。`)
  console.log(`     （已明示豁免嘅未連結路由：${unlinked.length} 條；已明示豁免嘅未接線組件／模組：${exempted.length} 個）`)
  console.log(LINE)
  process.exit(0)
}
for (const [what, why] of findings) console.log(`  ❌ ${what}\n     ${why}`)
console.log(`\n  ${findings.length} 項未接線。憲章第 4 條：接線先算完成。`)
console.log(LINE)
process.exit(1)
