import { PAPER_STRUCTURE, type PaperSection, type QuestionKind } from '@/data/dse-paper-formats'

// Founders' reply 22a (audit #10, 2026-10-04; wording approved as drafted, "22 ok").
// Each subject page says which parts of the real exam this site cannot practise, so
// a thousand multiple-choice questions are not read as covering the whole subject.
// Derived from PAPER_STRUCTURE (the paper table already shown on the page), never a
// hand-kept list: a subject with only written papers and no school-based assessment
// shows nothing.

const KINDS: Partial<Record<QuestionKind, { zh: string; en: string; noteZh?: string; noteEn?: string }>> = {
  listening: { zh: '聆聽', en: 'listening', noteZh: '要聽錄音', noteEn: 'needs recordings' },
  speaking: { zh: '口試', en: 'speaking' },
  performing: { zh: '演奏', en: 'performing' },
  creating: { zh: '創作', en: 'composing' },
  practical: { zh: '實習考試', en: 'practical exam' },
  'art-making': { zh: '藝術創作', en: 'art making' },
  design: { zh: '設計題', en: 'design tasks', noteZh: '要繪圖', noteEn: 'needs drawing' },
  integrated: { zh: '綜合能力（聆聽錄音）', en: 'integrated skills (listening recordings)' },
  fieldwork: { zh: '實地考察題', en: 'fieldwork-based question' },
}

export interface NotPractisedPart {
  zh: string
  en: string
}

function paperLabel(secs: PaperSection[]): string {
  const papers = new Set(secs.map((s) => s.paper))
  if (secs.length > 1 && papers.size === 1) return secs[0].paper
  return secs.map((s) => `${s.paper}${s.section ?? ''}`).join('、')
}

function weightLabel(secs: PaperSection[], en: boolean): string | null {
  if (secs.some((s) => s.weight === null)) return null
  const sum = Math.round(secs.reduce((n, s) => n + (s.weight as number), 0))
  return `${secs.some((s) => s.derived) ? (en ? 'about ' : '約 ') : ''}${sum}%`
}

/** The parts of the subject's exam this site has no way to practise, in paper order. */
export function notPractisedHere(subjectId: string): NotPractisedPart[] {
  const st = PAPER_STRUCTURE[subjectId]
  if (!st) return []
  const byKind = new Map<QuestionKind, PaperSection[]>()
  for (const sec of st.sections) {
    for (const k of sec.kinds) {
      if (!KINDS[k]) continue
      byKind.set(k, [...(byKind.get(k) ?? []), sec])
    }
  }
  const parts: NotPractisedPart[] = []
  for (const [k, secs] of byKind) {
    const label = KINDS[k]!
    const paper = paperLabel(secs)
    const wZh = weightLabel(secs, false)
    const wEn = weightLabel(secs, true)
    const zh = [label.noteZh, `卷 ${paper}`, wZh].filter(Boolean).join('，')
    const where = [`Paper ${paper.replace('、', ', ')}`, wEn].filter(Boolean).join(', ')
    const en = label.noteEn ? `${label.noteEn}; ${where}` : where
    parts.push({ zh: `${label.zh}（${zh}）`, en: `${label.en} (${en})` })
  }
  if (st.sbaPct > 0) parts.push({ zh: `校本評核（${st.sbaPct}%）`, en: `school-based assessment (${st.sbaPct}%)` })
  return parts
}

/** The sentence shown under the subject title, or null when every part can be practised here. */
export function notPractisedSentence(subjectId: string, en: boolean): string | null {
  const parts = notPractisedHere(subjectId)
  if (parts.length === 0) return null
  return en
    ? `Not covered here: ${parts.map((p) => p.en).join(', ')}. Prepare for these separately.`
    : `本站練唔到：${parts.map((p) => p.zh).join('、')}。呢啲部分要另外準備。`
}

/**
 * Per-card gap sentence for the subjects grid: ALWAYS a sentence, for every
 * subject, in both languages. Unlike notPractisedSentence (null when every
 * part is a written paper, kept for the subject detail page), a card must
 * never fall back to a page-wide generic line or to a claim about parts the
 * subject may not have.
 *
 * Built only from data already on the page:
 *  - the subject's real paper list and not-practised parts, from
 *    PAPER_STRUCTURE via notPractisedHere above (no hand-kept subject list,
 *    no invented papers);
 *  - what this site actually offers for the subject right now, from the
 *    same live inventory the card's counts and start link use
 *    (`inventory.mc` / `inventory.written`). A subject with 0 MC therefore
 *    says so here as well as on its start link, and a subject that later
 *    gains MC stops saying it without a code change.
 * `inventory === null` means counts are still loading or could not be
 * confirmed: the offer clause then makes no claim about MC/written counts.
 * A subject missing from PAPER_STRUCTURE gets the conservative sentence
 * only (no paper list is invented for it).
 */
export function subjectGapSentence(
  subjectId: string,
  en: boolean,
  inventory: { mc: number; written: number } | null,
): string {
  const st = PAPER_STRUCTURE[subjectId]
  const papers = st ? [...new Set(st.sections.map((s) => s.paper))] : []
  const parts = notPractisedHere(subjectId)

  const offer = inventory === null
    ? en
      ? 'Practice here is not a full mock of the exam papers; written questions are self-assessed only, with no human marking'
      : '本站練習唔係完整公開試卷別模擬，書寫題只作自評、無真人批改'
    : inventory.mc > 0 && inventory.written > 0
      ? en
        ? 'This site only has multiple-choice and self-assessed written questions; it is not a full mock of the exam papers, and written answers get no human marking'
        : '本站只有選擇題同書寫自評題，唔係完整公開試卷別模擬；書寫答案無真人批改'
      : inventory.mc === 0 && inventory.written > 0
        ? en
          ? 'This site has no multiple-choice questions for this subject yet, only self-assessed written questions; it is not a full mock of the exam papers, and written answers get no human marking'
          : '本站暫無選擇題，只有書寫自評題，唔係完整公開試卷別模擬；書寫答案無真人批改'
        : inventory.mc > 0
          ? en
            ? 'This site only has multiple-choice questions for this subject, with no self-assessed written questions yet; it is not a full mock of the exam papers'
            : '本站只有選擇題，暫無書寫自評題，唔係完整公開試卷別模擬'
          : en
            ? 'This site has no published questions for this subject yet, and practice here is not a full mock of the exam papers'
            : '本站暫未有已公開題目，練習亦唔係完整公開試卷別模擬'

  if (en) {
    const paperPart = papers.length ? `Exam papers: Paper ${papers.join(', ')}. ` : ''
    const missingPart = parts.length
      ? `Not covered here: ${parts.map((p) => p.en).join(', ')}. Prepare for these separately. `
      : ''
    return `${paperPart}${missingPart}${offer}.`
  }
  const paperPart = papers.length ? `本科公開試卷別：卷 ${papers.join('、')}。` : ''
  const missingPart = parts.length
    ? `本站練唔到：${parts.map((p) => p.zh).join('、')}。呢啲部分要另外準備。`
    : ''
  return `${paperPart}${missingPart}${offer}。`
}
