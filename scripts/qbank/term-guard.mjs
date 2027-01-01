// ============================================================================
// term-guard.mjs — HKEAA terminology + register gate (plain Node ESM, zero dep)
// ----------------------------------------------------------------------------
// Enforces the content red lines set by the subject reviewer (Carson) and the
// EDB C&A Guide, so a violation can never silently ship again:
//
//   (1) HKEAA terminology — anywhere in data/questions/:
//         「公共財」   ✗ → 「共用品」   ⭕ (Public Good, HK official term)
//         「企業家才能」✗ → 「企業家職能」⭕ (Entrepreneurship as factor)
//   (2) Economics syllabus scope — economics*.ts only. The EDB Economics C&A
//       supplementary document states verbatim: "(N.B. Point elasticity, cross
//       elasticity and income elasticity NOT required)". So:
//         收入彈性 / 交叉彈性 / 點彈性 / income|cross|point elasticity  ✗
//   (3) Written-Chinese register (標準書面語) — every bank EXCEPT the language
//       subjects (chinese*, english*, which legitimately quote colloquial or
//       literary usage): Cantonese colloquial markers and slang must not
//       appear in question content.
//   (4) Subject-scoped term + out-of-syllabus red lines consolidated from the
//       162-staff content roadmap (2026-07-26). ONLY unambiguous wrong→right
//       pairs whose wrong form has 0 legitimate use, each scoped to its subject
//       file so existing correct content never trips (verified against banks):
//         econ:        公共物品  ✗ → 共用品   ⭕ (Public Good; 公共財 already global)
//         geography:   天氣化    ✗ → 風化作用 ⭕ (Weathering — not a literal 天氣 rendering)
//         math/M1/M2:  洛必達 (L'Hôpital) / 偏微分 (partial differentiation) ✗ — out of DSE syllabus
//       (Terms like MICE / Limited Liability / CAD-CAM in the roadmap name a
//        correct term but no unambiguous wrong form, so they are NOT gated here —
//        a ban that false-positives on correct content is worse than no ban.)
//
// Usage (from the project root):
//   node scripts/qbank/term-guard.mjs
// Exit code 1 on any violation (CI-friendly). Pairs with validate-banks.mjs.
// ============================================================================

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DIR = fileURLToPath(new URL('../../data/questions/', import.meta.url))
const ROOT = fileURLToPath(new URL('../../', import.meta.url))

// (1) wrong terms — banned everywhere (HKEAA official terms on the right)
const BANNED_GLOBAL = [
  // 2026-08-27：加負向斷言 `(?!政)`。原本 /公共財/ 會連「公共財政」（public
  // finances）一齊捉 —— 嗰個係完全正確嘅中文，同 Public Good 冇關係。
  // 影響統計（憲章 §6）：掃 89 個題庫檔，「公共財」命中 0 次，即係呢個誤報
  // 從未喺 live 內容爆過；改動對現有題庫【零影響】，唔會令任何一條由過變唔過。
  // 反方向亦驗過：_demo-math.json 嗰條故意寫「公共財」嘅示範題【仍然被攔住】，
  // 即係閘冇因為呢次放寬而失去牙齒。
  { re: /公共財(?!政)/, fix: '共用品 (HKEAA term for Public Good)' },
  { re: /企業家才能/, fix: '企業家職能 (Entrepreneurship as factor of production)' },
  // P1-4 (Oscar 2026-07-16)：常見錯字 —— 「機會成本」嘅手民之誤
  { re: /期會成本/, fix: '機會成本 (typo)' },
]

// (2) econ-scoped — out-of-syllabus elasticity (EDB C&A: NOT required) + HK term
const BANNED_ECON = [
  { re: /收入(需求)?彈性|income[ -]elasticity|income elasticity/i, fix: 'remove — income elasticity is NOT in the DSE Economics syllabus' },
  { re: /交叉彈性|cross[ -](price )?elasticity/i, fix: 'remove — cross elasticity is NOT in the DSE Economics syllabus' },
  { re: /點彈性|point elasticity/i, fix: 'remove — point elasticity is NOT in the DSE Economics syllabus' },
  // 162-roadmap L28 (Yuna)：Public Good 官方譯「共用品」，唔可以寫「公共物品」
  //（「公共財」已由 BANNED_GLOBAL 全域攔截）。收窄至 econ 檔，免誤傷他科泛指「公共物品」。
  { re: /公共物品/, fix: '共用品 (HKEAA term for Public Good — 公共物品 is not the DSE term)' },
]

// (3) Cantonese colloquial markers / slang — banned outside the language subjects.
// 口語規則同建議對照已抽入 ./_terms.mjs，與覆核隊列報告共用 ——
// 規則複製兩份必然漂移，而漂移之後「草稿過到、題庫過唔到」嘅縫隙會靜靜哋重開。
import { COLLOQUIAL, colloquialHint, isLanguageBank } from './_terms.mjs'

// ── P1-4 科目常數/格式鎖（Oscar 2026-07-16）。全部「單位錨定」以防誤殺
// 計算結果啱好等於嗰個數字嘅正常選項（例如 49÷5=9.8 作為長度）。
// 物理：DSE 慣例 g = 10 m/s²，禁 9.8/9.81 掛住加速度單位出現
const BANNED_PHYSICS = [
  { re: /9\.8\d*\s*(m\s*\/?\s*s|N\s*\/?\s*kg|ms⁻²|米每秒)/i, fix: 'g must be 10 m/s² (DSE convention) — 9.8/9.81 掛單位出現即違規' },
]
// 化學：DSE 用 RTP 摩爾體積 24 dm³/mol，禁 STP 嘅 22.4 掛體積單位出現
const BANNED_CHEMISTRY = [
  { re: /22\.4\s*(dm|L\b|升|立方分米)/i, fix: 'molar volume must be 24 dm³/mol at RTP (DSE) — 22.4 係 STP 值' },
]
// BAFS：2026 起全面直式（Vertical Form）財務報表，禁橫式/T-Form 字眼。
// (?<![A-Za-z]) 防 "past accounts" 呢類英文子串誤殺。
const BANNED_BAFS = [
  { re: /(?<![A-Za-z])T[-\s]?(form|account)|丁字帳|T\s?字帳|橫式(帳|賬|報表)/i, fix: '2026 syllabus mandates Vertical Form — 橫式/T-Form 已廢除，不得出現於題目或解析' },
]
// 經濟：「企業」淨係喺「生產要素」語境先係 Entrepreneurship 誤譯（正解 = 企業家職能）。
// 指公司嘅「私人企業／企業破產」等唔喺紅線內 —— 收窄至同行有「要素」先觸發，防誤殺。
const BANNED_ECON_BARE_QIYE = {
  re: /(要素[^。]*(?<!家)企業(?!家))|((?<!家)企業(?!家)[^。]*要素)/,
  fix: '生產要素請寫「企業家職能」，唔可以淨寫「企業」',
}
// 地理：Weathering 官方譯「風化作用」，嚴禁直譯「天氣化」(162-roadmap L424, Ursula)。
// 「天氣化」無任何正當用法 → 安全 ban；scope 至 geography 檔。
const BANNED_GEOGRAPHY = [
  { re: /天氣化/, fix: '風化作用 (Weathering — 「天氣化」係字面誤譯，非 HKEAA 術語)' },
]
// 數學/M1/M2：超綱解法。洛必達法則、偏微分唔喺 DSE 課程 (162-roadmap L218, Victor)。
// 同 econ 超綱彈性一樣做法：呢啲詞喺 DSE 範圍內無正當出現，安全 ban。
const BANNED_MATH = [
  { re: /洛必達|羅必達|l['']?h[oô]pital/i, fix: "remove — L'Hôpital's rule is NOT in the DSE Mathematics syllabus" },
  { re: /偏微分|偏導(數|函數)|partial (differentiation|derivative)/i, fix: 'remove — partial differentiation is NOT in the DSE Mathematics/M1/M2 syllabus' },
  // 2026-07-29 譯名紅線：normal distribution 一律譯「正態分佈」。
  // 依據：教育局課程發展議會與香港考試及評核局聯合編訂《數學課程及評估指引（中四至中六）》
  // （2015）—— 全文 145 頁，「正態」見於 6 頁（M1 學習單位 18 至 20），另一譯法 0 頁。
  // 統一前題庫兩種譯法並存，介面出現兩個意義相同的課題入口。
  { re: /常態分佈|常態分布|常態變量/, fix: '正態分佈 (normal distribution — 教育局／考評局《數學課程及評估指引》採「正態」，「常態」非香港課程用語)' },
]

// ICT：normalisation 官方譯「規範化」。依據：教育局《資訊及通訊科技科常用英漢辭彙》
//（technology-edu/resources/computer-edu/ICT_glossary.pdf，2023 年 1 月更新）——
// 「normalisation → 規範化；規格化」，全表無「正規化」。「正規化」屬台灣／內地譯法。
// 加閘前已量影響範圍：修正 ict.ts 兩處後，data/questions/ 餘下 0 處，故零遷移成本。
// ⚠️ 同一份辭彙表列明 1NF/2NF/3NF 官方譯「第一／第二／第三範式」，**不是**「正規形」。
// 切勿反向加閘：chinese.ts 亦有一處「正確範式」屬一般用法，任何「範式」規則都會誤殺。
const BANNED_ICT = [
  { re: /正規化/, fix: '規範化 (normalisation — 教育局《ICT 常用英漢辭彙》採「規範化；規格化」)' },
]

// isLanguageBank 同上，見 ./_terms.mjs

// ── 註釋剝除（2026-12-22）──────────────────────────────────────────────────
// 本閘管嘅係【學生見到嘅題目內容】，唔係程式註釋。types.ts 等型別檔嘅註釋
// 用廣東話口語寫畀開發者睇（例如「唔可以入學生 payload」），逐行原文掃會
// 假報 84 處，令真違規淹沒喺噪音入面。剝走註釋先掃，字串／模板字面量原封
// 不動保留 —— 題目口語仍然捉到（見下面自測）。註釋字元換成空白、保留換行，
// 行號同欄位唔變，回報位置仍然準確。
// 狀態機要分得清：字串入面嘅 // 同 /* 唔係註釋（URL、LaTeX）、模板字面量
// 入面嘅 ${} 表達式入面可以再有字串同註釋、regex 字面量入面嘅引號唔係
// 字串開頭。regex 同除法靠前一個有效 token 判斷；判斷唔準嗰陣偏向「唔剝」
// （假報好過漏報）。
const REGEX_AFTER_KEYWORD = new Set([
  'return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void',
  'instanceof', 'yield', 'await', 'do', 'else',
])
export function stripComments(src) {
  const out = src.split('')
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== '\n') out[k] = ' '
  }
  // frame: code（braceDepth／templateExpr 供 ${} 回到模板）| sq | dq | template | regex
  const stack = [{ type: 'code', braceDepth: 0, templateExpr: false }]
  let prevSig = '' // code 入面對上一個有效字元（字串／模板／regex 結束記作 '"'）
  let prevWord = ''
  let i = 0
  while (i < src.length) {
    const frame = stack[stack.length - 1]
    const c = src[i]
    const next = src[i + 1] ?? ''
    if (frame.type === 'sq' || frame.type === 'dq') {
      const quote = frame.type === 'sq' ? "'" : '"'
      if (c === '\\') { i += 2; continue }
      if (c === quote || c === '\n') { stack.pop(); prevSig = '"'; prevWord = '' }
      i++
      continue
    }
    if (frame.type === 'template') {
      if (c === '\\') { i += 2; continue }
      if (c === '`') { stack.pop(); prevSig = '"'; prevWord = ''; i++; continue }
      if (c === '$' && next === '{') {
        stack.push({ type: 'code', braceDepth: 0, templateExpr: true })
        prevSig = ''; prevWord = ''; i += 2; continue
      }
      i++
      continue
    }
    if (frame.type === 'regex') {
      if (c === '\\') { i += 2; continue }
      if (c === '[') frame.inClass = true
      else if (c === ']') frame.inClass = false
      else if ((c === '/' && !frame.inClass) || c === '\n') {
        stack.pop(); prevSig = '"'; prevWord = ''
      }
      i++
      continue
    }
    // code
    if (c === '/' && next === '/') {
      let j = i
      while (j < src.length && src[j] !== '\n') j++
      blank(i, j); i = j; continue
    }
    if (c === '/' && next === '*') {
      let j = i + 2
      while (j < src.length && !(src[j] === '*' && src[j + 1] === '/')) j++
      j = Math.min(j + 2, src.length)
      blank(i, j); i = j; continue
    }
    if (c === "'") { stack.push({ type: 'sq' }); i++; continue }
    if (c === '"') { stack.push({ type: 'dq' }); i++; continue }
    if (c === '`') { stack.push({ type: 'template' }); i++; continue }
    if (c === '/') {
      const regexAllowed =
        prevSig === '' || '(,=:[!&|?{};+-*%<>^~'.includes(prevSig) ||
        REGEX_AFTER_KEYWORD.has(prevWord)
      if (regexAllowed) stack.push({ type: 'regex', inClass: false })
      prevSig = '/'; prevWord = ''; i++; continue
    }
    if (c === '{') frame.braceDepth++
    if (c === '}') {
      if (frame.templateExpr && frame.braceDepth === 0) {
        stack.pop(); i++; continue // 回到模板字面量
      }
      frame.braceDepth--
    }
    if (/[A-Za-z_$]/.test(c)) prevWord += c
    else if (/[0-9]/.test(c)) { if (prevWord) prevWord += c }
    else if (!/\s/.test(c)) prevWord = ''
    if (!/\s/.test(c)) prevSig = c
    i++
  }
  return out.join('')
}

// 自測：剝註釋唔可以剝走題目內容。任何一項唔過，代表閘本身壞咗，
// 直接 fail，唔好靜靜哋放行成個題庫。
function stripCommentsSelfTest() {
  const cases = [
    // [原始碼, 剝完之後應該仲有嘅字（null = 唔應該再有口語字）]
    ['// 唔可以咁寫\nconst q = "標準書面語"', null],
    ['/** 俾學生睇嘅提示，唔寫答案 */\nconst q = "題目"', null],
    ['const q = "呢個唔啱" // 註釋', '唔'], // 題目口語必須捉到
    ['const q = `題目唔啱 ${x} // 唔係註釋`', '唔'], // 模板入面唔係註釋
    ['const u = "https://example.com/唔" /* 註釋 */', '唔'], // URL 唔係註釋
    ['const q = `甲 ${/* 唔 */ x} 乙`', null], // ${} 入面嘅註釋要剝
    ["const r = /'/; const q = '唔啱'", '唔'], // regex 入面嘅引號唔係字串
    ['const q = "公共財" // 公共財', '公共財'], // 術語紅線同樣只管內容
  ]
  for (const [src, mustKeep] of cases) {
    const stripped = stripComments(src)
    const ok = mustKeep === null
      ? !COLLOQUIAL.test(stripped) && !/公共財/.test(stripped)
      : stripped.includes(mustKeep)
    if (!ok || stripped.split('\n').length !== src.split('\n').length) {
      console.log(`  ❌ term-guard 自測失敗：stripComments 剝錯內容 —— ${JSON.stringify(src)}`)
      process.exit(1)
    }
  }
}
stripCommentsSelfTest()

let violations = 0
const report = (file, lineNo, rule, excerpt) => {
  violations++
  console.log(`  ❌ ${file}:${lineNo}  [${rule}]`)
  console.log(`     ${excerpt.trim().slice(0, 110)}`)
}

console.log(`\n${'═'.repeat(70)}\n  DSE Level Up — terminology & register gate (term-guard)\n${'═'.repeat(70)}\n`)

// 掃描目標 = 題庫（平鋪）+ SENSEI 知識卡片庫（逐科子目錄）。
// key 用「<科>/<檔名>」，令上面所有 /^economics/、/^(math|m1|m2)/、isLanguageBank
// 之類嘅前綴判斷【原封不動】就命中卡片庫，唔使複製一套科目規則出嚟。
// 加入卡片庫當日影響統計（憲章 §6）：data/sensei/ 命中 0 處。
const SCAN = readdirSync(DIR).filter((f) => f.endsWith('.ts')).sort().map((f) => ({ key: f, abs: join(DIR, f) }))
const SENSEI_DIR = fileURLToPath(new URL('../../data/sensei/', import.meta.url))
if (existsSync(SENSEI_DIR)) {
  for (const e of readdirSync(SENSEI_DIR, { withFileTypes: true })) {
    // 根目錄嘅 .ts（types.ts / load.ts / index.ts）同題庫一樣要掃 ——
    // 只掃子目錄會令共用型別檔變成一個唔受術語閘管嘅缺口。
    if (e.isFile() && e.name.endsWith('.ts')) {
      SCAN.push({ key: e.name, abs: join(SENSEI_DIR, e.name) })
      continue
    }
    if (!e.isDirectory()) continue
    // 遞歸 —— promote-sensei-cards.mjs 會寫入 <科>/reviewed/，只掃第一層
    // 就會令【已批准嘅卡片】避開術語閘，即係最需要把關嗰批走甩咗。
    const walkSubject = (rel) => {
      for (const x of readdirSync(join(SENSEI_DIR, e.name, rel), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const next = rel ? `${rel}/${x.name}` : x.name
        if (x.isDirectory()) walkSubject(next)
        else if (x.name.endsWith('.ts')) SCAN.push({ key: `${e.name}/${next}`, abs: join(SENSEI_DIR, e.name, next) })
      }
    }
    walkSubject('')
  }
}

for (const { key: file, abs } of SCAN) {
  const rawLines = readFileSync(abs, 'utf8').split('\n')
  // 掃剝走註釋之後嘅行（內容字串原封不動），回報摘錄用原文行。
  const lines = stripComments(rawLines.join('\n')).split('\n')
  const isEcon = /^economics/.test(file)
  const isPhysics = /^physics/.test(file)
  const isChemistry = /^chemistry/.test(file)
  const isBafs = /^bafs/.test(file)
  const isGeography = /^geography/.test(file)
  const isMath = /^(math|m1|m2)/.test(file)
  const isIct = /^ict/.test(file)
  lines.forEach((line, i) => {
    for (const { re, fix } of BANNED_GLOBAL) if (re.test(line)) report(file, i + 1, `banned term → use ${fix}`, rawLines[i])
    if (isEcon) {
      for (const { re, fix } of BANNED_ECON) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
      if (BANNED_ECON_BARE_QIYE.re.test(line)) report(file, i + 1, BANNED_ECON_BARE_QIYE.fix, rawLines[i])
    }
    if (isPhysics) for (const { re, fix } of BANNED_PHYSICS) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (isChemistry) for (const { re, fix } of BANNED_CHEMISTRY) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (isBafs) for (const { re, fix } of BANNED_BAFS) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (isGeography) for (const { re, fix } of BANNED_GEOGRAPHY) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (isMath) for (const { re, fix } of BANNED_MATH) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (isIct) for (const { re, fix } of BANNED_ICT) if (re.test(line)) report(file, i + 1, fix, rawLines[i])
    if (!isLanguageBank(file) && COLLOQUIAL.test(line))
      report(file, i + 1, `口語/俗語 — question content must be 標準書面語${colloquialHint(line)}`, rawLines[i])
  })
}

// ── (4) 無紅字掃描（TOP20 #14，Kelly/Emma 情緒安全）：app/ + components/ 嘅
// 用戶可見文案禁止出現羞辱/罪疚字眼。名單收窄至高信度詞，避免誤傷代碼註解。
// 2026-07-15 加「弱項/落後/成績單」（設計規範文案紅線：→ 發現盲點/進步空間/溫書地圖）。
// 「排名/輸/差過」冇加：排行榜功能合法用「排名」，「輸/差」單字誤傷太多（輸入/差異）。
const RED_WORDS = /(?<![A-Za-z])FAIL(?![A-Za-z])|錯晒|廢柴|失敗者|你唔夠努力|你好廢|冇希望|差勁|無藥可救|冇得救|弱項|落後|成績單/
const scanCopyFile = (rel) => {
  readFileSync(join(ROOT, rel), 'utf8').split('\n').forEach((line, i) => {
    const t = line.trim()
    if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return // 技術註解豁免（spec 白名單）
    if (RED_WORDS.test(line)) report(rel, i + 1, '情緒安全 — 用戶文案禁止羞辱/罪疚字眼', line)
  })
}
function scanUiDir(dir) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`
    if (entry.isDirectory()) { scanUiDir(rel); continue }
    // 2026-08-13 由 .tsx 擴至 .ts：文案唔止住喺 component 入面，route handler
    // 同 metadata 檔（.ts）一樣會出用戶可見字句。
    if (!entry.name.endsWith('.tsx') && !entry.name.endsWith('.ts')) continue
    scanCopyFile(rel)
  }
}
scanUiDir('app')
scanUiDir('components')

// ── 情緒安全掃描：app/ + components/ 以外嘅【文案來源檔】────────────────────
// 2026-08-13 補漏。原本 scanUiDir 只行 app/ 同 components/，於是全站兩大文案
// 集中地反而完全冇受檢：
//   lib/dictionary.ts   —— 全站中英對照字串表（footer 免責聲明亦喺此）
//   lib/i18n.tsx        —— locale provider，亦夾雜少量字串
//   data/heroContent.ts —— 主頁 hero 六季文案，係最多人見到嘅一段字
// 呢幾個檔一旦寫入羞辱/罪疚字眼，會直接出現喺首屏，卻唔會被任何閘攔住。
for (const rel of ['lib/dictionary.ts', 'lib/i18n.tsx', 'data/heroContent.ts']) scanCopyFile(rel)

// ── 2026-08-23 再補漏（第 4 週情緒安全審核）─────────────────────────────────
// 上面嗰行係逐個檔寫死嘅白名單，所以每次有新嘅文案來源檔就會再漏一次 ——
// 實測 lib/ 入面有 10 個檔帶用戶可見文案（practiceRank / breathingPatterns / conceptNet /
// gentleSuggestions / stepHints / homestead / lockoutQuestions / truth-engine（2026-10-02 已刪）…），
// 全部從來冇受過情緒安全檢查。改為整個 lib/ 遞迴掃，唔再靠人手維護名單。
//
// 影響評估（憲章第 6 條，落閘前先量）：
//   lib/ 53 個檔（已排除 __tests__ 同上面已掃嗰兩個）→ 命中 0 處，
//   即係唔會令任何現有檔案失效，無須 migration。
//   刻意【唔】擴去 data/questions/：嗰邊命中 8 處，全部係正當學術內容
//   （「中國逐漸落後於世界潮流」「科技太落後」「粗放農業」），
//   紅字表係為 UI 回饋文案而校準，唔適用於科目內容。題庫自有上面嘅術語掃描。
function scanLibDir(dir) {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`
    if (entry.isDirectory()) {
      if (entry.name === '__tests__') continue
      scanLibDir(rel)
      continue
    }
    if (!entry.name.endsWith('.ts') && !entry.name.endsWith('.tsx')) continue
    if (rel === 'lib/dictionary.ts' || rel === 'lib/i18n.tsx') continue // 上面已掃
    scanCopyFile(rel)
  }
}
scanLibDir('lib')

console.log(`${'─'.repeat(70)}`)
if (violations === 0) {
  console.log(`  ✅ TERM GUARD PASSED — terminology, register and emotional-safety scans are clean.`)
} else {
  console.log(`  ❌ ${violations} violation(s) — fix before shipping.`)
}
console.log(`${'═'.repeat(70)}\n`)
process.exit(violations === 0 ? 0 : 1)
