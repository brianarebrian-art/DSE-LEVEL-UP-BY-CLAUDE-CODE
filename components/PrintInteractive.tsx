// 配對／填空／真假列印渲染（server-safe：無 hooks、無 'use client'）。
// blank —— 練習卷：學生手寫作答（配對填字母、填空留底線、真假剔選＋改正線）。
// answer —— 答案卷：印正確配對／填空答案／真假＋改正。
// 結構守衛放呢度（server-safe），InteractiveQuestionInput（client）import
// 再 re-export，兩邊共用同一份守衛邏輯（跟 PrintTable 模式）。

import type { ClozeSpec, MatchingSpec, TrueFalseSpec } from '@/data/questions/types'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function validKeyedTexts(list: unknown): list is { key: string; text: string }[] {
  if (!Array.isArray(list) || list.length === 0) return false
  const keys = new Set<string>()
  for (const entry of list) {
    if (!isRecord(entry)) return false
    if (typeof entry.key !== 'string' || entry.key === '' || keys.has(entry.key)) return false
    if (typeof entry.text !== 'string' || entry.text === '') return false
    if (entry.marks !== undefined && (!isFiniteNumber(entry.marks) || entry.marks < 0)) {
      return false
    }
    keys.add(entry.key)
  }
  return true
}

export function isRenderableMatching(spec: unknown): spec is MatchingSpec {
  if (!isRecord(spec)) return false
  if (spec.title !== undefined && typeof spec.title !== 'string') return false
  if (!validKeyedTexts(spec.items) || !validKeyedTexts(spec.options)) return false
  // correct（答案卷先有）若存在必須指向真實選項，唔好印錯答案。
  const optionKeys = new Set((spec.options as { key: string }[]).map((o) => o.key))
  for (const item of spec.items as Record<string, unknown>[]) {
    if (item.correct !== undefined && (typeof item.correct !== 'string' || !optionKeys.has(item.correct))) {
      return false
    }
  }
  return true
}

export function isRenderableCloze(spec: unknown): spec is ClozeSpec {
  if (!isRecord(spec)) return false
  if (typeof spec.text !== 'string' || spec.text === '') return false
  if (!Array.isArray(spec.blanks) || spec.blanks.length === 0) return false
  const keys = new Set<string>()
  for (const blank of spec.blanks) {
    if (!isRecord(blank)) return false
    if (typeof blank.key !== 'string' || blank.key === '' || keys.has(blank.key)) return false
    if (blank.marks !== undefined && (!isFiniteNumber(blank.marks) || blank.marks < 0)) {
      return false
    }
    if (
      blank.accept !== undefined &&
      (!Array.isArray(blank.accept) || blank.accept.some((a) => typeof a !== 'string'))
    ) {
      return false
    }
    // 每格必須喺題幹有對應 {{key}} 佔位符，否則學生無位填。
    if (!spec.text.includes(`{{${blank.key}}}`)) return false
    keys.add(blank.key)
  }
  return true
}

export function isRenderableTrueFalse(spec: unknown): spec is TrueFalseSpec {
  if (!isRecord(spec)) return false
  if (spec.requireCorrection !== undefined && typeof spec.requireCorrection !== 'boolean') {
    return false
  }
  if (!validKeyedTexts(spec.statements)) return false
  for (const statement of spec.statements as Record<string, unknown>[]) {
    if (statement.correct !== undefined && typeof statement.correct !== 'boolean') return false
  }
  return true
}

export interface PrintInteractiveProps {
  format: 'matching' | 'cloze' | 'true_false'
  matching?: MatchingSpec
  cloze?: ClozeSpec
  trueFalse?: TrueFalseSpec
  mode: 'blank' | 'answer'
  en?: boolean
}

function marksLabel(marks: number | undefined, en?: boolean): string {
  const m = marks ?? 1
  return en ? `(${m} mark${m === 1 ? '' : 's'})` : `（${m} 分）`
}

function PrintMatching({ spec, mode, en }: { spec: MatchingSpec; mode: 'blank' | 'answer'; en?: boolean }) {
  const letterOf = (key: string | undefined) => {
    const idx = spec.options.findIndex((o) => o.key === key)
    return idx >= 0 ? LETTERS[idx] : '?'
  }
  return (
    <div className="exam-sans text-sm leading-relaxed">
      {spec.title && <p className="mb-2 font-medium">{spec.title}</p>}
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        <div>
          {spec.leftLabel && <p className="mb-1 font-bold">{spec.leftLabel}</p>}
          <ol className="space-y-2">
            {spec.items.map((item, i) => (
              <li key={item.key} className="flex items-baseline gap-2">
                <span className="font-bold">{i + 1}.</span>
                <span className="min-w-0 flex-1 break-words">{item.text}</span>
                {mode === 'answer' ? (
                  <span className="shrink-0 font-bold underline">
                    {letterOf(item.correct)}
                    {item.correct
                      ? ` — ${spec.options.find((o) => o.key === item.correct)?.text ?? ''}`
                      : ''}
                  </span>
                ) : (
                  <span aria-hidden className="inline-block w-12 shrink-0 border-b border-neutral-800">
                    &nbsp;
                  </span>
                )}
                <span className="shrink-0 text-neutral-600">{marksLabel(item.marks, en)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          {spec.rightLabel && <p className="mb-1 font-bold">{spec.rightLabel}</p>}
          <ol className="space-y-2">
            {spec.options.map((option, i) => (
              <li key={option.key} className="flex items-baseline gap-2">
                <span className="font-bold">{LETTERS[i]}.</span>
                <span className="min-w-0 break-words">{option.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

function PrintCloze({ spec, mode, en }: { spec: ClozeSpec; mode: 'blank' | 'answer'; en?: boolean }) {
  const parts = spec.text.split(/(\{\{[^}]+\}\})/g)
  return (
    <div className="text-sm leading-loose">
      {spec.title && <p className="exam-sans mb-2 font-medium">{spec.title}</p>}
      <p className="break-words">
        {parts.map((part, i) => {
          const match = part.match(/^\{\{([^}]+)\}\}$/)
          if (!match) return <span key={i}>{part}</span>
          const blank = spec.blanks.find((b) => b.key === match[1])
          if (!blank) return <span key={i}>{part}</span>
          if (mode === 'answer') {
            return (
              <span key={i} className="font-bold underline">
                {blank.answer_text ?? blank.accept?.[0] ?? ''}
                <span className="exam-sans text-xs font-normal text-neutral-600">
                  {marksLabel(blank.marks, en)}
                </span>
              </span>
            )
          }
          return (
            <span key={i}>
              <span
                aria-hidden
                className="mx-1 inline-block min-w-24 border-b border-neutral-800 align-baseline"
              >
                &nbsp;
              </span>
              <span className="exam-sans text-xs text-neutral-600">
                {marksLabel(blank.marks, en)}
              </span>
            </span>
          )
        })}
      </p>
    </div>
  )
}

function PrintTrueFalse({
  spec,
  mode,
  en,
}: {
  spec: TrueFalseSpec
  mode: 'blank' | 'answer'
  en?: boolean
}) {
  return (
    <div className="text-sm leading-relaxed">
      {spec.title && <p className="exam-sans mb-2 font-medium">{spec.title}</p>}
      <ol className="space-y-3">
        {spec.statements.map((statement, i) => (
          <li key={statement.key}>
            <div className="flex items-baseline gap-2">
              <span className="exam-sans font-bold">{i + 1}.</span>
              <span className="min-w-0 flex-1 break-words">{statement.text}</span>
              {mode === 'answer' ? (
                <span className="exam-sans shrink-0 font-bold underline">
                  {statement.correct === undefined
                    ? '—'
                    : statement.correct
                      ? en
                        ? 'True'
                        : '真'
                      : en
                        ? 'False'
                        : '假'}
                </span>
              ) : (
                <span className="exam-sans shrink-0 tracking-wide">
                  ☐ {en ? 'True' : '真'}　☐ {en ? 'False' : '假'}
                </span>
              )}
              <span className="exam-sans shrink-0 text-neutral-600">
                {marksLabel(statement.marks, en)}
              </span>
            </div>
            {spec.requireCorrection &&
              (mode === 'answer'
                ? statement.correct === false && statement.correction && (
                    <p className="mt-1 pl-6">
                      <span className="exam-sans font-medium">
                        {en ? 'Correction: ' : '改正：'}
                      </span>
                      {statement.correction.answer_text ?? statement.correction.accept?.[0] ?? ''}
                      <span className="exam-sans text-xs text-neutral-600">
                        {marksLabel(spec.correctionMarks, en)}
                      </span>
                    </p>
                  )
                : (
                    <p className="exam-sans mt-1 pl-6 text-neutral-700">
                      {en ? 'Correction (if false): ' : '改正（如屬假）：'}
                      <span
                        aria-hidden
                        className="inline-block w-2/3 min-w-40 border-b border-neutral-800 align-baseline"
                      >
                        &nbsp;
                      </span>
                      <span className="text-xs text-neutral-600">
                        {marksLabel(spec.correctionMarks, en)}
                      </span>
                    </p>
                  ))}
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function PrintInteractive({ format, matching, cloze, trueFalse, mode, en }: PrintInteractiveProps) {
  if (format === 'matching' && isRenderableMatching(matching)) {
    return <PrintMatching spec={matching} mode={mode} en={en} />
  }
  if (format === 'cloze' && isRenderableCloze(cloze)) {
    return <PrintCloze spec={cloze} mode={mode} en={en} />
  }
  if (format === 'true_false' && isRenderableTrueFalse(trueFalse)) {
    return <PrintTrueFalse spec={trueFalse} mode={mode} en={en} />
  }
  return null
}
