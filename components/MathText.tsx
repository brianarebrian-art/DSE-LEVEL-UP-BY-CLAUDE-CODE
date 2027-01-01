'use client'

import { useEffect, useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { tokenizeMathText } from '@/lib/mathTextTokens'

interface MathTextProps {
  children: string
  className?: string
}

// HTML-escape literal (non-math) text before it reaches dangerouslySetInnerHTML.
// Without this, a stray "<" / ">" in question text -- an inequality written outside
// a $...$ span, or anything AI-generated -- would be parsed as HTML: a rendering bug
// AND an XSS vector. (KaTeX output for math spans is already safe HTML; trust:false
// by default disables \href / \includegraphics / etc.)
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Render one KaTeX segment (inline or display). displayMode emits a
// `<span class="katex-display">` (centred block), which nests validly in our span.
//
// ⚠️ output 必須係 'htmlAndMathml'（KaTeX 預設），唔可以係 'html'。
// 2026-08-21 之前呢度寫住 'html' —— 咁樣 KaTeX 只出視覺用嘅 <span> 堆疊，
// 完全冇 MathML。螢幕閱讀器讀到嘅係一串散開嘅符號同數字（「x 2 + 3 x − 4 = 0」
// 讀成逐個字元），對盲人或者用 VoiceOver 嘅讀寫障礙學生嚟講，等於成條數學題
// 讀唔到。'htmlAndMathml' 會多出一個 `<span class="katex-mathml">`（內含 MathML，
// 視覺上隱藏）同埋 `aria-hidden` 嘅視覺層 —— 螢幕閱讀器讀 MathML，眼睛睇 HTML。
// 代價：每條數式多幾百 bytes。呢個代價唔值得慳。
function renderTex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      throwOnError: false,
      output: 'htmlAndMathml',
      displayMode,
    })
  } catch {
    return escapeHtml(tex.replace(/\\\$/g, '$'))
  }
}

function renderMathText(text: string): string {
  // 表格（生物/經濟數據表等）：題庫有三種寫法，全部要認——
  // (a) 標準 markdown「| 表頭 | + |---| 分隔行」；
  // (b) 有邊框無分隔行「| 項目 | 數值 |」連續多行（書寫題最常見，
  //     2026-12-12 真機重測：舊版無邊框分支用 !isRow 排除咗呢種，
  //     長/短答題幹成表 raw 顯示）；
  // (c) 無邊框「時期 | 價格 | 數量」連續多行。
  // 統一規則：連續 ≥2 行、每行 ≥1 個 |、欄數一致（分隔行可有可無，
  // 出現就跳過），單行絕對值 |x| 唔誤判；cell 入面再行 MathText。
  if (text.includes('|') && text.includes('\n')) {
    const lines = text.split('\n')
    const pipeCells = (l: string) =>
      l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
    const isSep = (l: string) =>
      l.includes('-') && pipeCells(l).length >= 2 &&
      pipeCells(l).every((c) => /^:?-{1,}:?$/.test(c))
    const isPipeRow = (l: string) =>
      // 要有表格式 pipe（行首/行尾 |，或空白夾住嘅 |），
      // 唔好將連續兩行絕對值 |x| 誤判成表。
      (l.trim().startsWith('|') || l.trim().endsWith('|') || l.includes(' | ')) &&
      !isSep(l) && pipeCells(l).length >= 2 &&
      pipeCells(l).some((c) => c.length > 0)
    // 表格 5 規則（2026-12-16）：輕分隔唔畫直格線、數字格靠右
    // tabular-nums 唔斷行（金額斷行會睇錯位）、表頭低調。
    // 純數字格先靠右：可帶 HK$/$ 前綴、千分位、小數、%、括號負數；
    // 文字格保持左對齊可換行。欄內多數係數字，表頭跟住靠右。
    const isNumericCell = (c: string) =>
      /^\(?\s*(?:HK\$|\$)?\s*[-−]?\s*[\d,]+(?:\.\d+)?\s*%?\s*\)?$/.test(c.trim()) &&
      /\d/.test(c)
    const tableHtml = (rows: string[][]) => {
      const [head, ...body] = rows
      const numericCol = head.map(
        (_, ci) =>
          body.length > 0 &&
          body.filter((r) => isNumericCell(r[ci] ?? '')).length > body.length / 2,
      )
      return (
        '<span class="my-2 block max-w-full overflow-x-auto" tabindex="0" role="region" aria-label="表格，可橫向捲動 / Table, scroll horizontally"><table class="w-full border-collapse text-[13px] sm:text-sm">' +
        '<thead><tr class="border-b border-line">' +
        head
          .map(
            (c, ci) =>
              `<th scope="col" class="px-1.5 py-1 font-medium break-words text-ink-muted sm:px-2 ${numericCol[ci] ? 'text-right' : 'text-left'}">${renderMathText(c)}</th>`,
          )
          .join('') +
        '</tr></thead><tbody>' +
        body
          .map(
            (r) =>
              '<tr class="border-b border-line/60 last:border-b-0">' +
              r
                .map((c) =>
                  isNumericCell(c)
                    ? `<td class="px-1.5 py-1 text-right tabular-nums whitespace-nowrap sm:px-2">${renderMathText(c)}</td>`
                    : `<td class="px-1.5 py-1 break-words sm:px-2">${renderMathText(c)}</td>`,
                )
                .join('') +
              '</tr>',
          )
          .join('') +
        '</tbody></table></span>'
      )
    }
    let html = ''
    let i = 0
    let foundTable = false
    while (i < lines.length) {
      const cols = isPipeRow(lines[i]) ? pipeCells(lines[i]).length : 0
      // 下一行係同欄數數據行，或者分隔行之後有同欄數數據行，先當表。
      const nextIsData =
        i + 1 < lines.length && isPipeRow(lines[i + 1]) && pipeCells(lines[i + 1]).length === cols
      const sepThenData =
        i + 2 < lines.length && isSep(lines[i + 1]) &&
        isPipeRow(lines[i + 2]) && pipeCells(lines[i + 2]).length === cols
      if (cols >= 2 && (nextIsData || sepThenData)) {
        foundTable = true
        const rows: string[][] = [pipeCells(lines[i])]
        i++
        if (i < lines.length && isSep(lines[i])) i++
        while (i < lines.length && isPipeRow(lines[i]) && pipeCells(lines[i]).length === cols) {
          rows.push(pipeCells(lines[i]))
          i++
        }
        html += tableHtml(rows)
      } else {
        html += renderMathText(lines[i])
        if (i < lines.length - 1) html += '\n'
        i++
      }
    }
    if (foundTable) return html
  }
  // 切分交 lib/mathTextTokens 掃描式 tokeniser：HK$金額永遠 literal、
  // 裸 $金額只喺配唔到合理公式時 literal、數字開頭真公式照渲染。
  // 舊金額保護 regex 兩個方向都誤傷，根因同判準見該檔檔頭。
  let out = ''
  for (const token of tokenizeMathText(text)) {
    if (token.kind === 'math') {
      out += renderTex(token.tex, token.display)
    } else {
      // Literal text -> MUST be HTML-escaped before it goes into innerHTML.
      out += escapeHtml(token.text)
    }
  }
  return out
}

// Copying a formula (founders' reply 48a, 2026-10-08). Each formula is drawn twice — the
// visible layer and the MathML layer for screen readers — so a plain copy gave "55" for $5$,
// and a student pasting a question into another tool asked the wrong question. KaTeX's own
// copy-tex extension (part of the katex package, no new dependency) makes a copied
// selection carry the LaTeX source instead, e.g. "$5$". It listens on `document`, so it is
// loaded in the browser only, once per page.
let copyTexLoaded = false
function loadCopyTex() {
  if (copyTexLoaded) return
  copyTexLoaded = true
  void import('katex/contrib/copy-tex').catch(() => {
    copyTexLoaded = false
  })
}

export default function MathText({ children, className }: MathTextProps) {
  useEffect(loadCopyTex, [])
  const html = useMemo(() => renderMathText(children), [children])
 return (
 <span
      className={className ? `whitespace-pre-line ${className}` : 'whitespace-pre-line'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
