/**
 * Student-visible label guard (metadata leak repair, 2026-12-13).
 *
 * `framework` / `frameworkZh` / `frameworkEn` in the bank were written as
 * production notes on many rows, not as topic labels. Live examples carried
 * the worked answer itself, e.g. a physics framework naming the exact
 * d_min values the stem asks for, and an economics framework spelling out
 * the causal chain that is the marking point. Those fields are allowlisted
 * into the student payload, so the leak reached students before answering.
 *
 * A framework value may only reach a student when it reads as a short
 * curriculum label. Anything sentence-like, equation-like, or carrying a
 * computed value falls back to the topic label, which is already shown.
 * This is deliberately conservative: losing a subtopic label is a minor
 * display cost, leaking an answer is not.
 */

const MAX_LABEL_LENGTH = 48
const MAX_LABEL_LENGTH_EN = 80

const UNSAFE_LABEL =
  /[=→⇒≒≈]|[；;。]|等於|答案|正確選項|因此|所以|故此|由此可見|由.+決定|\bequals?\b|\btherefore\b|\bhence\b|\bdetermined by\b|\bdepends on\b|\d+\.\d+|\d+\s*(?:nm|mm|cm|km|kg|mg|eV|Hz|mol|%|元|億|萬)/i

/** True when the value reads as a short curriculum label, not a worked note. */
export function isSafeFrameworkLabel(
  value: string | undefined | null,
  lang: 'zh' | 'en' = 'zh',
): boolean {
  if (!value) return false
  const label = value.trim()
  if (!label) return false
  // English curriculum labels run longer than Chinese ones; judge by script
  // so a legit English label on a Chinese row is not thrown away.
  const ascii = [...label].filter((c) => c.charCodeAt(0) < 128).length
  const mostlyAscii = ascii / label.length > 0.8
  const max = lang === 'en' || mostlyAscii ? MAX_LABEL_LENGTH_EN : MAX_LABEL_LENGTH
  if (label.length > max) return false
  if (UNSAFE_LABEL.test(label)) return false
  // A colon introducing a long Chinese clause is a note, not a label
  // (e.g. "電子衍射：電子經 60 V 加速，…" vs "學習單位 13：圓方程").
  if (!mostlyAscii) {
    const colon = label.search(/[:：]/)
    if (colon >= 0 && label.length - colon > 24) return false
  }
  return true
}

function truncateLabel(label: string, lang: 'zh' | 'en'): string {
  const ascii = [...label].filter((c) => c.charCodeAt(0) < 128).length
  const mostlyAscii = ascii / label.length > 0.8
  const max = lang === 'en' || mostlyAscii ? MAX_LABEL_LENGTH_EN : MAX_LABEL_LENGTH
  if (label.length <= max) return label
  const cut = label.slice(0, max)
  const boundary = Math.max(
    cut.lastIndexOf(' '),
    cut.lastIndexOf(','),
    cut.lastIndexOf('，'),
    cut.lastIndexOf('、'),
    cut.lastIndexOf('·'),
    cut.lastIndexOf('-'),
    cut.lastIndexOf('—'),
  )
  // Only honour a boundary reasonably close to the limit; otherwise a hard
  // cut at the limit (Chinese labels often have no spaces).
  const end = boundary >= max * 0.6 ? boundary : max
  return cut.slice(0, end).replace(/[\s,，、·:：\-—]+$/u, '')
}

/**
 * The label itself when safe, otherwise a guaranteed-safe fallback.
 *
 * The fallback is usually the topic label, but some topic labels are
 * themselves over the length cap (e.g. the PE history topic English name
 * is 94 chars). Returning it unchecked made the answer-leak guard reject
 * the whole catalog request (500 for the entire subject). So the fallback
 * is validated too: colon-head first, then boundary truncation, then
 * empty string. The return value always passes isSafeFrameworkLabel or
 * is empty. Guard limits are unchanged.
 */
export function safeFrameworkLabel(
  value: string | undefined | null,
  fallback: string,
  lang: 'zh' | 'en' = 'zh',
): string {
  if (isSafeFrameworkLabel(value, lang)) return value!.trim()
  const fb = (fallback ?? '').trim()
  if (!fb) return ''
  if (isSafeFrameworkLabel(fb, lang)) return fb
  const colon = fb.search(/[:：]/)
  if (colon > 0) {
    const head = fb.slice(0, colon).trim()
    if (isSafeFrameworkLabel(head, lang)) return head
  }
  const truncated = truncateLabel(fb, lang)
  if (isSafeFrameworkLabel(truncated, lang)) return truncated
  return ''
}
