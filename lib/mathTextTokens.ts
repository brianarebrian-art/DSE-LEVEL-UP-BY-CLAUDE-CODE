// MathText 嘅 $ 切分（2026-12-14 根源修復）。
//
// 舊做法：先用一條 regex「保護」裸金額（$ 後緊跟數字、後面係空白／
// 標點／字母／中文就當金額），再 split $...$。兩個方向都出事，
// 筆記掃描實測 141 個欄位／38 份筆記受影響：
//   1. 保護過頭食真公式：$2x^2-5x-3=0$ 嘅 $2 後跟 x、
//      $72 \times 70 = 5040$ 數字後空白、$1200$ 純數字公式，
//      開頭俾換走，成條式露原始碼加孤兒 $。
//   2. 保護唔夠金額誤配對：英文金額後跟 ASCII 標點唔受保護，
//      HK$480,000 and liabilities of HK$170,000. 兩個金額 $
//      配成一對「公式」，成句英文俾 KaTeX 當數學排版。
//
// 新做法：掃描式 tokeniser，逐個 $ 搵最近嘅未 escape closing $，
// 判斷中間內容係咪合理 TeX 先決定渲染定當 literal：
//   - HK$／US$／NT$ 加數字永遠係金額，唔做公式定界。
//   - 裸 $ 只喺配唔到合理公式時先當金額（$45 billion、
//     售價 $120,000、成本 $80,000 保持 literal）。
//   - 合理 TeX 判準擋：完整英文句子（. 後大寫新句）、以 HK 結尾
//     （誤配對特徵）、分號加英文詞串、金額開頭加英文／中文散文、
//     未 escape 嘅 %（TeX 入面係 comment，唔係百分號）。
//   - \$ escape、$$...$$ display 照舊。
//
// 呢個檔係純函數、冇 React／KaTeX 依賴，components/MathText.tsx
// 同 lib/__tests__/math-renders.test.mts 共用同一份邏輯，
// 測試唔使再複刻切分（複刻版冇包括金額保護，正係舊 bug 測唔到嘅原因）。

export type MathTextToken =
  | { kind: 'text'; text: string; raw: string }
  | { kind: 'math'; tex: string; display: boolean; raw: string }

// \text{...} 等入面嘅文字係作者明寫嘅文字，唔好俾散文判準誤傷
// （例如 $\text{Find } x$、$\text{售價} = 500$）。
function stripTextCommands(tex: string): string {
  let out = tex
  for (let n = 0; n < 4; n++) {
    const next = out.replace(
      /\\(?:text|textbf|textit|textrm|textsf|texttt|mathrm|mathbf|mathit|operatorname|mbox)\{[^{}]*\}/g,
      ' ',
    )
    if (next === out) break
    out = next
  }
  return out
}

/** $...$ 中間嘅內容係咪合理 TeX，定係兩個金額誤配對出嚟嘅散文。 */
function isPlausibleTex(content: string): boolean {
  const tex = content.trim()
  if (!tex) return false
  // 未 escape 嘅 % 喺 TeX 係 comment，會食走後面成段；百分號公式
  // 應該寫 $50\%$。$50%$ 當 literal，唔好渲染到唔見咗個 %。
  if (/(^|[^\\])%/.test(tex)) return false

  const bare = stripTextCommands(tex)
  // 誤配對特徵：內容以貨幣前綴結尾，即係下一個金額嘅 $ 俾人當咗
  // closing（…liabilities of HK$170,000）。
  if (/(?:^|[^A-Za-z])(?:HK|US|NT)\s*$/.test(bare)) return false
  // 完整英文句子：句號／問號／感嘆號後大寫開新句。
  if (/[.!?]\s+[A-Z]/.test(bare)) return false
  // 分號加英文詞串（…; find the capital）。$x=1; y=2$ 單字母唔受影響。
  if (/;\s*[A-Za-z]{2,}/.test(bare)) return false
  // 中文句末標點唔會出現喺 inline 公式入面。
  if (/[。；？！]/.test(bare)) return false
  // 內容以連接詞／介詞收尾，係散文俾人截斷，唔係公式。
  if (/\b(?:and|or|of|the|to|for|with|per|in|on|at|is|are|was|were)$/i.test(bare)) return false

  const hasMathSignal = /\\[a-zA-Z]+|[\^_=<>+*/()[\]{}|]/.test(bare)
  if (!hasMathSignal) {
    // 冇任何數學符號，仲要有英文詞串，係散文：
    // $45 billion and $…、$480,000 and liabilities of HK$…
    // $AB CD$（全大寫點名）、$x and y$（單字母夾詞）唔受影響。
    if (/[a-z]{2,}\s+[a-z]{2,}/.test(bare)) return false
    // 金額開頭跟住散文：$120,000、成本 $…、$45 billion and $…
    // 純數字公式 $1200$、$1200元$（closing 貼住）照渲染。
    if (/^\d[\d,]*(?:\.\d+)?(?:\s|,|、|，|：|:)/.test(bare) && /[a-z]{2,}|[\u4e00-\u9fff]/.test(bare)) {
      return false
    }
    // 中文散文誤配對：$500元和$300元、$x 元，成本 $y 元。
    // $1200元$、$2倍$ 單個中文單位照渲染。
    if (/^\d/.test(bare) && (bare.match(/[\u4e00-\u9fff]/g) ?? []).length >= 2) return false
    if (/[\u4e00-\u9fff]/.test(bare) && /[，、：]/.test(bare)) return false
    // 金額加標點加尾隨空白，係下一個 $ 之前嘅散文截斷：
    // cost $45, formula $x=1$ 唔好食咗公式開頭。
    if (/^\d[\d,]*(?:\.\d+)?[,;:]$/.test(tex) && /\s$/.test(content)) return false
    if (/^\d[\d,]*(?:\.\d+)?$/.test(tex) && content !== tex) return false
  }
  return true
}

const CURRENCY_PREFIX = /(?:^|[^A-Za-z])(?:HK|US|NT)$/

/**
 * 將一段文字切成 literal 同公式 token。無損：所有 token 嘅 raw
 * 拼返就係原文。literal 嘅 text 已將 \$ 還原做 $；公式嘅 tex
 * 保留 \$，交 KaTeX 渲染做 $。
 */
export function tokenizeMathText(text: string): MathTextToken[] {
  const tokens: MathTextToken[] = []
  let literal = ''
  let literalRaw = ''
  const flushLiteral = () => {
    if (literalRaw) tokens.push({ kind: 'text', text: literal, raw: literalRaw })
    literal = ''
    literalRaw = ''
  }
  const pushLiteral = (ch: string, raw: string) => {
    literal += ch
    literalRaw += raw
  }

  let i = 0
  while (i < text.length) {
    const ch = text[i]
    // \$ escape：永遠係 literal 美元符號。
    if (ch === '\\' && text[i + 1] === '$') {
      pushLiteral('$', '\\$')
      i += 2
      continue
    }
    if (ch !== '$') {
      pushLiteral(ch, ch)
      i++
      continue
    }
    // $$...$$ display：作者明寫，照信任（內容唔可以含未 escape 嘅 $）。
    if (text[i + 1] === '$') {
      const close = text.indexOf('$$', i + 2)
      const content = close > i + 2 ? text.slice(i + 2, close) : ''
      if (content && !/(^|[^\\])\$/.test(content)) {
        flushLiteral()
        tokens.push({ kind: 'math', tex: content, display: true, raw: text.slice(i, close + 2) })
        i = close + 2
        continue
      }
      pushLiteral('$', '$')
      i++
      continue
    }
    // HK$480,000：貨幣前綴加數字永遠係金額，唔做公式定界。
    if (/\d/.test(text[i + 1] ?? '') && CURRENCY_PREFIX.test(text.slice(Math.max(0, i - 3), i))) {
      pushLiteral('$', '$')
      i++
      continue
    }
    // 搵最近嘅未 escape closing $，判斷內容係咪合理 TeX。
    // 唔合理就當呢個 $ 係金額／散文，逐字前進，等後面真公式自己配對。
    let close = -1
    for (let j = i + 1; j < text.length; j++) {
      if (text[j] === '\\' && text[j + 1] === '$') {
        j++
        continue
      }
      if (text[j] === '$') {
        close = j
        break
      }
    }
    if (close > i + 1 && isPlausibleTex(text.slice(i + 1, close))) {
      flushLiteral()
      tokens.push({
        kind: 'math',
        tex: text.slice(i + 1, close),
        display: false,
        raw: text.slice(i, close + 1),
      })
      i = close + 1
      continue
    }
    pushLiteral('$', '$')
    i++
  }
  flushLiteral()
  return tokens
}
