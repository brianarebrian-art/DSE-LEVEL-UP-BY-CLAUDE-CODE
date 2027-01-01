// 書寫題得分點檢查表（D3）：由該題評分準則逐行拆出可勾選項目。
// 只做自評對照，唔計分、唔儲存、唔扮 AI／教師批改。通用尺度唔扮逐題得分點。
import { isGenericMarkingScale } from './genericWritingGuide'

export interface MarkingPoint { id: string; text: string; marks: number | null }

const HEADING = /^(評分準則|評卷參考|參考答案|marking scheme|mark scheme|reference answer)\s*[:：]?\s*$/i

export function parseMarkingChecklist(scheme: string | null | undefined): MarkingPoint[] {
  if (!scheme?.trim() || isGenericMarkingScale(scheme)) return []
  const raw = scheme
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .flatMap((line) => {
      const t = line.trim()
      // 一行內以分號分隔多個得分點時拆開；但保留含分號嘅長句完整性門檻。
      return t.length > 40 && /[；;]/.test(t) ? t.split(/[；;]/) : [t]
    })
    .map((s) => s.trim().replace(/^[-•·*]\s*/, '').replace(/^\d+[.)、]\s*/, ''))
    .filter((s) => s.length >= 4 && !HEADING.test(s))
  const seen = new Set<string>()
  const points: MarkingPoint[] = []
  for (const text of raw) {
    if (seen.has(text)) continue
    seen.add(text)
    const m = text.match(/\[(\d+(?:\.\d+)?)\s*(?:M|分|marks?)\]/i) ?? text.match(/[（(](\d+(?:\.\d+)?)\s*(?:分|marks?)[）)]/i) ?? text.match(/(\d+(?:\.\d+)?)\s*(?:分|marks?)\s*$/i)
    points.push({ id: `p${points.length + 1}`, text, marks: m ? Number(m[1]) : null })
    if (points.length >= 12) break
  }
  // 得一行又好長，多數係整段準則而唔係逐點清單；照列一項俾學生對照，
  // 唔好硬拆句子扮得分點。
  return points
}
