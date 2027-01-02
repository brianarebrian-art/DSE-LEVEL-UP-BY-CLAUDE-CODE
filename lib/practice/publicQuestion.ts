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
import { rewriteOptionLabels, rewriteOptionLabelsMaybe } from './rewriteOptionLabels'
import type { QuestionImage } from '@/data/questions/types'

export type PublicMc = {
  id: string
  displayId?: string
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
  /** Already shuffled. Index 0 is not the stored correct option. */
  options: string[]
  optionsEn?: string[]
  // Stored option indices are not sent: they would reveal each option's
  // original position. Display order is the shuffled `options` order itself.
}

export type PublicWritten = {
  id: string
  displayId?: string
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
  displayId?: string
  marks: number
  topic?: string
  topicZh?: string
  difficulty?: Difficulty
  content: string
  contentEn?: string
  /** 題目附圖（已過白名單；alt 唔載答案）。 */
  image?: QuestionImage
  options: string[]
  optionsEn: string[]
  answerIndex?: number
  explanation?: string
  explanationEn?: string
  /**
   * 解析字母已經係顯示次序（projectPaperMc 按 optionOrder 重寫咗）。
   * 列印歷史快照讀返嚟時靠呢個標記分辨舊快照（原文、要補重寫）
   * 同新快照（已重寫、唔可以再換一次）。
   */
  labelsInDisplayOrder?: true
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
    displayId: q.displayId,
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
    options: order.map((i) => q.options[i]),
    optionsEn,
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
    displayId: q.displayId,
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
    options: order.map((i) => q.options[i]),
    optionsEn,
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
  displayId?: string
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
    displayId: q.displayId,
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
    displayId: q.displayId,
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

/**
 * 學生見到嘅選項次序（顯示位置 → 原 index），同 catalog 嘅
 * toPublicMcSeeded 一字不差：固定標籤題恆等；其餘用 studentSeed
 * 重算 seededOptionOrder。studentSeed 攞唔到（訪客 cookie 缺失／
 * 唔合格式）回 null，caller 唔重寫解析字母並記錄，唔好估。
 */
export function optionOrderForStudent(
  q: Pick<MCQuestion, 'id' | 'options' | 'optionsEn'>,
  studentSeed: string | null,
): number[] | null {
  if (optionsHaveFixedLabels(q.options, q.optionsEn)) {
    return q.options.map((_, i) => i)
  }
  if (!studentSeed) return null
  return seededOptionOrder(studentSeed, q.id, q.options.length)
}

export function checkMc(
  q: MCQuestion,
  chosenText: string,
  opts?: { durationMs?: number | null; order?: readonly number[] | null },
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
  // 解析字母指儲存次序；學生見到嘅係洗牌次序。有 order 先重寫，
  // 冇（訪客 cookie 缺失）就原文返回，caller 已記錄 fallback。
  const order = opts?.order ?? null
  const optionNotes = notesFor(q, order)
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
    explanation: rewriteOptionLabelsMaybe(q.explanation, order, 'zh') ?? q.explanation,
    explanationEn: rewriteOptionLabelsMaybe(q.explanationEn, order, 'en'),
    steps: order ? q.steps?.map((s) => rewriteOptionLabels(s, order, 'zh')) : q.steps,
    stepsEn: order ? q.stepsEn?.map((s) => rewriteOptionLabels(s, order, 'en')) : q.stepsEn,
    mcHack: rewriteOptionLabelsMaybe(q.mcHack, order, 'zh'),
    mcHackEn: rewriteOptionLabelsMaybe(q.mcHackEn, order, 'en'),
    optionNotes,
    timingFlag: timing.timingFlag,
  }
}

function notesFor(
  q: MCQuestion,
  order?: readonly number[] | null,
): OptionNotePublic[] | undefined {
  if (!q.optionNotes?.length) return undefined
  const out: OptionNotePublic[] = []
  for (const note of q.optionNotes) {
    const optionText = q.options[note.optionId]
    if (!optionText) continue
    // note 內文寫嘅字母（例如「Option A: …」）同解析一樣指儲存次序，
    // 跟同一 order 重寫；note 本身掛邊個選項靠 optionText 對映，唔受影響。
    out.push({
      optionText,
      zh: rewriteOptionLabelsMaybe(note.zh, order, 'zh') ?? note.zh,
      en: rewriteOptionLabelsMaybe(note.en, order, 'en'),
    })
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
  item: {
    question: MCQuestion
    options: string[]
    optionsEn: string[]
    answerIndex: number
    optionOrder?: readonly number[]
  },
  withExplain: boolean,
): PublicPaperMc {
  const base: PublicPaperMc = {
    id: item.question.id,
    displayId: item.question.displayId,
    marks: item.question.marks,
    topic: item.question.topic,
    topicZh: item.question.topicZh,
    difficulty: item.question.difficulty,
    content: item.question.content,
    contentEn: item.question.contentEn,
    image: sanitizeQuestionImage(item.question.image),
    options: item.options,
    optionsEn: item.optionsEn,
  }
  if (!withExplain) return base
  // 列印卷選項已按 seed 洗牌，答案字母用 answerIndex（顯示位置）；
  // 解析字母要跟同一 optionOrder 重寫，先至同紙上字母對得上。
  const order = item.optionOrder ?? null
  return {
    ...base,
    answerIndex: item.answerIndex,
    explanation:
      rewriteOptionLabelsMaybe(item.question.explanation, order, 'zh') ??
      item.question.explanation,
    explanationEn: rewriteOptionLabelsMaybe(item.question.explanationEn, order, 'en'),
    ...(order ? { labelsInDisplayOrder: true as const } : {}),
  }
}

/**
 * 列印歷史舊快照補重寫：2027-01-02 之前存嘅 itemsKey 解析係原文
 * （儲存字母），但快照同時存咗 option_orders，讀返嚟嗰陣可以補換。
 * 新快照有 labelsInDisplayOrder 標記，唔再換（換多次會錯返轉頭）。
 * 形狀唔合／冇對應 order 嘅 item 原樣保留，唔估。
 */
export function rewriteSnapshotPaperItems(
  items: readonly unknown[],
  optionOrders: unknown,
): unknown[] {
  if (!Array.isArray(optionOrders)) return [...items]
  return items.map((item, i) => {
    const order = optionOrders[i]
    if (
      !item ||
      typeof item !== 'object' ||
      !Array.isArray(order) ||
      !order.every((v) => Number.isInteger(v))
    ) {
      return item
    }
    const row = item as Record<string, unknown>
    if (row.labelsInDisplayOrder === true) return item
    if (typeof row.explanation === 'string' || typeof row.explanationEn === 'string') {
      return {
        ...row,
        explanation:
          typeof row.explanation === 'string'
            ? rewriteOptionLabels(row.explanation, order, 'zh')
            : row.explanation,
        explanationEn:
          typeof row.explanationEn === 'string'
            ? rewriteOptionLabels(row.explanationEn, order, 'en')
            : row.explanationEn,
        labelsInDisplayOrder: true,
      }
    }
    const question = row.question
    if (question && typeof question === 'object') {
      const q = question as Record<string, unknown>
      if (typeof q.explanation === 'string' || typeof q.explanationEn === 'string') {
        return {
          ...row,
          question: {
            ...q,
            explanation:
              typeof q.explanation === 'string'
                ? rewriteOptionLabels(q.explanation, order, 'zh')
                : q.explanation,
            explanationEn:
              typeof q.explanationEn === 'string'
                ? rewriteOptionLabels(q.explanationEn, order, 'en')
                : q.explanationEn,
          },
          labelsInDisplayOrder: true,
        }
      }
    }
    return item
  })
}

export function projectPaperWritten(q: WrittenQuestion, withExplain: boolean): PublicWritten | (PublicWritten & WrittenKeyResult) {
  const base = toPublicWritten(q)
  if (!withExplain) return base
  return { ...base, ...writtenKey(q) }
}

/**
 * 對答案頁（AnswerSheetClient）食 PaperItem 巢狀形狀
 * （item.question.* + item.options + item.answerIndex），但列印投影
 * 同歷史快照係扁平 PublicPaperMc。唔轉形狀，開卷第一步讀
 * item.question.id 就會拋錯，成頁出唔到。呢度做最小轉換：
 * 扁平轉巢狀、已係巢狀原樣、唔識形狀原樣（唔估）。
 * 舊快照冇 topic／topicZh／difficulty，留空俾 client 自己 fallback。
 */
export function toAnswerSheetPaperItems(items: readonly unknown[]): unknown[] {
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item
    const row = item as Record<string, unknown>
    if (row.question && typeof row.question === 'object') return item
    if (typeof row.id !== 'string' || !Array.isArray(row.options)) return item
    return {
      question: {
        id: row.id,
        displayId: row.displayId,
        marks: row.marks,
        topic: row.topic ?? '',
        topicZh: row.topicZh ?? '',
        difficulty: row.difficulty ?? 'medium',
        content: row.content,
        contentEn: row.contentEn,
        image: row.image,
        explanation: row.explanation,
        explanationEn: row.explanationEn,
      },
      options: row.options,
      optionsEn: row.optionsEn,
      answerIndex: row.answerIndex,
    }
  })
}
