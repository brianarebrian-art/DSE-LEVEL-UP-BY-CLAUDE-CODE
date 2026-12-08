/** Browser-safe presentation only. No runtime server or crypto imports. */
import type { LongQuestion, OptionNote, TextQuestion, WrittenQuestion } from '@/data/questions/types'
import type { PublicWritten, OptionNotePublic } from './publicQuestion'

/** Client-side stand-in: answer fields are empty until /api/practice/check. */
export function withheldWritten(q: PublicWritten): WrittenQuestion {
  const shared = {
    id: q.id,
    subject: q.subject,
    topic: q.topic,
    topicZh: q.topicZh,
    topicEn: q.topicEn,
    framework: q.framework,
    frameworkZh: q.frameworkZh,
    frameworkEn: q.frameworkEn,
    frameworkEmoji: q.frameworkEmoji,
    difficulty: q.difficulty,
    year: q.year,
    marks: q.marks,
    content: q.content,
    contentEn: q.contentEn,
    referenceAnswer: '',
  }
  if (q.type === 'long') {
    const longQ: LongQuestion = { ...shared, type: 'long', suggestedMinutes: q.suggestedMinutes }
    return longQ
  }
  const textQ: TextQuestion = { ...shared, type: 'text', explanation: '' }
  return textQ
}

/** Map stored option notes onto the options the student actually saw. */
export function notesInSeenOrder(
  notes: readonly OptionNotePublic[] | undefined,
  seen: readonly { zh: string; optionId: number }[],
): OptionNote[] {
  if (!notes?.length) return []
  const byText = new Map(notes.map((n) => [n.optionText, n]))
  const out: OptionNote[] = []
  for (const opt of seen) {
    const note = byText.get(opt.zh)
    if (!note) continue
    out.push({ optionId: opt.optionId, zh: note.zh, en: note.en })
  }
  return out
}


/** Preserve server display order and bilingual pairing; IDs here are local display indices only. */
export function seenOptions(q: { options: readonly string[]; optionsEn?: readonly string[] }): Array<{ zh: string; en: string; optionId: number }> {
  return q.options.map((zh, i) => ({ zh, en: q.optionsEn?.[i] ?? zh, optionId: i }))
}
