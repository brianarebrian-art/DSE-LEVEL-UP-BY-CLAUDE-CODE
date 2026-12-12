// 表格題逐格判分引擎（WP-024F §4）—— 純函數，無 server-only、無 React。
//
// 設計原則：
// - 逐格獨立俾分：一格錯唔影響其他格，合計格另有 follow-through 規則。
// - 答案鍵（answer／answer_text／accept／formula）只喺 server 判分時出現；
//   俾學生嘅表格必須先經 toPublicTable() 剔除答案鍵。
// - 文字格唔中 accept 清單唔判錯：回 'self' 交學生自評（同全站書寫題
//   「永不由機器判錯」原則一致），分數列入 selfMarkMarks 待自評。
// - 本檔刻意寫成通用逐格判分（numeric／text 兩種格），日後 matching／
//   tfng／cloze 等逐格題型可共用 parseNumericInput／gradeNumericCell／
//   gradeTextCell，唔使重寫正規化同容差邏輯。

import type { TableCell, TableColumnKind, TableSpec } from '../../data/questions/types.ts'

/** 逐格判分結果狀態。'self' = 待學生自評（文字格唔中 accept 清單）。 */
export type CellGradeStatus = 'correct' | 'wrong' | 'blank' | 'self'

export interface CellGrade {
  status: CellGradeStatus
  /** 實際俾嘅分（'self'／'blank'／'wrong' 為 0）。 */
  marksAwarded: number
  /** 本格總分。 */
  marks: number
  /** 數字格：學生輸入解析後嘅數值（無法解析／空白為 null）。 */
  parsed?: number | null
  /**
   * follow-through 重算出嘅期望合計值。只喺 server 判分結果出現，
   * 唔可以喺學生作答前嘅 payload 出現。
   */
  expected?: number
  /** 本格是否已用 follow-through（以學生自己數字重算）判分。 */
  followThroughApplied?: boolean
}

export interface TableCellGrade extends CellGrade {
  rowKey: string
  colKey: string
}

export interface TableGrade {
  cells: TableCellGrade[]
  /** 所有判分格嘅總分（包括待自評格）。 */
  totalMarks: number
  /** 已確定俾嘅分（唔包括待自評）。 */
  awardedMarks: number
  /** 待學生自評嘅分數總和（status 'self' 嘅格）。 */
  selfMarkMarks: number
}

/** 各 kind 缺省容差（絕對值）。percent 單位係百分點：答案 12.5 即 12.5%。 */
export const DEFAULT_TOLERANCE: Record<string, number> = {
  money: 0,
  ratio: 0.01,
  percent: 0.1,
  number: 0,
  label: 0,
  text: 0,
}

// 浮點邊界保護：例如 |1.01 − 1.00| 喺浮點係 0.010000000000000009，
// 無呢個 epsilon 會誤判啱啱喺容差邊界嘅答案為錯。
const EPSILON = 1e-9

/**
 * 解析學生數字輸入。接受：
 * - 千分位逗號（半形／全形）：'1,234,567'
 * - 貨幣／百分號：'$1,234'、'12.5%'（百分號只剝走，唔除以 100——
 *   percent 格答案以百分點儲存，12.5 代表 12.5%）
 * - 全形數字／小數點／括號／負號／空格：'１２３'、'（１２３）'
 * - 負數兩種寫法：'-123' 同會計括號 '(123)'（包括 '($1,234)'）
 * - 前後／中間空格、正號 '+123'、'.5'、'5.'
 * 空白或唔係數字（字母、多個小數點、'--1'、'()' 等）回 null。
 */
export function parseNumericInput(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null

  // NFKC 將全形數字／括號／逗號／負號／＄／％／全形空格摺成半形。
  let s = raw.normalize('NFKC').replace(/\s+/g, '')
  if (s === '') return null

  let negative = false

  // 會計括號負數：(123)／($1,234)／$(1,234)
  const paren = s.match(/^\$?\((.*)\)$/) ?? s.match(/^\((.*)\)\$?$/)
  if (paren) {
    negative = true
    s = paren[1]
  }

  // 剝走貨幣符號同百分號（可出現喺頭或尾）。
  s = s.replace(/^\$/, '').replace(/\$$/, '').replace(/%$/, '')

  if (s.startsWith('-') || s.startsWith('+')) {
    // 括號內再有負號視為同一個負數，唔好負負得正誤判。
    if (s.startsWith('-')) negative = true
    s = s.slice(1)
    s = s.replace(/^\$/, '')
  }

  // 千分位逗號：只接受正確分組（1,234／12,345,678）或完全無逗號，
  // 避免 '1,2,3' 呢類亂寫被當成 123。
  if (s.includes(',')) {
    if (!/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) return null
    s = s.replace(/,/g, '')
  }

  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(s)) return null

  const value = Number(s)
  if (!Number.isFinite(value)) return null
  return negative ? -value : value
}

function resolveTolerance(
  kind: TableColumnKind,
  tolerance?: number | TableSpec['tolerance'],
): number {
  if (typeof tolerance === 'number') return tolerance
  const override = tolerance?.[kind as keyof NonNullable<TableSpec['tolerance']>]
  if (typeof override === 'number') return override
  return DEFAULT_TOLERANCE[kind] ?? 0
}

/**
 * 判一格數字：|學生值 − 答案| ≤ 容差（kind 缺省或 tolerance 覆寫）先算啱。
 * 空白回 'blank'；非空白但解析唔到回 'wrong'（parsed: null）。
 */
export function gradeNumericCell(
  input: string | number | null | undefined,
  answer: number,
  kind: TableColumnKind,
  tolerance?: number | TableSpec['tolerance'],
  marks = 1,
): CellGrade {
  if (input === null || input === undefined || (typeof input === 'string' && input.trim() === '')) {
    return { status: 'blank', marksAwarded: 0, marks, parsed: null }
  }
  const parsed = parseNumericInput(input)
  if (parsed === null) {
    return { status: 'wrong', marksAwarded: 0, marks, parsed: null }
  }
  const tol = resolveTolerance(kind, tolerance)
  const correct = Math.abs(parsed - answer) <= tol + EPSILON
  return {
    status: correct ? 'correct' : 'wrong',
    marksAwarded: correct ? marks : 0,
    marks,
    parsed,
  }
}

/**
 * 文字正規化（學生輸入同 accept 清單用同一套，先至公平）：
 * NFKC 全形半形摺疊、trim、細階、摺疊連續空格、去尾標點。
 */
export function normalizeTextInput(raw: string): string {
  return raw
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[。．.,，;；:：!！?？、]+$/u, '')
    .trim()
}

/**
 * 判一格文字：正規化後同 accept 逐一比，中任何一個俾全分。
 * 唔中回 'self'（待學生自評，唔判錯、marksAwarded 0）——同義寫法無窮無盡，
 * 機器清單唔中唔代表錯。空白回 'blank'。
 */
export function gradeTextCell(
  input: string | null | undefined,
  accept: string[],
  marks = 1,
): CellGrade {
  if (input === null || input === undefined || input.trim() === '') {
    return { status: 'blank', marksAwarded: 0, marks }
  }
  const normalized = normalizeTextInput(input)
  const matched = accept.some((candidate) => normalizeTextInput(candidate) === normalized)
  if (matched) {
    return { status: 'correct', marksAwarded: marks, marks }
  }
  return { status: 'self', marksAwarded: 0, marks }
}

/** 一格嘅「學生視角數值」：given 用 given 值，答案格用學生輸入值。 */
function cellStudentValue(
  cell: TableCell | undefined,
  rowKey: string,
  colKey: string,
  inputs: Record<string, string>,
): number | null {
  if (!cell) return null
  if (cell.given !== undefined) {
    return typeof cell.given === 'number' ? cell.given : parseNumericInput(cell.given)
  }
  if (cell.answer !== undefined) {
    return parseNumericInput(inputs[`${rowKey}:${colKey}`] ?? '')
  }
  return null
}

/**
 * 用學生自己嘅數字重算合計格期望值（follow-through）。
 * - 有 formula：逐項取來源格嘅學生視角數值（given 用 given、答案格用
 *   學生輸入）乘 sign 相加。
 * - 無 formula（fallback）：同欄上方、至上一個 total 格為止（唔包括該
 *   total 本身）嘅數字格全部相加。限制：跨段合計（例如淨利要減費用、
 *   要用上面嘅毛利 total）fallback 推唔到，嗰類格必須寫 formula。
 * 任一來源格空白／無法解析／唔存在，回 null——判分改用標準答案，
 * 唔會將空白當 0 嚟「跟隨」出一個假期望值。
 */
function recomputeExpected(
  table: TableSpec,
  rowIndex: number,
  colKey: string,
  cell: TableCell,
  inputs: Record<string, string>,
): number | null {
  if (cell.formula && cell.formula.terms.length > 0) {
    let sum = 0
    for (const term of cell.formula.terms) {
      const sourceRow = table.rows.find((r) => r.key === term.row)
      const value = cellStudentValue(sourceRow?.cells[term.col], term.row, term.col, inputs)
      if (value === null) return null
      sum += (term.sign ?? 1) * value
    }
    return sum
  }

  let sum = 0
  let terms = 0
  for (let i = rowIndex - 1; i >= 0; i--) {
    const above = table.rows[i].cells[colKey]
    if (!above) continue
    if (above.total) break
    if (above.given === undefined && above.answer === undefined) continue
    const value = cellStudentValue(above, table.rows[i].key, colKey, inputs)
    if (value === null) return null
    sum += value
    terms++
  }
  return terms > 0 ? sum : null
}

/**
 * 判成張表。inputs key 格式 `${rowKey}:${colKey}`，值係學生原始輸入字串。
 * 只判有 answer 或 answer_text／accept 嘅格；given 格唔判。
 * 一格同時有 answer 同 answer_text 時以數字答案為準（出題時唔應咁寫）。
 *
 * follow-through 語義：table.follow_through 開啟且合計格（total: true、
 * 數字答案）可以重算期望值時，該格改同重算值比（容差照舊），結果標
 * followThroughApplied: true 同 expected。換句話講上文填錯、但合計跟
 * 自己嘅數字計啱，合計格照俾分——錯只罰一次。重算唔到（上文空白等）
 * 或 follow_through 關閉時，合計格同標準答案比，followThroughApplied
 * 為 false（非合計格唔帶呢兩個欄位）。
 */
export function gradeTable(table: TableSpec, inputs: Record<string, string>): TableGrade {
  const cells: TableCellGrade[] = []
  let totalMarks = 0
  let awardedMarks = 0
  let selfMarkMarks = 0

  table.rows.forEach((row, rowIndex) => {
    for (const column of table.columns) {
      const cell = row.cells[column.key]
      if (!cell) continue
      const isNumeric = cell.answer !== undefined
      const isText = !isNumeric && (cell.answer_text !== undefined || (cell.accept?.length ?? 0) > 0)
      if (!isNumeric && !isText) continue

      const marks = cell.marks ?? 1
      const input = inputs[`${row.key}:${column.key}`] ?? ''
      let grade: CellGrade

      if (isText) {
        const accept = cell.accept && cell.accept.length > 0
          ? cell.accept
          : cell.answer_text !== undefined
            ? [cell.answer_text]
            : []
        grade = gradeTextCell(input, accept, marks)
      } else if (cell.total && table.follow_through) {
        const expected = recomputeExpected(table, rowIndex, column.key, cell, inputs)
        if (expected !== null) {
          grade = {
            ...gradeNumericCell(input, expected, column.kind, table.tolerance, marks),
            expected,
            followThroughApplied: true,
          }
        } else {
          grade = {
            ...gradeNumericCell(input, cell.answer as number, column.kind, table.tolerance, marks),
            followThroughApplied: false,
          }
        }
      } else {
        grade = gradeNumericCell(input, cell.answer as number, column.kind, table.tolerance, marks)
        if (cell.total) grade = { ...grade, followThroughApplied: false }
      }

      cells.push({ rowKey: row.key, colKey: column.key, ...grade })
      totalMarks += marks
      awardedMarks += grade.marksAwarded
      if (grade.status === 'self') selfMarkMarks += marks
    }
  })

  return { cells, totalMarks, awardedMarks, selfMarkMarks }
}

/**
 * 學生版表格：深拷貝並剔除所有答案鍵（answer／answer_text／accept／formula），
 * 保留 title／columns／given／marks／total／tolerance／follow_through。
 * 答案格另加 input 提示（'number'／'text'）俾前端揀輸入框；
 * given 格唔帶 input。回傳值同原表無共享參照，改學生版唔會污染題庫版。
 */
export function toPublicTable(table: TableSpec): TableSpec {
  return {
    title: table.title,
    columns: table.columns.map((column) => ({ ...column })),
    rows: table.rows.map((row) => ({
      key: row.key,
      cells: Object.fromEntries(
        Object.entries(row.cells).map(([colKey, cell]) => {
          const publicCell: TableCell = {}
          if (cell.given !== undefined) publicCell.given = cell.given
          if (cell.marks !== undefined) publicCell.marks = cell.marks
          if (cell.total !== undefined) publicCell.total = cell.total
          if (cell.answer !== undefined) {
            publicCell.input = cell.input ?? 'number'
          } else if (cell.answer_text !== undefined || (cell.accept?.length ?? 0) > 0) {
            publicCell.input = cell.input ?? 'text'
          }
          return [colKey, publicCell] as [string, TableCell]
        }),
      ),
    })),
    ...(table.tolerance ? { tolerance: { ...table.tolerance } } : {}),
    ...(table.follow_through !== undefined ? { follow_through: table.follow_through } : {}),
  }
}

/**
 * 金額顯示：千分位，負數用會計括號呈列，例如 1,234,567／(1,234)。
 * 整數唔顯示小數；非整數顯示兩位小數（四捨五入）。-0 顯示 0。
 */
export function formatMoneyDisplay(value: number): string {
  if (!Number.isFinite(value)) return String(value)
  const rounded = Number.isInteger(value) ? value : Math.round(value * 100) / 100
  const negative = rounded < 0
  const abs = Math.abs(rounded)
  const [intPart, fracPart] = abs.toFixed(Number.isInteger(abs) ? 0 : 2).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const body = fracPart ? `${grouped}.${fracPart}` : grouped
  return negative ? `(${body})` : body
}
