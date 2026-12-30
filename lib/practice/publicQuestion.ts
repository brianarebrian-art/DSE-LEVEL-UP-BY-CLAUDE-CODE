/**
 * Public practice payloads. Answer keys stay on the server until a student submits.
 *
 * Allowlists only: a new secret field on the bank type is not copied by accident.
 */
import type {
  ClozeSpec,
  CodeSpec,
  DrawingSpec,
  StaffNotationSpec,
  StimulusSpec,
  Difficulty,
  LabellingSpec,
  LongQuestion,
  MatchingSpec,
  NoteTakingSpec,
  OrderingSpec,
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
  gradeLabelling,
  gradeMatching,
  gradeNoteTaking,
  gradeOrdering,
  gradeTrueFalse,
  toPublicCloze,
  toPublicLabelling,
  toPublicMatching,
  toPublicNoteTaking,
  toPublicOrdering,
  toPublicTrueFalse,
  type InteractiveGrade,
  type InteractiveInputs,
} from './interactiveGrading'
import {
  gradeCode,
  gradeDrawing,
  gradeStaffNotation,
  gradeStimulus,
  toPublicCode,
  toPublicDrawing,
  toPublicStaffNotation,
  toPublicStimulus,
  type WrittenFormatGrade,
  type WrittenFormatInputs,
} from './writtenFormatsGrading'
import { evaluateTimingFlag, seededOptionOrder, type TimingFlag } from './antiCheat'
import { safeFrameworkLabel } from './safeLabel'
import { sanitizeQuestionImage } from './questionImage'
import { optionsHaveFixedLabels } from '@/lib/optionNotes'
import type { QuestionImage } from '@/data/questions/types'
import { toPublicBlueprint, type PublicBlueprint } from '@/lib/gap-repair/blueprint'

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
  /** 題目附圖（已過白名單；alt 唔載答案）。 */
  image?: QuestionImage
  /** Student-safe form labels only. Audit findings never travel here. */
  blueprint?: PublicBlueprint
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
  /** 題目附圖（已過白名單；alt 唔載答案）。 */
  image?: QuestionImage
  /** Student-safe form labels only. Audit findings never travel here. */
  blueprint?: PublicBlueprint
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
  /** 排序／標籤／筆記結構（已剔除 correctPosition／correct／accept 答案鍵）。 */
  ordering?: OrderingSpec
  orderingEn?: OrderingSpec
  labelling?: LabellingSpec
  labellingEn?: LabellingSpec
  noteTaking?: NoteTakingSpec
  noteTakingEn?: NoteTakingSpec
  /** 繪圖／材料／程式碼／五線譜結構（已剔除 checklist／correct／accept／
   *  answer_text／expectedOutput 答案鍵）。 */
  drawing?: DrawingSpec
  drawingEn?: DrawingSpec
  stimulus?: StimulusSpec
  stimulusEn?: StimulusSpec
  code?: CodeSpec
  codeEn?: CodeSpec
  staffNotation?: StaffNotationSpec
  staffNotationEn?: StaffNotationSpec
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
  /** 完整規格（含答案鍵），提交後先回，俾學生對照。 */
  ordering?: OrderingSpec
  orderingEn?: OrderingSpec
  labelling?: LabellingSpec
  labellingEn?: LabellingSpec
  noteTaking?: NoteTakingSpec
  noteTakingEn?: NoteTakingSpec
  /** 繪圖／材料／程式碼／五線譜逐項判分結果（server 判分，提交後先回；
   *  drawing 全部 selfMarkMarks，唔扮 AI 判圖）。 */
  writtenFormatResult?: WrittenFormatGrade
  /** 完整規格（含答案鍵／參考要點），提交後先回，俾學生對照。 */
  drawing?: DrawingSpec
  drawingEn?: DrawingSpec
  stimulus?: StimulusSpec
  stimulusEn?: StimulusSpec
  code?: CodeSpec
  codeEn?: CodeSpec
  staffNotation?: StaffNotationSpec
  staffNotationEn?: StaffNotationSpec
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
  /** 題目附圖（已過白名單；alt 唔載答案）。 */
  image?: QuestionImage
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
  const order = optionsHaveFixedLabels(q.options, q.optionsEn) ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i), random)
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
    framework: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkZh: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkEn: q.frameworkEn
      ? safeFrameworkLabel(q.frameworkEn, q.topicEn ?? q.topicZh, 'en')
      : q.frameworkEn,
    frameworkEmoji: q.frameworkEmoji,
    difficulty: q.difficulty,
    year: q.year,
    marks: q.marks,
    content: q.content,
    contentEn: q.contentEn,
    image: sanitizeQuestionImage(q.image),
    blueprint: toPublicBlueprint(q) ?? undefined,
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
  const order = optionsHaveFixedLabels(q.options, q.optionsEn) ? q.options.map((_, i) => i) : seededOptionOrder(studentSeed, q.id, q.options.length)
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
    framework: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkZh: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkEn: q.frameworkEn
      ? safeFrameworkLabel(q.frameworkEn, q.topicEn ?? q.topicZh, 'en')
      : q.frameworkEn,
    frameworkEmoji: q.frameworkEmoji,
    difficulty: q.difficulty,
    year: q.year,
    marks: q.marks,
    content: q.content,
    contentEn: q.contentEn,
    image: sanitizeQuestionImage(q.image),
    blueprint: toPublicBlueprint(q) ?? undefined,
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
    framework: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkZh: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkEn: q.frameworkEn
      ? safeFrameworkLabel(q.frameworkEn, q.topicEn ?? q.topicZh, 'en')
      : q.frameworkEn,
    frameworkEmoji: q.frameworkEmoji,
    difficulty: q.difficulty,
    year: q.year,
    marks: q.marks,
    content: q.content,
    contentEn: q.contentEn,
    image: sanitizeQuestionImage(q.image),
    blueprint: q.blueprint,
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
    ordering: q.ordering,
    orderingEn: q.orderingEn,
    labelling: q.labelling,
    labellingEn: q.labellingEn,
    noteTaking: q.noteTaking,
    noteTakingEn: q.noteTakingEn,
    drawing: q.drawing,
    drawingEn: q.drawingEn,
    stimulus: q.stimulus,
    stimulusEn: q.stimulusEn,
    code: q.code,
    codeEn: q.codeEn,
    staffNotation: q.staffNotation,
    staffNotationEn: q.staffNotationEn,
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
  /** 題目附圖（已過白名單；alt 唔載答案）。 */
  image?: QuestionImage
}) {
  return {
    id: q.id,
    type: q.type,
    topic: q.topic,
    topicZh: q.topicZh,
    difficulty: q.difficulty,
    content: q.content,
    contentEn: q.contentEn,
    image: sanitizeQuestionImage(q.image),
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
    framework: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkZh: safeFrameworkLabel(q.frameworkZh ?? q.framework, q.topicZh),
    frameworkEn: q.frameworkEn
      ? safeFrameworkLabel(q.frameworkEn, q.topicEn ?? q.topicZh, 'en')
      : q.frameworkEn,
    frameworkEmoji: q.frameworkEmoji,
    difficulty: q.difficulty,
    year: q.year,
    marks: q.marks,
    content: q.content,
    contentEn: q.contentEn,
    image: sanitizeQuestionImage(q.image),
    blueprint: toPublicBlueprint(q) ?? undefined,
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
    // 排序／標籤／筆記：allowlist 重建剔除答案鍵先入學生 payload。
    ordering: q.format === 'ordering' && q.ordering ? toPublicOrdering(q.ordering) : undefined,
    orderingEn:
      q.format === 'ordering' && q.orderingEn ? toPublicOrdering(q.orderingEn) : undefined,
    labelling:
      q.format === 'labelling' && q.labelling ? toPublicLabelling(q.labelling) : undefined,
    labellingEn:
      q.format === 'labelling' && q.labellingEn ? toPublicLabelling(q.labellingEn) : undefined,
    noteTaking:
      q.format === 'note_taking' && q.noteTaking ? toPublicNoteTaking(q.noteTaking) : undefined,
    noteTakingEn:
      q.format === 'note_taking' && q.noteTakingEn
        ? toPublicNoteTaking(q.noteTakingEn)
        : undefined,
    // 繪圖／材料／程式碼／五線譜：allowlist 重建剔除答案鍵先入學生 payload。
    drawing: q.format === 'drawing' && q.drawing ? toPublicDrawing(q.drawing) : undefined,
    drawingEn:
      q.format === 'drawing' && q.drawingEn ? toPublicDrawing(q.drawingEn) : undefined,
    stimulus:
      q.format === 'stimulus' && q.stimulus ? toPublicStimulus(q.stimulus) : undefined,
    stimulusEn:
      q.format === 'stimulus' && q.stimulusEn ? toPublicStimulus(q.stimulusEn) : undefined,
    code: q.format === 'code' && q.code ? toPublicCode(q.code) : undefined,
    codeEn: q.format === 'code' && q.codeEn ? toPublicCode(q.codeEn) : undefined,
    staffNotation:
      q.format === 'staff_notation' && q.staffNotation
        ? toPublicStaffNotation(q.staffNotation)
        : undefined,
    staffNotationEn:
      q.format === 'staff_notation' && q.staffNotationEn
        ? toPublicStaffNotation(q.staffNotationEn)
        : undefined,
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
  writtenInputs?: WrittenFormatInputs,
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
          : q.format === 'ordering' && (q.ordering || q.orderingEn)
            ? {
                ordering: q.ordering,
                orderingEn: q.orderingEn,
                interactiveResult: gradeOrdering((q.ordering ?? q.orderingEn)!, inputs),
              }
            : q.format === 'labelling' && (q.labelling || q.labellingEn)
              ? {
                  labelling: q.labelling,
                  labellingEn: q.labellingEn,
                  interactiveResult: gradeLabelling((q.labelling ?? q.labellingEn)!, inputs),
                }
              : q.format === 'note_taking' && (q.noteTaking || q.noteTakingEn)
                ? {
                    noteTaking: q.noteTaking,
                    noteTakingEn: q.noteTakingEn,
                    interactiveResult: gradeNoteTaking(
                      (q.noteTaking ?? q.noteTakingEn)!,
                      inputs,
                    ),
                  }
                : {}
  // 繪圖／材料／程式碼／五線譜：判分喺 server 做（drawing 只回要點自評，
  // code 唔執行程式碼），答案鍵唔入學生 payload；提交後先回結果同完整
  // 規格。判分以中文版規格為準（中英結構一致）；無中文版時用英文版。
  const written = writtenInputs ?? {}
  const writtenFormatPart: Partial<WrittenKeyResult> =
    q.format === 'drawing' && (q.drawing || q.drawingEn)
      ? {
          drawing: q.drawing,
          drawingEn: q.drawingEn,
          writtenFormatResult: gradeDrawing((q.drawing ?? q.drawingEn)!),
        }
      : q.format === 'stimulus' && (q.stimulus || q.stimulusEn)
        ? {
            stimulus: q.stimulus,
            stimulusEn: q.stimulusEn,
            writtenFormatResult: gradeStimulus((q.stimulus ?? q.stimulusEn)!, written),
          }
        : q.format === 'code' && (q.code || q.codeEn)
          ? {
              code: q.code,
              codeEn: q.codeEn,
              writtenFormatResult: gradeCode((q.code ?? q.codeEn)!, written),
            }
          : q.format === 'staff_notation' && (q.staffNotation || q.staffNotationEn)
            ? {
                staffNotation: q.staffNotation,
                staffNotationEn: q.staffNotationEn,
                writtenFormatResult: gradeStaffNotation(
                  (q.staffNotation ?? q.staffNotationEn)!,
                  written,
                ),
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
      ...writtenFormatPart,
    }
  }
  return {
    referenceAnswer: q.referenceAnswer,
    referenceAnswerEn: q.referenceAnswerEn,
    markingScheme: q.markingScheme,
    markingSchemeEn: q.markingSchemeEn,
    explanation: q.explanation,
    explanationEn: q.explanationEn,
    ...tablePart,
    ...interactivePart,
    ...writtenFormatPart,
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
    image: sanitizeQuestionImage(item.question.image),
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
