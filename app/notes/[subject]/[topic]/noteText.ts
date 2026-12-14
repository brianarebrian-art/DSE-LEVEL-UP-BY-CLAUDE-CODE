// 筆記正文模板層文字處理（2026-12-14）：唔改 296 份內容，
// 喺渲染前統一公式寫法、編號同長段拆分。

/**
 * 統一公式寫法，唔露 LaTeX 原始碼：
 * - \(...\) / \[...\] 轉 $...$ / $$...$$，交返現有 MathText（KaTeX）。
 * - $2x^2-5x-3=0$ 呢種以數字開頭嘅公式，MathText 嘅金額保護
 *   （$120,000 唔當公式）會誤食開頭 $2，令成條式露原始碼。
 *   喺數字前加 {} 避開金額判斷，KaTeX 渲染結果不變。
 * - 裸寫 x^2 / x_{n}（冇 $ 包住、含 ^ 或 _ 加括號）包返 $...$。
 */
export function normalizeMath(text: string): string {
  let out = text
    .replace(/\\\[([\s\S]+?)\\\]/g, (_m, tex: string) => `$$${tex.trim()}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_m, tex: string) => `$${tex.trim()}$`)

  out = out.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (m, display?: string, inline?: string) => {
    const tex = display ?? inline ?? ''
    if (!/^\d/.test(tex) || /[\u4e00-\u9fff]/.test(tex) || !/[a-zA-Z^_=+\-*/()<>]/.test(tex)) return m
    return display !== undefined ? `$$${'{}'}${tex}$$` : `$${'{}'}${tex}$`
  })

  // 裸公式：只處理冇 $ 嘅片段，避免郁到已包好嘅公式同金額。
  out = out
    .split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g)
    .map((part) => {
      if (part.startsWith('$')) return part
      return part.replace(
        /(?<![\w$])([A-Za-z][A-Za-z0-9]*(?:\^\{[^}]+\}|\^[A-Za-z0-9]+|_\{[^}]+\}|_[A-Za-z0-9]+)+)/g,
        (_m, tex: string) => `$${tex}$`,
      )
    })
    .join('')
  return out
}

/** 剝走內容自帶編號（「1.1 」「2、」「第三節」），編號由模板統一俾。 */
export function stripNumbering(text: string): string {
  return text
    .replace(/^\s*第[一二三四五六七八九十百\d]+[節章部分]\s*[：:、.]?\s*/, '')
    .replace(/^\s*\d+(?:\.\d+)*\s*[.、．:：)](?!\d)\s*/, '')
    .replace(/^\s*\d+(?:\.\d+)+\s+/, '')
    .trim()
}

export function dedupeLines(lines: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const line of lines) {
    const clean = stripNumbering(line)
    const key = clean.replace(/\s+/g, '')
    if (!clean || seen.has(key)) continue
    seen.add(key)
    out.push(clean)
  }
  return out
}

export type TextBlock = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] }

/**
 * 長段拆短：分號串連（≥3 段）變清單；其餘按句號分段，
 * 每段控制喺約 110 字（中文）／ 320 字元（英文）內。
 * $...$ 公式入面嘅分號／句號唔拆。
 */
export function splitLongText(raw: string): TextBlock[] {
  const text = normalizeMath(raw.trim())
  if (!text) return []

  const mathSpans: string[] = []
  const masked = text.replace(/\$\$[^$]+\$\$|\$[^$]+\$/g, (m) => {
    mathSpans.push(m)
    return `\u0001${mathSpans.length - 1}\u0002`
  })
  const restore = (s: string) =>
    s.replace(/\u0001(\d+)\u0002/g, (_m, i: string) => mathSpans[Number(i)] ?? '')

  const semicolonParts = masked
    .split(/[；;]\s*/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (semicolonParts.length >= 3 && semicolonParts.every((p) => p.length <= 160)) {
    return [{ kind: 'list', items: semicolonParts.map((p) => restore(p.replace(/[。．.]$/, ''))) }]
  }

  const sentences = masked.match(/[^。．.!?！？]+[。．.!?！？]?/g) ?? [masked]
  const limit = /[\u4e00-\u9fff]/.test(masked) ? 110 : 320
  const paragraphs: string[] = []
  let current = ''
  for (const sentence of sentences) {
    const s = sentence.trim()
    if (!s) continue
    if (current && current.length + s.length > limit) {
      paragraphs.push(current)
      current = s
    } else {
      current = current ? `${current}${/[\u4e00-\u9fff]$/.test(current) ? '' : ' '}${s}` : s
    }
  }
  if (current) paragraphs.push(current)
  return paragraphs.map((p) => ({ kind: 'paragraph' as const, text: restore(p) }))
}
