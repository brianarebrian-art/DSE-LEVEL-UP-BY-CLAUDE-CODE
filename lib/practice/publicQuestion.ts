/**
 * Public practice payloads. Answer keys stay on the server until a student submits.
 *
 * Allowlists only: a new secret field on the bank type is not copied by accident.
 */
import type {
  ClozeSpec,
  Difficulty,
  LongQuestion,
  MatchingSpec,
  MCQuestion,
  OptionNote,
  TableSpec,
  TextQuestion,
  TrueFalseSpec,
  WrittenQuestion,
} from '@/data/questions/types'
import { gradeTable, toPublicTable, type TableGrade as TableGradeResult } from './cellGrading'
import {
  gradeCloze,
  gradeMatching,
  gradeTrueFalse,
  toPublicCloze,
  toPublicMatching,
  toPublicTrueFalse,
  type InteractiveGrade,
  type InteractiveInputs,
} from './interactiveGrading'
import { evaluateTimingFlag, seededOptionOrder, type TimingFlag } from './antiCheat'

export type PublicMc = {
  id: string
  type: 'mc'
  subject: string
  topic: string
  topicZh: string
  topicEn?: string
  framework: string
  frameworkZh: string
  frameworkEn?: string
  frameworkEmoji: string
  difficulty: Difficulty
  year: number
  marks: number
  content: string
  contentEn?: string
  /** Already shuffled. Index 0 is not the stored correct option. */
  options: string[]
  optionsEn?: string[]
  /** Canonical stored option indices matching the shuffled `options` order (DOCX Layer 1 & 5). */
  optionIds?: number[]
}

export type PublicWritten = {
  id: string
  type: 'text' | 'long'
  subject: string
  topic: string
  topicZh: string
  topicEn?: string
  framework: string
  frameworkZh: string
  frameworkEn?: string
  frameworkEmoji: string
  difficulty: Difficulty
  year: number
  marks: number
  content: string
  contentEn?: string
  suggestedMinutes?: number
  /** 子格式（例如 'table'）。唔識嘅值前端 fallback 純文字自評。 */
  format?: string
  /** 表格結構（已剔除 answer/answer_text/accept/formula 答案鍵）。 */
  table?: TableSpec
  tableEn?: TableSpec
  /** 配對／填空／真假結構（已剔除 correct/accept/answer_text/correction 答案鍵）。 */
  matching?: MatchingSpec
  matchingEn?: MatchingSpec
  cloze?: ClozeSpec
  clozeEn?: ClozeSpec
  trueFalse?: TrueFalseSpec
  trueFalseEn?: TrueFalseSpec
}

export type OptionNotePublic = {
  optionText: string
  zh: string
  en?: string
}

export type McCheckResult = {
  correct: boolean
  correctText: string
  /** 正確選項喺儲存次序嘅 index，前端高亮用 id 唔用文字比對。 */
  correctOptionId: number
  explanation: string
  explanationEn?: string
  steps?: string[]
  stepsEn?: string[]
  mcHack?: string
  mcHackEn?: string
  optionNotes?: OptionNotePublic[]
  /** Non-punitive response-time telemetry flag for teacher review only (DOCX §7 P1). */
  timingFlag?: TimingFlag
}

export type WrittenKeyResult = {
  referenceAnswer: string
  /** 表格題逐格判分結果（server 判分，提交後先回）。 */
  tableResult?: TableGradeResult
  /** 完整表格（含答案），提交後先回，俾學生對照。 */
  table?: TableSpec
  tableEn?: TableSpec
  /** 配對／填空／真假逐項判分結果（server 判分，提交後先回）。 */
  interactiveResult?: InteractiveGrade
  /** 完整規格（含答案鍵），提交後先回，俾學生對照。 */
  matching?: MatchingSpec
  matchingEn?: MatchingSpec
  cloze?: ClozeSpec
  clozeEn?: ClozeSpec
  trueFalse?: TrueFalseSpec
  trueFalseEn?: TrueFalseSpec
  referenceAnswerEn?: string
  markingScheme?: string
  markingSchemeEn?: string
  explanation?: string
  explanationEn?: string
}

export type PublicPaperMc = {
  id: string
  marks: number
  content: string
  contentEn?: string
  options: string[]
  optionsEn: string[]
  answerIndex?: number
  explanation?: string
  explanationEn?: string
}

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function toPublicMc(q: MCQuestion, random: () => number = Math.random): PublicMc {
  const order = shuffle(q.options.map((_, i) => i), random)
  const optionsEn = q.optionsEn
    ? order.map((i) => q.optionsEn![i] ?? q.options[i])
    : undefined
  return {
    id: q.id,
    type: 'mc',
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
    options: order.map((i) => q.options[i]),
    optionsEn,
    optionIds: order,
  }
}

/**
 * Layer 1 + Layer 5: Deterministic per-student seeded option shuffle.
 * Same student refreshing gets identical option order; distinct students get independent orders.
 */
export function toPublicMcSeeded(q: MCQuestion, studentSeed: string): PublicMc {
  const order = seededOptionOrder(studentSeed, q.id, q.options.length)
  const optionsEn = q.optionsEn
    ? order.map((i) => q.optionsEn![i] ?? q.options[i])
    : undefined
  return {
    id: q.id,
    type: 'mc',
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
    options: order.map((i) => q.options[i]),
    optionsEn,
    optionIds: order,
  }
}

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
    format: q.format,
    table: q.table,
    tableEn: q.tableEn,
    matching: q.matching,
    matchingEn: q.matchingEn,
    cloze: q.cloze,
    clozeEn: q.clozeEn,
    trueFalse: q.trueFalse,
    trueFalseEn: q.trueFalseEn,
  }
  if (q.type === 'long') {
    const longQ: LongQuestion = { ...shared, type: 'long', suggestedMinutes: q.suggestedMinutes }
    return longQ
  }
  const textQ: TextQuestion = { ...shared, type: 'text', explanation: '' }
  return textQ
}

/** Bookmark lookup: stem only. No options, index, explanation, or model answer. */
export function toStem(q: {
  id: string
  type: string
  topic: string
  topicZh: string
  difficulty: string
  content: string
  contentEn?: string
}) {
  return {
    id: q.id,
    type: q.type,
    topic: q.topic,
    topicZh: q.topicZh,
    difficulty: q.difficulty,
    content: q.content,
    contentEn: q.contentEn,
  }
}

export function toPublicWritten(q: WrittenQuestion): PublicWritten {
  return {
    id: q.id,
    type: q.type,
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
    suggestedMinutes: q.type === 'long' ? q.suggestedMinutes : undefined,
    format: q.format,
    table: q.table ? toPublicTable(q.table) : undefined,
    tableEn: q.tableEn ? toPublicTable(q.tableEn) : undefined,
    // 配對／填空／真假：allowlist 重建剔除答案鍵先入學生 payload。
    matching: q.format === 'matching' && q.matching ? toPublicMatching(q.matching) : undefined,
    matchingEn:
      q.format === 'matching' && q.matchingEn ? toPublicMatching(q.matchingEn) : undefined,
    cloze: q.format === 'cloze' && q.cloze ? toPublicCloze(q.cloze) : undefined,
    clozeEn: q.format === 'cloze' && q.clozeEn ? toPublicCloze(q.clozeEn) : undefined,
    trueFalse:
      q.format === 'true_false' && q.trueFalse ? toPublicTrueFalse(q.trueFalse) : undefined,
    trueFalseEn:
      q.format === 'true_false' && q.trueFalseEn ? toPublicTrueFalse(q.trueFalseEn) : undefined,
  }
}

export function checkMc(
  q: MCQuestion,
  chosenText: string,
  opts?: { durationMs?: number | null },
): McCheckResult | null {
  let matchedIndex = q.options.indexOf(chosenText)
  if (matchedIndex === -1 && Array.isArray(q.optionsEn)) {
    matchedIndex = q.optionsEn.indexOf(chosenText)
  }
  if (matchedIndex === -1) return null
  // 防呆：correctIndex 唔合法／正確選項空白就唔好回 200 扮正常
  // （地理答案空白根因），回 null 等 route 報錯，唔出空白答案。
  if (
    !Number.isInteger(q.correctIndex) ||
    q.correctIndex < 0 ||
    q.correctIndex >= q.options.length ||
    !q.options[q.correctIndex]?.trim()
  ) {
    return null
  }
  const correctText = q.options[q.correctIndex]
  const correct = matchedIndex === q.correctIndex
  const optionNotes = notesFor(q)
  const timing = evaluateTimingFlag({
    durationMs: opts?.durationMs,
    expectedSeconds: q.expected_seconds,
    difficulty: q.difficulty,
    correct,
  })
  return {
    correct,
    correctText,
    correctOptionId: q.correctIndex,
    explanation: q.explanation,
    explanationEn: q.explanationEn,
    steps: q.steps,
    stepsEn: q.stepsEn,
    mcHack: q.mcHack,
    mcHackEn: q.mcHackEn,
    optionNotes,
    timingFlag: timing.timingFlag,
  }
}

function notesFor(q: MCQuestion): OptionNotePublic[] | undefined {
  if (!q.optionNotes?.length) return undefined
  const out: OptionNotePublic[] = []
  for (const note of q.optionNotes) {
    const optionText = q.options[note.optionId]
    if (!optionText) continue
    out.push({ optionText, zh: note.zh, en: note.en })
  }
  return out.length ? out : undefined
}

export function writtenKey(
  q: WrittenQuestion,
  tableInputs?: Record<string, string>,
  interactiveInputs?: InteractiveInputs,
): WrittenKeyResult {
  // 表格題：逐格判分喺 server 做，答案鍵唔入學生 payload；
  // 提交後先回逐格結果同完整表格俾學生對照。
  const tablePart: Partial<WrittenKeyResult> =
    q.format === 'table' && q.table
      ? {
          table: q.table,
          tableEn: q.tableEn,
          tableResult: gradeTable(q.table, tableInputs ?? {}),
        }
      : {}
  // 配對／填空／真假：逐項判分喺 server 做，答案鍵唔入學生 payload；
  // 提交後先回逐項結果同完整規格俾學生對照。判分以中文版規格為準
  // （中英結構一致、key 相同）；無中文版時用英文版。
  const inputs = interactiveInputs ?? {}
  const interactivePart: Partial<WrittenKeyResult> =
    q.format === 'matching' && (q.matching || q.matchingEn)
      ? {
          matching: q.matching,
          matchingEn: q.matchingEn,
          interactiveResult: gradeMatching((q.matching ?? q.matchingEn)!, inputs),
        }
      : q.format === 'cloze' && (q.cloze || q.clozeEn)
        ? {
            cloze: q.cloze,
            clozeEn: q.clozeEn,
            interactiveResult: gradeCloze((q.cloze ?? q.clozeEn)!, inputs),
          }
        : q.format === 'true_false' && (q.trueFalse || q.trueFalseEn)
          ? {
              trueFalse: q.trueFalse,
              trueFalseEn: q.trueFalseEn,
              interactiveResult: gradeTrueFalse((q.trueFalse ?? q.trueFalseEn)!, inputs),
            }
          : {}
  if (q.type === 'long') {
    return {
      referenceAnswer: q.referenceAnswer,
      referenceAnswerEn: q.referenceAnswerEn,
      markingScheme: q.markingScheme,
      markingSchemeEn: q.markingSchemeEn,
      explanation: q.explanation,
      explanationEn: q.explanationEn,
      ...tablePart,
      ...interactivePart,
    }
  }
  return {
    referenceAnswer: q.referenceAnswer,
    referenceAnswerEn: q.referenceAnswerEn,
    explanation: q.explanation,
    explanationEn: q.explanationEn,
    ...tablePart,
    ...interactivePart,
  }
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

export function projectPaperMc(
  item: { question: MCQuestion; options: string[]; optionsEn: string[]; answerIndex: number },
  withExplain: boolean,
): PublicPaperMc {
  const base: PublicPaperMc = {
    id: item.question.id,
    marks: item.question.marks,
    content: item.question.content,
    contentEn: item.question.contentEn,
    options: item.options,
    optionsEn: item.optionsEn,
  }
  if (!withExplain) return base
  return {
    ...base,
    answerIndex: item.answerIndex,
    explanation: item.question.explanation,
    explanationEn: item.question.explanationEn,
  }
}

export function projectPaperWritten(q: WrittenQuestion, withExplain: boolean): PublicWritten | (PublicWritten & WrittenKeyResult) {
  const base = toPublicWritten(q)
  if (!withExplain) return base
  return { ...base, ...writtenKey(q) }
}
