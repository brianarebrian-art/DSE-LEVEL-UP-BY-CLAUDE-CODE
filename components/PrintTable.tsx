// 表格題列印渲染（server-safe：無 hooks、無 'use client'，可喺 server component 直接用）。
//
// 兩種模式：
//   blank  —— 練習卷：given 印出，作答格留空加底線，學生手寫填入。
//   answer —— 答案卷：印完整數值／文字。
//
// 列印樣式跟 PaperWarriorClient 嘅 exam-paper：exam-sans、neutral 黑白、
// border-neutral-400/800、text-sm，數字欄靠右兼 tabular-nums 對齊。
// 總數（total）格按會計慣例：上方單線、數值下方雙底線。
//
// isRenderableTable 同 formatTableNumber 放喺呢個檔案（而唔係 TableQuestionInput），
// 因為呢度係 server-safe：TableQuestionInput（client）import 過嚟再 re-export，
// 兩邊共用同一份守衛邏輯，唔會出現 client function 喺 server 呼叫唔到嘅問題。

import type { ReactNode } from 'react'
import type { TableSpec } from '@/data/questions/types'

export interface PrintTableProps {
  table: TableSpec
  mode: 'blank' | 'answer'
  en?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/**
 * 結構守衛：判斷未知資料係咪一張可以安全渲染嘅表格。
 *
 * 嚴格檢查會影響渲染／判分對應嘅部分（欄、列 key 唔可重複、已知欄位型別要啱），
 * 對唔識嘅額外欄位寬容（直接忽略），避免一個無關欄位就令成張表 fallback。
 * 唔通過時主組件應 fallback 純文字自評，唔好爛版。
 */
export function isRenderableTable(table: unknown): table is TableSpec {
  if (!isRecord(table)) return false
  if (table.title !== undefined && typeof table.title !== 'string') return false

  const { columns, rows } = table
  if (!Array.isArray(columns) || columns.length === 0) return false
  if (!Array.isArray(rows) || rows.length === 0) return false

  const columnKeys = new Set<string>()
  for (const column of columns) {
    if (!isRecord(column)) return false
    if (typeof column.key !== 'string' || column.key === '') return false
    if (typeof column.label !== 'string') return false
    if (column.kind !== undefined && typeof column.kind !== 'string') return false
    if (columnKeys.has(column.key)) return false
    columnKeys.add(column.key)
  }

  const rowKeys = new Set<string>()
  let matchedCells = 0
  for (const row of rows) {
    if (!isRecord(row)) return false
    if (typeof row.key !== 'string' || row.key === '') return false
    if (rowKeys.has(row.key)) return false
    rowKeys.add(row.key)
    if (!isRecord(row.cells)) return false

    for (const [cellKey, cell] of Object.entries(row.cells)) {
      if (!isRecord(cell)) return false
      if (
        cell.given !== undefined &&
        cell.given !== null &&
        typeof cell.given !== 'string' &&
        !isFiniteNumber(cell.given)
      ) {
        return false
      }
      if (cell.answer !== undefined && !isFiniteNumber(cell.answer)) return false
      if (cell.answer_text !== undefined && typeof cell.answer_text !== 'string') return false
      if (
        cell.accept !== undefined &&
        (!Array.isArray(cell.accept) || cell.accept.some((item) => typeof item !== 'string'))
      ) {
        return false
      }
      if (cell.marks !== undefined && (!isFiniteNumber(cell.marks) || cell.marks < 0)) return false
      if (cell.total !== undefined && typeof cell.total !== 'boolean') return false
      if (cell.input !== undefined && cell.input !== 'number' && cell.input !== 'text') return false
      // formula 只供 server 判分（follow-through），前端唔渲染，亦唔驗證其內容。
      if (columnKeys.has(cellKey)) matchedCells += 1
    }
  }

  // 一格都對唔上任何欄，渲染出嚟只會係空表，當唔可渲染處理。
  return matchedCells > 0
}

/**
 * 數字顯示格式：千分位；負數用括號（會計慣例），唔用負號。
 * 小數位跟原值（最多 4 位），唔會無故加減尾隨零。
 */
export function formatTableNumber(value: number): string {
  if (!Number.isFinite(value)) return String(value)
  const text = String(Math.abs(value))
  const decimals = text.includes('.') && !text.includes('e')
    ? Math.min(text.split('.')[1].length, 4)
    : 0
  const formatted = new Intl.NumberFormat('en-HK', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value))
  return value < 0 ? `(${formatted})` : formatted
}

/** given／answer 顯示文字：數字格式化，文字原樣，空值回空字串。 */
export function formatTableValue(value: unknown): string {
  if (typeof value === 'number') return formatTableNumber(value)
  if (typeof value === 'string') {
    // 純數字字串（例如 "1200"、"-350"）同樣千分位／括號負數；其餘文字原樣顯示。
    return /^-?\d+(\.\d+)?$/.test(value.trim())
      ? formatTableNumber(Number(value))
      : value
  }
  return ''
}

/** 數字欄（靠右對齊）：kind 為 money／number；無 kind 時除第一欄外當數字欄。 */
export function isNumericColumn(kind: string | undefined, index: number): boolean {
  if (kind === 'money' || kind === 'number') return true
  if (kind === 'label' || kind === 'text') return false
  return index > 0
}

export default function PrintTable({ table, mode, en = false }: PrintTableProps) {
  // 結構唔啱就唔渲染，主組件 fallback 純文字，唔好印一張爛表出嚟。
  if (!isRenderableTable(table)) return null

  return (
    <div className="print-table-wrap exam-sans text-sm text-neutral-900">
      <table
        className="w-full border-collapse"
        aria-label={table.title || (en ? 'Table' : '表格')}
      >
        {table.title ? (
          <caption className="caption-top pb-2 text-left font-bold">{table.title}</caption>
        ) : null}
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                className={`border-b border-neutral-800 px-2 py-1 font-medium ${
                  isNumericColumn(column.kind, index) ? 'text-right' : 'text-left'
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.key} className="border-b border-neutral-400/25 last:border-b-0">
              {table.columns.map((column, index) => {
                const cell = row.cells[column.key]
                const numeric = isNumericColumn(column.kind, index)
                const align = numeric ? 'text-right tabular-nums' : 'text-left'
                if (!cell) {
                  return <td key={column.key} className={`px-2 py-1 align-top ${align}`} />
                }

                const isGiven = cell.given !== undefined && cell.given !== null && cell.given !== ''
                const isAnswerCell =
                  !isGiven &&
                  (cell.input !== undefined ||
                    cell.marks !== undefined ||
                    cell.answer !== undefined ||
                    cell.answer_text !== undefined)
                const marksLabel =
                  isAnswerCell && cell.marks !== undefined && cell.marks > 0
                    ? `(${cell.marks})`
                    : null
                // 總數格：上方單線＋下方雙底線（border-b-4 加 double 線型）。
                const totalCls = cell.total
                  ? 'border-t border-neutral-800 border-b-4 [border-bottom-style:double]'
                  : ''

                let content: ReactNode = null
                if (isGiven) {
                  content = (
                    <span className={`inline-block min-w-16 px-1 ${cell.total ? 'font-medium' : ''} ${totalCls}`}>
                      {formatTableValue(cell.given)}
                    </span>
                  )
                } else if (isAnswerCell && mode === 'answer') {
                  const answerText =
                    cell.answer !== undefined
                      ? formatTableNumber(cell.answer)
                      : (cell.answer_text ?? '')
                  content = answerText ? (
                    <span className={`inline-block min-w-16 px-1 ${cell.total ? 'font-medium' : ''} ${totalCls}`}>
                      {answerText}
                    </span>
                  ) : (
                    // 答案卷但呢格無答案資料（例如誤傳學生 payload）：留空底線，唔好印 undefined。
                    <span
                      aria-hidden
                      className={`inline-block px-1 ${numeric ? 'min-w-24' : 'min-w-32'} ${
                        cell.total ? totalCls : 'border-b border-neutral-400'
                      }`}
                    >
                      {'\u00A0'}
                    </span>
                  )
                } else if (isAnswerCell) {
                  // blank 模式：留空位加底線俾學生手寫；總數格用雙底線。
                  content = (
                    <span
                      aria-hidden
                      className={`inline-block px-1 ${numeric ? 'min-w-24' : 'min-w-32'} ${
                        cell.total ? totalCls : 'border-b border-neutral-400'
                      }`}
                    >
                      {'\u00A0'}
                    </span>
                  )
                }

                return (
                  <td
                    key={column.key}
                    className={`px-2 py-1 align-top ${numeric ? 'whitespace-nowrap' : ''} ${align}`}
                  >
                    {content}
                    {marksLabel ? (
                      <span className="ml-1.5 text-xs text-neutral-600">{marksLabel}</span>
                    ) : null}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
