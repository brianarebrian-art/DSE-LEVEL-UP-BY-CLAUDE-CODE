// 配對／填空／真假互動題型判分引擎（2026-12-12 Ho 拍板）—— 純函數，
// 無 server-only、無 React。沿表格題模式：data.format 子格式
// （'matching'／'cloze'／'true_false'），唔加新 type。
//
// ⚠️ 答案鍵紅線：
// - matching item.correct（正確選項 key）
// - cloze blank.accept／answer_text
// - true_false statement.correct／correction.accept／correction.answer_text
// - labelling spot.correct，同埋 spot.key／option.key 原 key 本身
//   （spot.key 經常等於正確 option.key，保留原 key 即洩漏）
// 全部只可以留喺 server／題庫。俾學生嘅版本必須先經 toPublicMatching／
// toPublicCloze／toPublicTrueFalse／toPublicLabelling 以 allowlist 重建
// （唔係 delete 欄位），
// 新加嘅秘密欄位唔會意外漏出街。判分喺 server（/api/practice/check），
// 提交後先回逐項結果同完整規格。
//
// 判分口徑（申報）：
// - matching：逐項獨立，揀啱俾該項 marks，揀錯／空白 0 分。右欄選項可
//   多於左欄（干擾項）；同一選項可被多項揀（唔強制一對一，出題時決定）。
// - cloze：逐格獨立。輸入經 normalizeTextInput 正規化（NFKC 全形半形
//   摺疊、trim、轉細階、連續空格摺成一個、去尾標點）後同 accept 逐一比，
//   中任何一個俾全分；空白 'blank'；非空白唔中 'wrong'（填空係封閉式
//   答案，同 MC 一樣客觀判分；出題必須將同義寫法／大小寫變體以外嘅
//   可接受寫法全部列入 accept）。注意：空格只摺疊唔刪除——「光 合作用」
//   同「光合作用」唔當相同，要接受就要列入 accept。
// - true_false：逐句判真／假，判啱俾該句 marks。requireCorrection 開啟
//   時，假句另有改正分（correctionMarks，缺省 1）：學生判「假」且改正
//   文字正規化後中 correction.accept 先俾改正分；改正非空白但唔中
//   accept 回 'self' 待自評（改正寫法開放，同表格文字格一致，唔判錯）；
//   判錯真假（例如假句判真）改正唔俾分。真句無改正分。

import type {
  ClozeSpec,
  LabellingSpec,
  MatchingSpec,
  NoteTakingSpec,
  OrderingSpec,
  TrueFalseSpec,
} from '../../data/questions/types.ts'
import { normalizeTextInput, type CellGradeStatus } from './cellGrading.ts'

export interface InteractiveItemGrade {
  key: string
  status: CellGradeStatus
  marksAwarded: number
  marks: number
  /** true_false 改正部分（只有假句＋requireCorrection 先有）。 */
  correctionStatus?: CellGradeStatus
  correctionMarksAwarded?: number
  correctionMarks?: number
}

export interface InteractiveGrade {
  format: 'matching' | 'cloze' | 'true_false' | 'ordering' | 'labelling' | 'note_taking'
  items: InteractiveItemGrade[]
  /** 所有判分項總分（包括待自評嘅改正分）。 */
  totalMarks: number
  /** 已確定俾嘅分（唔包括待自評）。 */
  awardedMarks: number
  /** 待學生自評嘅分數總和（改正唔中 accept 嘅部分）。 */
  selfMarkMarks: number
}

/** 學生作答傳輸格式：key → 字串。matching 係選項 key；cloze 係輸入文字；
 *  true_false 係 'true'／'false'，改正用 `${key}:correction`。 */
export type InteractiveInputs = Record<string, string>

function shuffle<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * 學生版配對：allowlist 重建，剔除 item.correct。右欄選項次序洗牌
 * （判分用 key，唔受次序影響），避免出題次序同答案對應洩漏。
 */
export function toPublicMatching(
  spec: MatchingSpec,
  random: () => number = Math.random,
): MatchingSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    ...(spec.leftLabel ? { leftLabel: spec.leftLabel } : {}),
    ...(spec.rightLabel ? { rightLabel: spec.rightLabel } : {}),
    items: spec.items.map((item) => ({
      key: item.key,
      text: item.text,
      ...(item.marks !== undefined ? { marks: item.marks } : {}),
    })),
    options: shuffle(spec.options, random).map((option) => ({
      key: option.key,
      text: option.text,
    })),
  }
}

/** 學生版填空：allowlist 重建，剔除 blank.accept／answer_text。hint 係
 *  出題時寫俾學生睇嘅提示，保留（出題唔可以喺 hint 寫答案）。 */
export function toPublicCloze(spec: ClozeSpec): ClozeSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    text: spec.text,
    blanks: spec.blanks.map((blank) => ({
      key: blank.key,
      ...(blank.marks !== undefined ? { marks: blank.marks } : {}),
      ...(blank.hint ? { hint: blank.hint } : {}),
    })),
  }
}

/**
 * 學生版真假：allowlist 重建，剔除 statement.correct 同成個 correction。
 * 只保留規格層 requireCorrection／correctionMarks——唔可以逐句標示邊句
 * 要改正，否則等同話俾學生知邊句係假。
 */
export function toPublicTrueFalse(spec: TrueFalseSpec): TrueFalseSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    ...(spec.requireCorrection !== undefined
      ? { requireCorrection: spec.requireCorrection }
      : {}),
    ...(spec.correctionMarks !== undefined
      ? { correctionMarks: spec.correctionMarks }
      : {}),
    statements: spec.statements.map((statement) => ({
      key: statement.key,
      text: statement.text,
      ...(statement.marks !== undefined ? { marks: statement.marks } : {}),
    })),
  }
}

export function gradeMatching(
  spec: MatchingSpec,
  inputs: InteractiveInputs,
): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  for (const item of spec.items) {
    const marks = item.marks ?? 1
    const chosen = (inputs[item.key] ?? '').trim()
    const status: CellGradeStatus =
      chosen === '' ? 'blank' : chosen === item.correct ? 'correct' : 'wrong'
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key: item.key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
  }
  return { format: 'matching', items, totalMarks, awardedMarks, selfMarkMarks: 0 }
}

export function gradeCloze(spec: ClozeSpec, inputs: InteractiveInputs): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  for (const blank of spec.blanks) {
    const marks = blank.marks ?? 1
    const raw = inputs[blank.key] ?? ''
    let status: CellGradeStatus
    if (raw.trim() === '') {
      status = 'blank'
    } else {
      const accept =
        blank.accept && blank.accept.length > 0
          ? blank.accept
          : blank.answer_text !== undefined
            ? [blank.answer_text]
            : []
      const normalized = normalizeTextInput(raw)
      status = accept.some((candidate) => normalizeTextInput(candidate) === normalized)
        ? 'correct'
        : 'wrong'
    }
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key: blank.key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
  }
  return { format: 'cloze', items, totalMarks, awardedMarks, selfMarkMarks: 0 }
}

export function gradeTrueFalse(
  spec: TrueFalseSpec,
  inputs: InteractiveInputs,
): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  let selfMarkMarks = 0
  for (const statement of spec.statements) {
    const marks = statement.marks ?? 1
    const raw = (inputs[statement.key] ?? '').trim().toLowerCase()
    const judged: boolean | null = raw === 'true' ? true : raw === 'false' ? false : null
    const status: CellGradeStatus =
      judged === null ? 'blank' : judged === statement.correct ? 'correct' : 'wrong'
    const marksAwarded = status === 'correct' ? marks : 0
    const grade: InteractiveItemGrade = { key: statement.key, status, marksAwarded, marks }
    totalMarks += marks
    awardedMarks += marksAwarded

    // 改正分：只有假句、規格要求改正、且有 correction 答案鍵先計入總分。
    if (spec.requireCorrection && statement.correct === false && statement.correction) {
      const correctionMarks = spec.correctionMarks ?? 1
      const correctionRaw = inputs[`${statement.key}:correction`] ?? ''
      let correctionStatus: CellGradeStatus
      if (judged !== false) {
        // 未識別出係假句，改正唔俾分（寫咗都唔計）。
        correctionStatus = judged === null ? 'blank' : 'wrong'
      } else if (correctionRaw.trim() === '') {
        correctionStatus = 'blank'
      } else {
        const accept =
          statement.correction.accept && statement.correction.accept.length > 0
            ? statement.correction.accept
            : statement.correction.answer_text !== undefined
              ? [statement.correction.answer_text]
              : []
        const normalized = normalizeTextInput(correctionRaw)
        correctionStatus = accept.some(
          (candidate) => normalizeTextInput(candidate) === normalized,
        )
          ? 'correct'
          : 'self'
      }
      const correctionMarksAwarded = correctionStatus === 'correct' ? correctionMarks : 0
      grade.correctionStatus = correctionStatus
      grade.correctionMarksAwarded = correctionMarksAwarded
      grade.correctionMarks = correctionMarks
      totalMarks += correctionMarks
      awardedMarks += correctionMarksAwarded
      if (correctionStatus === 'self') selfMarkMarks += correctionMarks
    }
    items.push(grade)
  }
  return { format: 'true_false', items, totalMarks, awardedMarks, selfMarkMarks }
}

// ── 排序／標籤／筆記（2026-12-16 補齊）──────────────────────────────────
// 判分口徑（申報）：
// - ordering：逐項獨立，學生為每項揀位置（1 起計），位置啱俾該項 marks。
//   容許重複位置（唔強制排列組合），重複揀中嘅位置只有真身嗰項得分。
// - labelling：逐位獨立，揀啱標籤選項 key 俾該位 marks，同 matching 一致。
// - note_taking：逐欄獨立，輸入正規化後中 accept 俾全分；非空白唔中
//   回 'self' 待自評（筆記寫法開放，唔判錯，同真假改正一致）；空白 'blank'。

/** 學生版排序：allowlist 重建，剔除 correctPosition，items 洗牌防次序洩漏。 */
export function toPublicOrdering(
  spec: OrderingSpec,
  random: () => number = Math.random,
): OrderingSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    ...(spec.instruction ? { instruction: spec.instruction } : {}),
    items: shuffle(spec.items, random).map((item) => ({
      key: item.key,
      text: item.text,
      ...(item.marks !== undefined ? { marks: item.marks } : {}),
    })),
  }
}

/**
 * Labelling 公開 key 重編碼（2026-12-22 答案洩漏修復）。
 *
 * 題庫入面 spot.key 經常等於正確 option.key（例如 spot 'condenser'
 * correct 'condenser'），舊投影保留兩邊原 key，學生 payload 對 key
 * 就知答案。公開版改用分開命名空間：spot 係 s1/s2…（跟 spots 次序），
 * option 係 o1/o2…（跟確定性洗牌後嘅顯示次序，唔跟題庫原次序，
 * 避免 s1→o1 式次序對應洩漏）。洗牌種子只用 spot／option 原 key
 * 計 hash（唔用 correct），中英版 key 相同所以次序一致；server
 * gradeLabelling 用同一映射還原原 key 判分，唔使存狀態。
 * random 參數保留俾舊 caller，公開次序改為確定性，唔再用佢。
 */
function labellingOptionOrder(spec: LabellingSpec): number[] {
  const seedText = [
    ...spec.spots.map((spot) => spot.key),
    '|',
    ...spec.options.map((option) => option.key),
  ].join('\n')
  let hash = 0x811c9dc5
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  // mulberry32：細小確定性 PRNG，同一 spec 永遠同一洗牌。
  let state = hash >>> 0
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const order = shuffle(
    spec.options.map((_, i) => i),
    random,
  )
  // 洗牌啱啱等於原次序就輪轉一位，唔俾 o 次序等於題庫次序。
  if (order.length > 1 && order.every((value, i) => value === i)) {
    order.push(order.shift()!)
  }
  return order
}

/** 公開 option key（o1…）→ 原 option key，server 判分還原用。 */
function labellingPublicOptionKeys(spec: LabellingSpec): Map<string, string> {
  const map = new Map<string, string>()
  labellingOptionOrder(spec).forEach((optionIndex, displayIndex) => {
    map.set(`o${displayIndex + 1}`, spec.options[optionIndex].key)
  })
  return map
}

/** 學生版標籤：allowlist 重建，剔除 spot.correct，spot／option key
 *  重編碼做 s1…／o1… 分開命名空間（見上），原 key 唔入 payload。 */
export function toPublicLabelling(
  spec: LabellingSpec,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  random: () => number = Math.random,
): LabellingSpec {
  const order = labellingOptionOrder(spec)
  return {
    ...(spec.title ? { title: spec.title } : {}),
    alt: spec.alt,
    shapes: spec.shapes.map((shape) => ({ ...shape })),
    spots: spec.spots.map((spot, i) => ({
      key: `s${i + 1}`,
      hint: spot.hint,
      x: spot.x,
      y: spot.y,
      ...(spot.marks !== undefined ? { marks: spot.marks } : {}),
    })),
    options: order.map((optionIndex, displayIndex) => ({
      key: `o${displayIndex + 1}`,
      text: spec.options[optionIndex].text,
    })),
  }
}

/** 學生版筆記：allowlist 重建，剔除 field.accept／answer_text。 */
export function toPublicNoteTaking(spec: NoteTakingSpec): NoteTakingSpec {
  return {
    ...(spec.title ? { title: spec.title } : {}),
    sourceText: spec.sourceText,
    fields: spec.fields.map((field) => ({
      key: field.key,
      label: field.label,
      ...(field.marks !== undefined ? { marks: field.marks } : {}),
      ...(field.hint ? { hint: field.hint } : {}),
    })),
  }
}

export function gradeOrdering(
  spec: OrderingSpec,
  inputs: InteractiveInputs,
): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  for (const item of spec.items) {
    const marks = item.marks ?? 1
    const raw = (inputs[item.key] ?? '').trim()
    const chosen = raw === '' ? null : Number.parseInt(raw, 10)
    const status: CellGradeStatus =
      chosen === null || Number.isNaN(chosen)
        ? 'blank'
        : chosen === item.correctPosition
          ? 'correct'
          : 'wrong'
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key: item.key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
  }
  return { format: 'ordering', items, totalMarks, awardedMarks, selfMarkMarks: 0 }
}

export function gradeLabelling(
  spec: LabellingSpec,
  inputs: InteractiveInputs,
): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  // 新格式：inputs 用公開 key（s1 → o2），還原原 option key 先判分。
  // 舊格式兼容：部署前已拎到題目嘅學生用原 spot key → 原 option key
  // 提交，照判；混合格式逐邊還原。結果 item key 用公開 s key，
  // 同學生畫面嘅 spot key 對齊顯示逐項狀態。
  const publicToOriginalOption = labellingPublicOptionKeys(spec)
  spec.spots.forEach((spot, i) => {
    const publicSpotKey = `s${i + 1}`
    const marks = spot.marks ?? 1
    const raw = (inputs[publicSpotKey] ?? inputs[spot.key] ?? '').trim()
    const chosen = publicToOriginalOption.get(raw) ?? raw
    const status: CellGradeStatus =
      chosen === '' ? 'blank' : chosen === spot.correct ? 'correct' : 'wrong'
    const marksAwarded = status === 'correct' ? marks : 0
    items.push({ key: publicSpotKey, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
  })
  return { format: 'labelling', items, totalMarks, awardedMarks, selfMarkMarks: 0 }
}

export function gradeNoteTaking(
  spec: NoteTakingSpec,
  inputs: InteractiveInputs,
): InteractiveGrade {
  const items: InteractiveItemGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  let selfMarkMarks = 0
  for (const field of spec.fields) {
    const marks = field.marks ?? 1
    const raw = inputs[field.key] ?? ''
    let status: CellGradeStatus
    if (raw.trim() === '') {
      status = 'blank'
    } else {
      const accept =
        field.accept && field.accept.length > 0
          ? field.accept
          : field.answer_text !== undefined
            ? [field.answer_text]
            : []
      const normalized = normalizeTextInput(raw)
      // 筆記容許寫多過要點：輸入包含任一 accept 要點即中（要點式判分），
      // 唔要求逐字等於參考筆記；完全唔中先交自評。
      status = accept.some((candidate) => {
        const c = normalizeTextInput(candidate)
        return c !== '' && (normalized === c || normalized.includes(c))
      })
        ? 'correct'
        : 'self'
    }
    const marksAwarded = status === 'correct' ? marks : 0
    if (status === 'self') selfMarkMarks += marks
    items.push({ key: field.key, status, marksAwarded, marks })
    totalMarks += marks
    awardedMarks += marksAwarded
  }
  return { format: 'note_taking', items, totalMarks, awardedMarks, selfMarkMarks }
}
