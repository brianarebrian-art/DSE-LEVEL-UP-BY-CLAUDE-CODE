#!/usr/bin/env node
/**
 * i18n-guard —— 全站雙語完整度自動閘（Kelly/QA + Arthur/英文科）。
 *
 * 目的：揪出「寫死、唔跟語言切換」嘅使用者可見文字。DSE Level Up 用 React context
 * 做 i18n（dictionary[locale] + `en ? 'EN' : '中'` + `tr(zh, en)` / `ptr(zh, en)`），
 * 所以任何一句中文如果冇對應英文構造，切去英文版時就會卡住唔變 —— 呢個 script
 * 專門捉呢種漏網。
 *
 * 用法：node scripts/i18n-guard.mjs
 * 退出碼：發現漏譯 = 1（可用作 CI／qa 閘）；乾淨 = 0。
 *
 * 偵測範圍：app/ + components/ 下所有 .tsx（略過 founder/ 同 research/：內部中文單語）。
 * 會先剝走註解（大量中文註解係正常，唔算漏譯）。
 * 已配對（略過）嘅構造，逐項驗證，唔係成檔豁免：
 *   - tr(zh, en) / ptr(zh, en) 雙參數呼叫：解析成個呼叫（可跨行），第二參數
 *     唔可以含中文表意字；單參數或第二參數都係中文照樣 flag。
 *   - en 三元、locale、'en'、t.（字典取值）、nameEn:/nameZh: 等訊號喺同一
 *     表達式區塊內（向上搜尋，遇空行即停）。
 *   - 雙語 aria-label：「中文 · English words」/「中文 / English words」，
 *     分隔符之後唔可以再有中文，而且要係完整英文片語（≥2 個英文字）。
 *   - regex 字面量入面嘅中文係【比對規則】唔係顯示文字（例如剝解析標題嘅
 *     regex 同時列中英標題），掃描前剝走；字串同 JSX 文字入面嘅斜線唔剝。
 *   - 純標點／分隔符（全形空格、｜、（））唔算未譯文字：只認表意字。
 * 同行含 i18n-exempt 亦略過（須寫喺中文同一行；下一行 JSX 註解唔算）。
 * 已知限制：只捉「字面量」漏譯；由 data 傳入嘅中文變量（如 subject.short）需另行人手核。
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOTS = ['app', 'components']
// Founder OS（app/founder、components/founder）係創辦人內部指揮台，中文單語設計，
// 同 /admin 一樣唔跟學生端 locale；page-metadata 亦批量豁免 founder 子頁。唔當漏譯。
// 用戶研究（app/research、components/research）規格係繁體中文（香港），
// 工作台同填卷都唔跟學生語言掣。唔當漏譯。
const SKIP_PATH = /(^|[/\\])(founder|research)([/\\]|$)/
// 只認 CJK 表意字（統一表意文字 + 擴展A）。全形標點／分隔符係語言中立排版，
// 唔係未譯內容；一句中文就算拆行，表意字嗰行仍然會被捉到。
const IDEOGRAPH = /[㐀-鿿]/
// 視窗內若出現以下任一，代表中文已同英文配對（跟 locale 切換），略過。
// tr(/ptr( 唔放喺度：雙參數呼叫由 pairedCallLines 精確解析，
// 免得單參數 tr('中文') 靠「附近有 tr(」矇混過關。
const SIGNAL = /(^|[^A-Za-z])en([^A-Za-z]|$)|\blocale\b|['"`]en['"`]|\bt\.[a-zA-Z]|[A-Za-z]*(?:En|Zh|en|zh)\s*:/

// 由中文行向上搜尋（同一表達式區塊內，遇空行即停），搵到翻譯訊號即當已配對。
// 咁樣可以正確辨認多行三元（`points: en ? [ …en… ] : [ …中… ]`），
// 同時唔會漏捉由空行分隔嘅孤立中文區塊（大部分真·漏譯都係咁）。
function signalNearby(lines, i) {
  for (let j = i; j >= 0 && j >= i - 15; j--) {
    if (j < i && /^\s*$/.test(lines[j])) break
    if (SIGNAL.test(lines[j])) return true
  }
  return false
}

// 剝註解時「保留行數」（區塊註解換成同量空白），令回報行號準確。
function stripComments(src) {
  src = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')) // 區塊註解 → 空白（保留 \n）
  src = src.replace(/^([ \t]*)\/\/[^\n]*$/gm, '$1') // 整行註解（行首 //）
  src = src.replace(/([^:"'`\\])\/\/[^\n]*/g, '$1') // 行尾註解（避免切到 http://）
  src = src.replace(/^(\s*)\*.*$/gm, '$1') // JSDoc 星號行
  return src
}

// ── tr(zh, en) / ptr(zh, en) 雙參數呼叫解析 ────────────────────────────────
// 由 '(' 開始平衡括號／字串／模板／regex，攞齊頂層參數。
// 回傳 { end, args }；解析唔到回傳 null（當未配對，照 flag）。
function parseCallArgs(src, openIdx) {
  const args = []
  let argStart = openIdx + 1
  let paren = 1
  let bracket = 0
  let brace = 0
  // frame: code | sq | dq | template | regex；templateExpr 嘅 code frame 記 brace 深度
  const stack = [{ type: 'code', templateExpr: false, braceDepth: 0 }]
  let prevSig = ''
  let prevWord = ''
  let i = openIdx + 1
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
        stack.push({ type: 'code', templateExpr: true, braceDepth: 0 })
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
    const topLevel = stack.length === 1 && paren === 1 && bracket === 0 && brace === 0
    if (c === "'" || c === '"' || c === '`') {
      stack.push({ type: c === "'" ? 'sq' : c === '"' ? 'dq' : 'template' })
      i++
      continue
    }
    if (c === '/') {
      const regexAllowed =
        prevSig === '' || '(,=:[!&|?{;+-*%^~'.includes(prevSig) ||
        ['return', 'typeof', 'case', 'in', 'of', 'new'].includes(prevWord)
      if (regexAllowed) stack.push({ type: 'regex', inClass: false })
      prevSig = '/'; prevWord = ''; i++; continue
    }
    if (c === '(') paren++
    else if (c === ')') {
      paren--
      if (paren === 0) {
        args.push(src.slice(argStart, i))
        return { end: i, args }
      }
    } else if (c === '[') bracket++
    else if (c === ']') bracket--
    else if (c === '{') {
      if (frame.templateExpr) frame.braceDepth++
      else brace++
    } else if (c === '}') {
      if (frame.templateExpr) {
        if (frame.braceDepth === 0) { stack.pop(); i++; continue }
        frame.braceDepth--
      } else brace--
    } else if (c === ',' && topLevel) {
      args.push(src.slice(argStart, i))
      argStart = i + 1
    }
    if (/[A-Za-z_$]/.test(c)) prevWord += c
    else if (!/\s/.test(c)) prevWord = ''
    if (!/\s/.test(c)) prevSig = c
    i++
  }
  return null
}

// 邊啲行屬於「已驗證雙參數」嘅 tr/ptr 呼叫：至少兩個參數，
// 而且第二參數（英文版）唔含表意字（可以係英文、變量或空字串，
// 例如 ptr('頁）', '') 嘅中文後綴）。
function pairedCallLines(src) {
  const lineStarts = [0]
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') lineStarts.push(i + 1)
  const lineOf = (idx) => {
    let lo = 0
    let hi = lineStarts.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (lineStarts[mid] <= idx) lo = mid
      else hi = mid - 1
    }
    return lo
  }
  const paired = new Set()
  for (const m of src.matchAll(/\b(?:ptr|tr)\s*\(/g)) {
    const openIdx = m.index + m[0].length - 1
    const parsed = parseCallArgs(src, openIdx)
    if (!parsed || parsed.args.length < 2) continue
    if (IDEOGRAPH.test(parsed.args[1])) continue
    for (let line = lineOf(m.index); line <= lineOf(parsed.end); line++) paired.add(line)
  }
  return paired
}

// ── regex 字面量剝除（逐行）────────────────────────────────────────────────
// regex 入面嘅中文係比對規則唔係顯示文字。只喺「前一個有效 token 容許
// regex」嗰陣先剝：除法（a / b）、字串／模板入面嘅斜線、JSX 文字嘅
// 「中文 / English」同 </tag> 都唔剝，免得剝走真漏譯。
// 含 < 或 > 嘅 regex 唔剝（JSX 標籤形狀，寧可假報唔好漏報）。
function stripRegexLiterals(line) {
  const out = line.split('')
  let prevSig = ''
  let prevWord = ''
  let i = 0
  while (i < line.length) {
    const c = line[i]
    if (c === "'" || c === '"' || c === '`') {
      // 跳過成個字串／模板（模板 ${} 入面嘅 regex 唔處理，寧可假報）
      i++
      while (i < line.length && line[i] !== c) {
        if (line[i] === '\\') i++
        i++
      }
      i++
      prevSig = '"'; prevWord = ''
      continue
    }
    if (c === '/') {
      const regexAllowed =
        prevSig === '' || '(,=:[!&|?{;+-*%^~'.includes(prevSig) ||
        ['return', 'typeof', 'case', 'in', 'of', 'new'].includes(prevWord)
      if (regexAllowed) {
        let j = i + 1
        let inClass = false
        let closed = false
        while (j < line.length) {
          const d = line[j]
          if (d === '\\') { j += 2; continue }
          if (d === '<' || d === '>') break
          if (d === '[') inClass = true
          else if (d === ']') inClass = false
          else if (d === '/' && !inClass) { closed = true; break }
          j++
        }
        if (closed) {
          let k = j + 1
          while (k < line.length && /[a-z]/i.test(line[k])) k++ // flags
          for (let x = i; x < k; x++) out[x] = ' '
          i = k
          prevSig = '"'; prevWord = ''
          continue
        }
      }
      prevSig = '/'; prevWord = ''; i++; continue
    }
    if (/[A-Za-z_$]/.test(c)) prevWord += c
    else if (!/\s/.test(c)) prevWord = ''
    if (!/\s/.test(c)) prevSig = c
    i++
  }
  return out.join('')
}

// ── 雙語 aria-label ────────────────────────────────────────────────────────
// 「題數載入中 · Loading question count」呢類 aria 係刻意中英並列，
// 兩種語言嘅讀屏都聽得明。要求：分隔符（· 或 /）之前有中文、之後係
// 完整英文片語（≥2 個英文字）而且再冇中文；aria 以外嘅中文唔受惠。
function isBilingualAriaLine(line) {
  const m = line.match(/aria-label\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\})/)
  if (!m) return false
  const value = m[1] ?? m[2] ?? m[3] ?? ''
  const sep = Math.max(value.lastIndexOf('·'), value.lastIndexOf('/'))
  if (sep < 0) return false
  const before = value.slice(0, sep)
  const after = value.slice(sep + 1)
  if (!IDEOGRAPH.test(before) || IDEOGRAPH.test(after)) return false
  if ((after.match(/[A-Za-z]+/g) ?? []).length < 2) return false
  const rest = line.replace(m[0], '')
  return !IDEOGRAPH.test(rest)
}

// 自測：收窄唔可以收窄到漏捉真漏譯。任何一項唔過即 fail。
function selfTest() {
  const paired = (src) => pairedCallLines(src).size > 0
  const cases = [
    [paired("ptr('模擬練習卷', 'Mock Practice Paper')"), true, 'ptr 雙參數'],
    [paired("ptr(\n  '本卷由 DSE Level Up 獨立編製。',\n  'Prepared independently.',\n)"), true, 'ptr 跨行雙參數'],
    [paired("ptr('頁）', '')"), true, 'ptr 中文後綴 + 空英文'],
    [paired("tr(zh, e)"), true, 'tr 變量雙參數'],
    [paired("ptr('只有中文')"), false, 'ptr 單參數要捉'],
    [paired("ptr('中文', '都係中文')"), false, 'ptr 第二參數中文要捉'],
    [!IDEOGRAPH.test(stripRegexLiterals('/(?:解析|Explanation)[:：]/i')), true, 'regex 中文係規則唔係文案'],
    [IDEOGRAPH.test(stripRegexLiterals("const x = a / b; const s = '中文'")), true, '除法唔可以剝走中文'],
    [IDEOGRAPH.test(stripRegexLiterals('<p>中文 / English</p>')), true, 'JSX 文字斜線唔可以剝'],
    [IDEOGRAPH.test(stripRegexLiterals("const s = '中文 / English'")), true, '字串斜線唔可以剝'],
    [isBilingualAriaLine('<span aria-label="題數載入中 · Loading question count" />'), true, '雙語 aria'],
    [isBilingualAriaLine('<span aria-label="表格 / Table, scroll horizontally" />'), true, '雙語 aria（斜線）'],
    [isBilingualAriaLine('<span aria-label="載入中 · Loading 載入" />'), false, 'aria 分隔符後仲有中文要捉'],
    [isBilingualAriaLine('<span aria-label="載入中" />中文'), false, 'aria 以外中文唔受惠'],
    [!IDEOGRAPH.test("{'　｜　'}"), true, '純分隔符唔算漏譯'],
  ]
  for (const [ok, expected, name] of cases) {
    if (ok !== expected) {
      console.log(`❌ i18n-guard 自測失敗：${name}`)
      process.exit(1)
    }
  }
}
selfTest()

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (SKIP_PATH.test(p)) continue
    if (e.isDirectory()) {
      if (!/node_modules|__tests__|\.next/.test(p)) walk(p, out)
    } else if (/\.tsx$/.test(p)) {
      out.push(p)
    }
  }
  return out
}

const flags = []
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const raw = fs.readFileSync(file, 'utf8')
    const rawLines = raw.split('\n')
    const stripped = stripComments(raw)
    const lines = stripped.split('\n')
    const paired = pairedCallLines(stripped)
    lines.forEach((line, i) => {
      const scannable = stripRegexLiterals(line)
      if (!IDEOGRAPH.test(scannable)) return
      if (/i18n-exempt/.test(rawLines[i] ?? '')) return // 明確標註的例外（SEO meta、特定語言考試內容）
      if (paired.has(i)) return // 已驗證 tr/ptr 雙參數
      if (isBilingualAriaLine(scannable)) return // 刻意中英並列嘅 aria-label
      if (signalNearby(lines, i)) return
      flags.push({ file, line: i + 1, text: line.trim().slice(0, 120) })
    })
  }
}

if (flags.length === 0) {
  console.log('✅ i18n-guard：0 漏譯，全站 UI 文字均跟隨語言切換。')
  process.exit(0)
}

console.log(`❌ i18n-guard：發現 ${flags.length} 處可疑漏譯（寫死、無英文對照）：\n`)
let cur = ''
for (const f of flags) {
  if (f.file !== cur) {
    cur = f.file
    console.log(`\n── ${f.file} ──`)
  }
  console.log(`  L${f.line}: ${f.text}`)
}
console.log(`\n合共 ${flags.length} 處。修好後再跑一次應為 0。`)
process.exit(1)
