import type { AuditLedgerRecord } from './validate.ts'

export interface PreviousQuestionSnapshot {
  question_id: string | null
  locator: string | null
  stem_zh: string | null
  stem_en: string | null
  answer: string | null
}

export interface ComparisonRow {
  subject: string
  question_id: string
  locator: string
  decision: string
  severity: string
  old_stem_zh: string
  new_stem_zh: string
  old_stem_en: string
  new_stem_en: string
  old_answer: string
  new_answer: string
  change_reason: string
  evidence_2027: string
}

export const COMPARISON_HEADERS_ZH = [
  '科目',
  '題號',
  '定位',
  '決定',
  '嚴重度',
  '舊題幹中文',
  '新題幹中文',
  '舊題幹英文',
  '新題幹英文',
  '舊答案',
  '新答案',
  '更改原因',
  '2027 證據',
] as const

function keyOf(record: { question_id: string | null; locator: string | null }): string {
  return record.question_id?.trim() || record.locator?.trim() || ''
}

function cell(value: string | null | undefined): string {
  return value ?? ''
}

export function buildComparisonRows(
  previous: PreviousQuestionSnapshot[],
  ledger: AuditLedgerRecord[],
): ComparisonRow[] {
  const prevMap = new Map(previous.map((row) => [keyOf(row), row]))
  return ledger.map((record) => {
    const prev = prevMap.get(keyOf(record))
    return {
      subject: record.subject,
      question_id: cell(record.question_id),
      locator: cell(record.locator),
      decision: record.decision,
      severity: cell(record.severity),
      old_stem_zh: cell(prev?.stem_zh),
      new_stem_zh: cell(record.final_stem_zh),
      old_stem_en: cell(prev?.stem_en),
      new_stem_en: cell(record.final_stem_en),
      old_answer: cell(prev?.answer),
      new_answer: cell(record.answer),
      change_reason: cell(record.change_reason),
      evidence_2027: cell(record.evidence_2027),
    }
  })
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`
  return value
}

export function comparisonToCsv(rows: ComparisonRow[]): string {
  const header = COMPARISON_HEADERS_ZH.join(',')
  const body = rows.map((row) =>
    [
      row.subject,
      row.question_id,
      row.locator,
      row.decision,
      row.severity,
      row.old_stem_zh,
      row.new_stem_zh,
      row.old_stem_en,
      row.new_stem_en,
      row.old_answer,
      row.new_answer,
      row.change_reason,
      row.evidence_2027,
    ]
      .map(csvEscape)
      .join(','),
  )
  return [header, ...body].join('\n') + '\n'
}

export function comparisonToMarkdown(rows: ComparisonRow[]): string {
  const header = `| ${COMPARISON_HEADERS_ZH.join(' | ')} |`
  const divider = `| ${COMPARISON_HEADERS_ZH.map(() => '---').join(' | ')} |`
  const body = rows.map(
    (row) =>
      `| ${[
        row.subject,
        row.question_id,
        row.locator,
        row.decision,
        row.severity,
        row.old_stem_zh,
        row.new_stem_zh,
        row.old_stem_en,
        row.new_stem_en,
        row.old_answer,
        row.new_answer,
        row.change_reason,
        row.evidence_2027,
      ]
        .map((value) => value.replaceAll('|', '\\|'))
        .join(' | ')} |`,
  )
  return ['# FIXTURE 新舊對照', '', header, divider, ...body, ''].join('\n')
}
