'use client'

import { useEffect, useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

interface MathTextProps {
  children: string
  className?: string
}

// Placeholder for escaped dollar signs (\$) so they aren't treated as math delimiters.
const ESC = ' DLR '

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
    return katex.renderToString(tex.split(ESC).join('\\$'), {
      throwOnError: false,
      output: 'htmlAndMathml',
      displayMode,
    })
  } catch {
    return escapeHtml(tex.split(ESC).join('$'))
  }
}

function renderMathText(text: string): string {
  // Markdown 表格（生物數據表等）：只認「| 開頭成行 + 分隔行」先渲染做
  // table，cell 入面再行 MathText；唔引入完整 markdown，避免新攻擊面。
  // 絕對值 |x| 呢類唔成行嘅 | 唔會誤判。
  if (text.includes('|') && text.includes('\n')) {
    const lines = text.split('\n')
    const isRow = (l: string) => /^\s*\|.*\|\s*$/.test(l)
    const isSep = (l: string) => /^\s*\|[\s:|-]+\|\s*$/.test(l) && l.includes('-')
    // 無邊框 pipe 表（題庫常見：「時期 | 價格 | 數量」連續多行、無分隔行）：
    // 連續 ≥2 行、每行 ≥1 個 |、欄數一致先當表，單行絕對值唔誤判。
    const pipeCells = (l: string) =>
      l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
    const isPipeRow = (l: string) => l.includes('|') && pipeCells(l).length >= 2 && pipeCells(l).every((c) => c.length > 0)
    let html = ''
    let i = 0
    let foundTable = false
    while (i < lines.length) {
      if (
        isPipeRow(lines[i]) &&
        i + 1 < lines.length &&
        isPipeRow(lines[i + 1]) &&
        !isSep(lines[i + 1]) &&
        pipeCells(lines[i]).length === pipeCells(lines[i + 1]).length &&
        !isRow(lines[i])
      ) {
        foundTable = true
        const cols = pipeCells(lines[i]).length
        const rows: string[][] = []
        while (i < lines.length && isPipeRow(lines[i]) && pipeCells(lines[i]).length === cols) {
          rows.push(pipeCells(lines[i]))
          i++
        }
        const [head, ...body] = rows
        html +=
          '<span class="my-2 block overflow-x-auto"><table class="w-full border-collapse text-sm">' +
          '<thead><tr>' +
          head.map((c) => `<th scope="col" class="border border-line px-2 py-1 text-left font-medium">${renderMathText(c)}</th>`).join('') +
          '</tr></thead><tbody>' +
          body
            .map(
              (r) =>
                '<tr>' +
                r.map((c) => `<td class="border border-line px-2 py-1">${renderMathText(c)}</td>`).join('') +
                '</tr>',
            )
            .join('') +
          '</tbody></table></span>'
      } else if (isRow(lines[i]) && i + 1 < lines.length && isSep(lines[i + 1])) {
        foundTable = true
        const cells = (l: string) =>
          l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
        const head = cells(lines[i])
        i += 2
        const body: string[][] = []
        while (i < lines.length && isRow(lines[i])) {
          body.push(cells(lines[i]))
          i++
        }
        html +=
          '<span class="my-2 block overflow-x-auto"><table class="w-full border-collapse text-sm">' +
          '<thead><tr>' +
          head.map((c) => `<th scope="col" class="border border-line px-2 py-1 text-left font-medium">${renderMathText(c)}</th>`).join('') +
          '</tr></thead><tbody>' +
          body
            .map(
              (r) =>
                '<tr>' +
                r.map((c) => `<td class="border border-line px-2 py-1">${renderMathText(c)}</td>`).join('') +
                '</tr>',
            )
            .join('') +
          '</tbody></table></span>'
      } else {
        html += renderMathText(lines[i])
        if (i < lines.length - 1) html += '\n'
        i++
      }
    }
    if (foundTable) return html
  }
  // Protect escaped dollars (currency like \$1600) before splitting on math delimiters.
  // 裸金額（$120,000、$45 十億、HK$45）亦保護：$ 後緊跟數字、唔係公式
  // 收尾 $、後面係空白／標點／中文／行尾，先當金額；$5$、$x$ 真公式唔受影響。
  const protectedText = text
    .replace(/\\\$/g, ESC)
    .replace(
      /\$(\d[\d,]*(?:\.\d+)?)(?!\$)(?=$|[\s，。、；：？！）)%a-zA-Z\u4e00-\u9fff])/g,
      `${ESC}$1`,
    )

  // Tokenise on $$...$$ (display) OR $...$ (inline). The capturing group keeps the
  // delimited tokens; everything else is literal text. Display is tried first via
  // alternation order so $$ is never mis-parsed as two empty inline spans.
  const parts = protectedText.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g)
  let out = ''
  for (const part of parts) {
    if (part.length > 4 && part.startsWith('$$') && part.endsWith('$$')) {
      out += renderTex(part.slice(2, -2), true)
    } else if (part.length > 2 && part.startsWith('$') && part.endsWith('$')) {
      out += renderTex(part.slice(1, -1), false)
    } else {
      // Literal text -> MUST be HTML-escaped before it goes into innerHTML.
      out += escapeHtml(part.split(ESC).join('$'))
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
