'use client'

// 表格題學生輸入組件（data.format === 'table'）。
//
// 學生 payload 入面嘅 table 已由 server 剔除 answer／answer_text／accept／formula，
// 作答格只帶 input（'number' | 'text'）提示、marks 同 total。本組件永不渲染
// cell.answer 等答案欄位，就算主組件誤傳完整表格都唔會洩漏答案；
// 提交後嘅逐格結果經 results prop 傳入先顯示。
//
// values／results 嘅 key 格式：`${row.key}:${column.key}`（見 tableCellKey），
// 主組件收集答案同 server 判分必須用同一格式。
//
// 視覺跟 LongQuestionCard：語意 token、輸入格 bg-surface-sunken＋border-line-strong、
// focus:border-accent；狀態色只用 accent（正確）／gold（未對到／自評），
// 唔用大紅交叉、唔用 emoji、無漸變／glow／膠囊徽章。

import { Check, Minus } from 'lucide-react'
import type { TableSpec } from '@/data/questions/types'
import {
  formatTableValue,
  isNumericColumn,
  isRenderableTable,
} from './PrintTable'

// 守衛定義喺 server-safe 嘅 PrintTable，呢度 re-export 方便主組件由本檔案 import。
export { isRenderableTable }

export interface TableCellResult {
  status: 'correct' | 'wrong' | 'blank' | 'self'
  marksAwarded: number
  marks: number
  expected?: number | string
}

export interface TableQuestionInputProps {
  table: TableSpec
  en?: boolean
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  disabled?: boolean
  results?: Record<string, TableCellResult>
}

/** values／results 共用嘅格 key：`${rowKey}:${columnKey}`。 */
export function tableCellKey(rowKey: string, columnKey: string): string {
  return `${rowKey}:${columnKey}`
}

/**
 * 失焦格式化：學生輸入嘅數字字串轉會計顯示（千分位、負數括號）。
 * 接受已帶千分位、括號負數、負號同 $ 前綴嘅輸入；解析唔到就原樣保留，
 * 交俾 server 判分，唔喺前端擅自改學生嘅答案。
 * 小數位跟學生輸入（最多 4 位，超過就唔格式化，避免四捨五入改值）。
 */
function formatOnBlur(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return raw
  let text = trimmed.replace(/^(HK\$|\$)\s*/i, '').replace(/[,\s]/g, '')
  let negative = false
  if (/^\(.*\)$/.test(text)) {
    negative = true
    text = text.slice(1, -1)
  }
  if (text.startsWith('-')) {
    negative = true
    text = text.slice(1)
  }
  if (!/^\d+(\.\d+)?$/.test(text)) return raw
  const decimals = text.includes('.') ? text.split('.')[1].length : 0
  if (decimals > 4) return raw
  const value = Number(text)
  if (!Number.isFinite(value)) return raw
  const formatted = new Intl.NumberFormat('en-HK', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
  return negative && value !== 0 ? `(${formatted})` : formatted
}

export default function TableQuestionInput({
  table,
  en = false,
  values,
  onChange,
  disabled = false,
  results,
}: TableQuestionInputProps) {
  // 結構唔啱就唔渲染，主組件會 fallback 純文字自評，唔好爛版。
  if (!isRenderableTable(table)) return null

  const resultText = (result: TableCellResult): string => {
    const label =
      result.status === 'correct'
        ? en
          ? 'Correct'
          : '正確'
        : result.status === 'wrong'
          ? en
            ? 'Not yet'
            : '未對到'
          : result.status === 'blank'
            ? en
              ? 'Blank'
              : '未作答'
            : en
              ? 'Check it yourself'
              : '自己對一對'
    const expected =
      result.expected !== undefined && result.expected !== ''
        ? en
          ? ` · Expected: ${formatTableValue(result.expected)}`
          : ` · 參考：${formatTableValue(result.expected)}`
        : ''
    const score =
      result.marks > 0
        ? en
          ? ` · ${result.marksAwarded}/${result.marks} marks`
          : ` · ${result.marksAwarded}/${result.marks} 分`
        : ''
    return `${label}${expected}${score}`
  }

  return (
    // 手機窄屏橫向捲動，表格本身保持最小闊度，唔擠壓輸入格。
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-[32rem] border-collapse text-sm"
        aria-label={table.title || (en ? 'Table' : '表格')}
      >
        {table.title ? (
          <caption className="caption-top pb-2 text-left font-semibold text-ink">
            {table.title}
          </caption>
        ) : null}
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                className={`border-b border-line-strong px-2 py-1.5 font-medium text-ink-muted ${
                  isNumericColumn(column.kind, index) ? 'text-right' : 'text-left'
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => {
            // 列名取該列第一個 given 文字格（通常係項目欄），俾 aria-label 用；
            // 揾唔到就用 row.key，保證每個輸入格都有可讀名稱。
            const rowLabel =
              table.columns
                .map((column) => row.cells[column.key]?.given)
                .find((given): given is string => typeof given === 'string' && given !== '') ??
              row.key

            return (
              <tr key={row.key} className="border-b border-line last:border-b-0">
                {table.columns.map((column, index) => {
                  const cell = row.cells[column.key]
                  const numeric = isNumericColumn(column.kind, index)
                  const align = numeric ? 'text-right tabular-nums' : 'text-left'
                  if (!cell) {
                    return <td key={column.key} className={`px-2 py-1.5 align-top ${align}`} />
                  }

                  const isGiven =
                    cell.given !== undefined && cell.given !== null && cell.given !== ''
                  const isAnswerCell =
                    !isGiven &&
                    (cell.input !== undefined ||
                      cell.marks !== undefined ||
                      cell.answer !== undefined ||
                      cell.answer_text !== undefined)

                  if (isGiven) {
                    return (
                      <td key={column.key} className={`px-2 py-1.5 align-middle text-ink ${align}`}>
                        <span
                          className={`inline-block min-w-16 px-1 ${
                            cell.total
                              ? // 總數格：上方單線＋下方雙底線（會計慣例）。
                                'border-t border-line-strong border-b-4 [border-bottom-style:double] font-semibold'
                              : ''
                          }`}
                        >
                          {formatTableValue(cell.given)}
                        </span>
                      </td>
                    )
                  }

                  if (!isAnswerCell) {
                    return <td key={column.key} className={`px-2 py-1.5 align-top ${align}`} />
                  }

                  const key = tableCellKey(row.key, column.key)
                  const inputKind =
                    cell.input ?? (column.kind === 'text' || cell.answer_text !== undefined ? 'text' : 'number')
                  const result = results?.[key]
                  const marksLabel =
                    cell.marks !== undefined && cell.marks > 0
                      ? en
                        ? `(${cell.marks} ${cell.marks === 1 ? 'mark' : 'marks'})`
                        : `（${cell.marks} 分）`
                      : null
                  const statusBorder = result
                    ? result.status === 'correct'
                      ? 'border-accent/60'
                      : result.status === 'blank'
                        ? 'border-line-strong'
                        : 'border-gold/60'
                    : 'border-line-strong'

                  return (
                    <td key={column.key} className="px-2 py-1.5 align-top">
                      <div className={`flex items-center gap-1.5 ${numeric ? 'justify-end' : ''}`}>
                        <input
                          type="text"
                          inputMode={inputKind === 'number' ? 'decimal' : undefined}
                          autoComplete="off"
                          value={values[key] ?? ''}
                          disabled={disabled}
                          aria-label={`${rowLabel} · ${column.label}`}
                          onChange={(event) => onChange(key, event.target.value)}
                          onFocus={(event) => {
                            // 聚焦時去除千分位方便修改；括號負數保留，失焦再格式化。
                            if (inputKind === 'number' && event.target.value.includes(',')) {
                              onChange(key, event.target.value.replace(/,/g, ''))
                            }
                          }}
                          onBlur={(event) => {
                            if (inputKind !== 'number') return
                            const formatted = formatOnBlur(event.target.value)
                            if (formatted !== event.target.value) onChange(key, formatted)
                          }}
                          className={`min-h-11 w-full rounded-lg border bg-surface-sunken px-2.5 py-2 text-sm text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-accent disabled:cursor-not-allowed disabled:opacity-60 ${statusBorder} ${
                            inputKind === 'number'
                              ? 'min-w-28 text-right tabular-nums'
                              : 'min-w-36 text-left'
                          } ${
                            cell.total
                              ? // 總數輸入格：底邊雙底線（輸入框本身提供上方邊框）。
                                'border-b-4 [border-bottom-style:double] font-semibold'
                              : ''
                          }`}
                        />
                        {marksLabel ? (
                          <span className="shrink-0 text-xs text-ink-muted">{marksLabel}</span>
                        ) : null}
                      </div>
                      {result ? (
                        <p
                          role="status"
                          className={`mt-1 flex items-center gap-1 text-xs ${
                            numeric ? 'justify-end text-right' : ''
                          } ${
                            result.status === 'correct'
                              ? 'text-accent'
                              : result.status === 'blank'
                                ? 'text-ink-muted'
                                : 'text-gold'
                          }`}
                        >
                          {result.status === 'correct' ? (
                            <Check size={12} aria-hidden className="shrink-0" />
                          ) : (
                            <Minus size={12} aria-hidden className="shrink-0" />
                          )}
                          <span>{resultText(result)}</span>
                        </p>
                      ) : null}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
