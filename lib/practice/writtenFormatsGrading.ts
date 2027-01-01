// 繪圖／材料／程式碼／五線譜判分引擎（2026-12-12 全筆試格式）—— 純函數，
// 無 server-only、無 React。沿表格／互動題模式：data.format 子格式
// （'drawing'／'stimulus'／'code'／'staff_notation'），唔加新 type。
//
// ⚠️ 答案鍵紅線：
// - drawing.checklist（參考要點）
// - stimulus／staff_notation 子題 correct／accept／answer_text
// - code blanks／expectedOutput 嘅 accept／answer_text
// 全部只可以留喺 server／題庫。俾學生嘅版本必須先經 toPublicDrawing／
// toPublicStimulus／toPublicCode／toPublicStaffNotation 以 allowlist 重建
// （唔係 delete 欄位），新加嘅秘密欄位唔會意外漏出街。判分喺 server
// （/api/practice/check），提交後先回逐項結果同完整規格。
//
// 判分口徑（申報）：
// - drawing：唔做 AI 判圖、唔做圖像比對。server 只回參考要點清單，
//   全部 marks 列入 selfMarkMarks，學生逐項剔選自評俾分（前端計自評分，
//   server awardedMarks 恆為 0，唔扮自動判分）。
// - stimulus／staff_notation 子題：MC 揀啱俾分、揀錯／空白 0 分；短答
//   正規化（沿 normalizeTextInput）後中 accept 俾分，非空白唔中回 'self'
//   待自評（開放寫法唔判錯，同表格文字格一致），空白 'blank'。
// - code：唔執行任何程式碼（server／瀏覽器都唔 eval）。逐行填空＋預期
//   輸出以文字比對判分：正規化係 NFKC、trim、摺疊連續空格、轉細階、
//   去尾分號；中 accept 俾分，非空白唔中回 'self'（寫法可以等價但唔同，
//   唔判錯），空白 'blank'。限制：唔驗證程式真係行得通，大小寫不分
//   意味變數名大小寫差異唔會被捉，出題要接受呢個寬容度或將關鍵寫法
//   列入 accept 講明。

import type {
  CodeSpec,
  DrawingSpec,
  StaffNotationSpec,
  StimulusMaterial,
  StimulusSpec,
  StimulusSubQuestion,
} from '../../data/questions/types.ts'
import { normalizeTextInput, type CellGradeStatus } from './cellGrading.ts'

export type WrittenFormat = 'drawing' | 'stimulus' | 'code' | 'staff_notation'

export interface WrittenFormatItemGrade {
  key: string
  status: CellGradeStatus
  marksAwarded: number
  marks: number
}

export interface WrittenFormatGrade {
  format: WrittenFormat
  /** auto＝全部客觀判分；self＝全部自評（drawing）；mixed＝部分自評。 */
  mode: 'auto' | 'self' | 'mixed'
  items: WrittenFormatItemGrade[]
  totalMarks: number
  /** 已確定俾嘅分（唔包括待自評；drawing 恆為 0）。 */
  awardedMarks: number
  /** 待學生自評嘅分數總和。 */
  selfMarkMarks: number
}

/** 學生作答傳輸格式：key → 字串。drawing 用 '__drawing'='1' 表示已畫；
 *  stimulus／staff_notation 用子題 key（MC 係選項文字、短答係輸入文字）；
 *  code 用填空 key，預期輸出用 '__output'。 */
export type WrittenFormatInputs = Record<string, string>

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function acceptList(accept?: string[], answerText?: string): string[] {
  if (accept && accept.length > 0) return accept
  return answerText !== undefined ? [answerText] : []
}

function gradeOpenText(
  raw: string,
  accept: string[],
  normalize: (s: string) => string,
): CellGradeStatus {
  if (raw.trim() === '') return 'blank'
  const normalized = normalize(raw)
  return accept.some((candidate) => normalize(candidate) === normalized)
    ? 'correct'
    : 'self'
}

/** 程式碼正規化：沿文字正規化再去尾分號（pseudocode 寫唔寫分號都接受）。 */
export function normalizeCodeInput(raw: string): string {
  return normalizeTextInput(raw).replace(/;+$/, '').trim()
}

// ── toPublic*（allowlist 重建，剔除答案鍵）────────────────────────────────

/** 學生版繪圖：剔除成個 checklist，只留畫布設定同要點總分。 */
export function toPublicDrawing(spec: DrawingSpec): DrawingSpec {
  const totalMarks = (spec.checklist ?? []).reduce(
    (sum, item) => sum + (item.marks ?? 1),
    0,
  )
  return {
    ...(spec.title ? { title: spec.title } : {}),
    ...(spec.prompt ? { prompt: spec.prompt } : {}),
    ...(spec.canvas
      ? {
          canvas: {
            ...(spec.canvas.width !== undefined ? { width: spec.canvas.width } : {}),
            ...(spec.canvas.height !== undefined ? { height: spec.canvas.height } : {}),
            ...(spec.canvas.background ? { background: spec.canvas.background } : {}),
          },
        }
      : {}),
    totalMarks,
  }
}

/** image src 只接受站內絕對路徑或 https；`//host` 係 protocol-relative 外站，唔算站內。 */
export function isSafeStimulusImageSrc(src: unknown): src is string {
  return (
    typeof src === 'string' &&
    !/[\s\\\u0000-\u001f\u007f]/.test(src) &&
    ((src.startsWith('/') && !src.startsWith('//')) || src.startsWith('https://'))
  )
}

function toPublicMaterial(material: StimulusMaterial): StimulusMaterial {
  const safeSrc =
    material.image && isSafeStimulusImageSrc(material.image.src)
      ? material.image.src
      : undefined
  return {
    kind: material.kind,
    ...(material.title ? { title: material.title } : {}),
    ...(material.caption ? { caption: material.caption } : {}),
    alt: material.alt,
    ...(material.chart
      ? {
          chart: {
            type: material.chart.type,
            labels: [...material.chart.labels],
            values: [...material.chart.values],
            ...(material.chart.unit ? { unit: material.chart.unit } : {}),
            ...(material.chart.seriesLabel
              ? { seriesLabel: material.chart.seriesLabel }
              : {}),
          },
        }
      : {}),
    ...(material.map
      ? {
          map: {
            features: material.map.features.map((f) => ({
              label: f.label,
              x: f.x,
              y: f.y,
              ...(f.kind ? { kind: f.kind } : {}),
            })),
            ...(material.map.outline
              ? { outline: material.map.outline.map((pt) => ({ x: pt.x, y: pt.y })) }
              : {}),
          },
        }
      : {}),
    ...(safeSrc ? { image: { src: safeSrc } } : {}),
  }
}

function toPublicSubQuestions(
  subQuestions: StimulusSubQuestion[],
  random: () => number,
): StimulusSubQuestion[] {
  return subQuestions.map((sub) => ({
    key: sub.key,
    text: sub.text,
    kind: sub.kind,
    // MC 選項洗牌，正確選項位置唔洩漏；判分用文字比對唔受次序影響。
    ...(sub.options ? { options: shuffle(sub.options, random) } : {}),
    ...(sub.marks !== undefined ? { marks: sub.marks } : {}),
  }))
}

/** 學生版材料題：材料原樣（結構化重建），子題剔除 correct／accept／answer_text。 */
export function toPublicStimulus(
  spec: StimulusSpec,
  random: () => number = Math.random,
): StimulusSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    stimulus: toPublicMaterial(spec.stimulus),
    subQuestions: toPublicSubQuestions(spec.subQuestions, random),
  }
}

/** 學生版程式碼：剔除填空同預期輸出嘅 accept／answer_text，只留 marks。 */
export function toPublicCode(spec: CodeSpec): CodeSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    language: spec.language,
    starterCode: spec.starterCode,
    blanks: spec.blanks.map((blank) => ({
      key: blank.key,
      ...(blank.line !== undefined ? { line: blank.line } : {}),
      ...(blank.prompt ? { prompt: blank.prompt } : {}),
      ...(blank.marks !== undefined ? { marks: blank.marks } : {}),
    })),
    ...(spec.expectedOutput
      ? {
          expectedOutput: {
            ...(spec.expectedOutput.marks !== undefined
              ? { marks: spec.expectedOutput.marks }
              : {}),
          },
        }
      : {}),
  }
}

/** 學生版五線譜：樂譜本身係題目材料原樣，子題剔除答案鍵。 */
export function toPublicStaffNotation(
  spec: StaffNotationSpec,
  random: () => number = Math.random,
): StaffNotationSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    clef: spec.clef,
    ...(spec.keySignature ? { keySignature: spec.keySignature } : {}),
    ...(spec.timeSignature ? { timeSignature: spec.timeSignature } : {}),
    notes: spec.notes.map((note) => ({ pitch: note.pitch, duration: note.duration })),
    subQuestions: toPublicSubQuestions(spec.subQuestions, random),
  }
}

// ── grade*（server 判分）──────────────────────────────────────────────────

/**
 * 繪圖判分：唔判圖。回傳每項要點 status 'self'，全部 marks 待學生
 * 對照清單逐項自評；awardedMarks 恆為 0。
 */
export function gradeDrawing(spec: DrawingSpec): WrittenFormatGrade {
  const items: WrittenFormatItemGrade[] = (spec.checklist ?? []).map((item) => ({
    key: item.key,
    status: 'self' as CellGradeStatus,
    marksAwarded: 0,
    marks: item.marks ?? 1,
  }))
  const totalMarks = items.reduce((sum, item) => sum + item.marks, 0)
  return {
    format: 'drawing',
    mode: 'self',
    items,
    totalMarks,
    awardedMarks: 0,
    selfMarkMarks: totalMarks,
  }
}

function gradeSubQuestions(
  format: 'stimulus' | 'staff_notation',
  subQuestions: StimulusSubQuestion[],
  inputs: WrittenFormatInputs,
): WrittenFormatGrade {
  const items: WrittenFormatItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  let selfMarkMarks = 0
  for (const sub of subQuestions) {
    const marks = sub.marks ?? 1
    const raw = inputs[sub.key] ?? ''
    let status: CellGradeStatus
    if (sub.kind === 'mc') {
      status =
        raw.trim() === '' ? 'blank' : raw.trim() === sub.correct ? 'correct' : 'wrong'
    } else {
      status = gradeOpenText(raw, acceptList(sub.accept, sub.answer_text), normalizeTextInput)
    }
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key: sub.key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
    if (status === 'self') selfMarkMarks += marks
  }
  return {
    format,
    mode: selfMarkMarks === 0 ? 'auto' : 'mixed',
    items,
    totalMarks,
    awardedMarks,
    selfMarkMarks,
  }
}

export function gradeStimulus(
  spec: StimulusSpec,
  inputs: WrittenFormatInputs,
): WrittenFormatGrade {
  return gradeSubQuestions('stimulus', spec.subQuestions, inputs)
}

export function gradeStaffNotation(
  spec: StaffNotationSpec,
  inputs: WrittenFormatInputs,
): WrittenFormatGrade {
  return gradeSubQuestions('staff_notation', spec.subQuestions, inputs)
}

/** 程式碼判分：逐行填空＋預期輸出文字比對，唔執行程式碼。 */
export function gradeCode(spec: CodeSpec, inputs: WrittenFormatInputs): WrittenFormatGrade {
  const items: WrittenFormatItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  let selfMarkMarks = 0
  const push = (key: string, raw: string, accept: string[], marks: number) => {
    const status = gradeOpenText(raw, accept, normalizeCodeInput)
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
    if (status === 'self') selfMarkMarks += marks
  }
  for (const blank of spec.blanks) {
    push(
      blank.key,
      inputs[blank.key] ?? '',
      acceptList(blank.accept, blank.answer_text),
      blank.marks ?? 1,
    )
  }
  if (spec.expectedOutput) {
    push(
      '__output',
      inputs['__output'] ?? '',
      acceptList(spec.expectedOutput.accept, spec.expectedOutput.answer_text),
      spec.expectedOutput.marks ?? 1,
    )
  }
  return {
    format: 'code',
    mode: selfMarkMarks === 0 ? 'auto' : 'mixed',
    items,
    totalMarks,
    awardedMarks,
    selfMarkMarks,
  }
}
