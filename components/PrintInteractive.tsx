// 配對／填空／真假列印渲染（server-safe：無 hooks、無 'use client'）。
// blank —— 練習卷：學生手寫作答（配對填字母、填空留底線、真假剔選＋改正線）。
// answer —— 答案卷：印正確配對／填空答案／真假＋改正。
// 結構守衛放呢度（server-safe），InteractiveQuestionInput（client）import
// 再 re-export，兩邊共用同一份守衛邏輯（跟 PrintTable 模式）。

import type {
  ClozeSpec,
  LabellingSpec,
  MatchingSpec,
  NoteTakingSpec,
  OrderingSpec,
  TrueFalseSpec,
} from '@/data/questions/types'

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

export function isRenderableOrdering(spec: unknown): spec is OrderingSpec {
  if (!isRecord(spec)) return false
  if (!validKeyedTexts(spec.items) || (spec.items as unknown[]).length < 2) return false
  const positions = new Set<number>()
  for (const item of spec.items as Record<string, unknown>[]) {
    if (item.correctPosition !== undefined) {
      if (
        !isFiniteNumber(item.correctPosition) ||
        !Number.isInteger(item.correctPosition) ||
        item.correctPosition < 1 ||
        item.correctPosition > (spec.items as unknown[]).length ||
        positions.has(item.correctPosition)
      ) {
        return false
      }
      positions.add(item.correctPosition)
    }
  }
  return true
}

export function isRenderableLabelling(spec: unknown): spec is LabellingSpec {
  if (!isRecord(spec)) return false
  if (typeof spec.alt !== 'string' || spec.alt === '') return false
  if (!Array.isArray(spec.shapes)) return false
  for (const shape of spec.shapes) {
    if (!isRecord(shape)) return false
    if (shape.kind !== 'rect' && shape.kind !== 'circle' && shape.kind !== 'line') return false
    if (!isFiniteNumber(shape.x) || !isFiniteNumber(shape.y)) return false
    for (const k of ['w', 'h', 'r', 'x2', 'y2'] as const) {
      if (shape[k] !== undefined && !isFiniteNumber(shape[k])) return false
    }
  }
  if (!Array.isArray(spec.spots) || spec.spots.length === 0) return false
  if (!validKeyedTexts(spec.options)) return false
  const optionKeys = new Set((spec.options as { key: string }[]).map((o) => o.key))
  const spotKeys = new Set<string>()
  for (const spot of spec.spots as Record<string, unknown>[]) {
    if (typeof spot.key !== 'string' || spot.key === '' || spotKeys.has(spot.key)) return false
    if (typeof spot.hint !== 'string' || spot.hint === '') return false
    if (!isFiniteNumber(spot.x) || !isFiniteNumber(spot.y)) return false
    if (spot.correct !== undefined && (typeof spot.correct !== 'string' || !optionKeys.has(spot.correct))) {
      return false
    }
    spotKeys.add(spot.key)
  }
  return true
}

export function isRenderableNoteTaking(spec: unknown): spec is NoteTakingSpec {
  if (!isRecord(spec)) return false
  if (typeof spec.sourceText !== 'string' || spec.sourceText === '') return false
  if (!Array.isArray(spec.fields) || spec.fields.length === 0) return false
  const keys = new Set<string>()
  for (const field of spec.fields as Record<string, unknown>[]) {
    if (!isRecord(field)) return false
    if (typeof field.key !== 'string' || field.key === '' || keys.has(field.key)) return false
    if (typeof field.label !== 'string' || field.label === '') return false
    if (
      field.accept !== undefined &&
      (!Array.isArray(field.accept) || field.accept.some((a) => typeof a !== 'string'))
    ) {
      return false
    }
    keys.add(field.key)
  }
  return true
}

/** 標籤示意圖（原創形狀＋編號標示位），列印同互動共用。 */
export function LabellingDiagram({ spec, en }: { spec: LabellingSpec; en?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 72"
      role="img"
      aria-label={spec.alt}
      className="w-full max-w-md rounded-xl border border-line bg-surface-sunken print:border-neutral-400 print:bg-white"
    >
      {spec.shapes.map((shape, i) =>
        shape.kind === 'rect' ? (
          <rect
            key={i}
            x={shape.x}
            y={shape.y}
            width={shape.w ?? 10}
            height={shape.h ?? 10}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.7}
            strokeDasharray={shape.dashed ? '2 1.5' : undefined}
            className="text-ink-soft"
          />
        ) : shape.kind === 'circle' ? (
          <circle
            key={i}
            cx={shape.x}
            cy={shape.y}
            r={shape.r ?? 6}
            fill="none"
            stroke="currentColor"
            strokeWidth={0.7}
            strokeDasharray={shape.dashed ? '2 1.5' : undefined}
            className="text-ink-soft"
          />
        ) : (
          <line
            key={i}
            x1={shape.x}
            y1={shape.y}
            x2={shape.x2 ?? shape.x}
            y2={shape.y2 ?? shape.y}
            stroke="currentColor"
            strokeWidth={0.7}
            strokeDasharray={shape.dashed ? '2 1.5' : undefined}
            className="text-ink-soft"
          />
        ),
      )}
      {spec.spots.map((spot, i) => (
        <g key={spot.key}>
          <circle cx={spot.x} cy={spot.y} r={3.4} className="fill-accent" />
          <text
            x={spot.x}
            y={spot.y + 1.3}
            textAnchor="middle"
            fontSize={3.6}
            fontWeight={700}
            className="fill-on-accent"
          >
            {i + 1}
          </text>
        </g>
      ))}
      <title>{en ? 'Labelling diagram' : '標籤示意圖'}</title>
    </svg>
  )
}

export interface PrintInteractiveProps {
  format: 'matching' | 'cloze' | 'true_false' | 'ordering' | 'labelling' | 'note_taking'
  matching?: MatchingSpec
  cloze?: ClozeSpec
  trueFalse?: TrueFalseSpec
  ordering?: OrderingSpec
  labelling?: LabellingSpec
  noteTaking?: NoteTakingSpec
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

function PrintOrdering({ spec, mode, en }: { spec: OrderingSpec; mode: 'blank' | 'answer'; en?: boolean }) {
  const ordered =
    mode === 'answer'
      ? [...spec.items].sort((a, b) => (a.correctPosition ?? 99) - (b.correctPosition ?? 99))
      : spec.items
  return (
    <div className="exam-sans text-sm leading-relaxed">
      {spec.title && <p className="mb-1 font-medium">{spec.title}</p>}
      {spec.instruction && <p className="mb-2 text-neutral-700">{spec.instruction}</p>}
      <ol className="space-y-2">
        {ordered.map((item, i) => (
          <li key={item.key} className="flex items-baseline gap-2">
            <span className="font-bold">{mode === 'answer' ? `${item.correctPosition ?? i + 1}.` : `${LETTERS[i]}.`}</span>
            <span className="min-w-0 flex-1 break-words">{item.text}</span>
            {mode === 'blank' && (
              <span className="shrink-0 text-neutral-700">
                {en ? 'Position: ' : '次序：'}
                <span aria-hidden className="inline-block w-10 border-b border-neutral-800">&nbsp;</span>
              </span>
            )}
            <span className="shrink-0 text-neutral-600">{marksLabel(item.marks, en)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PrintLabelling({ spec, mode, en }: { spec: LabellingSpec; mode: 'blank' | 'answer'; en?: boolean }) {
  const letterOf = (key: string | undefined) => {
    const idx = spec.options.findIndex((o) => o.key === key)
    return idx >= 0 ? LETTERS[idx] : '?'
  }
  return (
    <div className="exam-sans text-sm leading-relaxed">
      {spec.title && <p className="mb-2 font-medium">{spec.title}</p>}
      <LabellingDiagram spec={spec} en={en} />
      <ol className="mt-3 space-y-2">
        {spec.spots.map((spot, i) => (
          <li key={spot.key} className="flex items-baseline gap-2">
            <span className="font-bold">{i + 1}.</span>
            <span className="min-w-0 flex-1 break-words">{spot.hint}</span>
            {mode === 'answer' ? (
              <span className="shrink-0 font-bold underline">
                {letterOf(spot.correct)}
                {spot.correct ? ` — ${spec.options.find((o) => o.key === spot.correct)?.text ?? ''}` : ''}
              </span>
            ) : (
              <span aria-hidden className="inline-block w-12 shrink-0 border-b border-neutral-800">&nbsp;</span>
            )}
            <span className="shrink-0 text-neutral-600">{marksLabel(spot.marks, en)}</span>
          </li>
        ))}
      </ol>
      <ol className="mt-3 space-y-1">
        {spec.options.map((option, i) => (
          <li key={option.key} className="flex gap-2">
            <span className="font-bold">{LETTERS[i]}.</span>
            <span className="min-w-0 break-words">{option.text}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function PrintNoteTaking({ spec, mode, en }: { spec: NoteTakingSpec; mode: 'blank' | 'answer'; en?: boolean }) {
  return (
    <div className="text-sm leading-relaxed">
      {spec.title && <p className="exam-sans mb-2 font-medium">{spec.title}</p>}
      <p className="exam-sans mb-1 text-xs text-neutral-600">
        {en ? 'Written source (not a listening recording)' : '書面材料（並非聆聽錄音）'}
      </p>
      <blockquote className="mb-3 whitespace-pre-line rounded-lg border border-neutral-300 px-3 py-2">
        {spec.sourceText}
      </blockquote>
      <ol className="space-y-3">
        {spec.fields.map((field, i) => (
          <li key={field.key}>
            <p className="exam-sans flex items-baseline gap-2">
              <span className="font-bold">{i + 1}.</span>
              <span className="min-w-0 flex-1 break-words">{field.label}</span>
              <span className="shrink-0 text-neutral-600">{marksLabel(field.marks, en)}</span>
            </p>
            {mode === 'answer' ? (
              <p className="mt-1 pl-6 font-bold underline">{field.answer_text ?? field.accept?.[0] ?? ''}</p>
            ) : (
              <p aria-hidden className="mt-1 ml-6 border-b border-neutral-800">&nbsp;</p>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function PrintInteractive({ format, matching, cloze, trueFalse, ordering, labelling, noteTaking, mode, en }: PrintInteractiveProps) {
  if (format === 'matching' && isRenderableMatching(matching)) {
    return <PrintMatching spec={matching} mode={mode} en={en} />
  }
  if (format === 'cloze' && isRenderableCloze(cloze)) {
    return <PrintCloze spec={cloze} mode={mode} en={en} />
  }
  if (format === 'true_false' && isRenderableTrueFalse(trueFalse)) {
    return <PrintTrueFalse spec={trueFalse} mode={mode} en={en} />
  }
  if (format === 'ordering' && isRenderableOrdering(ordering)) {
    return <PrintOrdering spec={ordering} mode={mode} en={en} />
  }
  if (format === 'labelling' && isRenderableLabelling(labelling)) {
    return <PrintLabelling spec={labelling} mode={mode} en={en} />
  }
  if (format === 'note_taking' && isRenderableNoteTaking(noteTaking)) {
    return <PrintNoteTaking spec={noteTaking} mode={mode} en={en} />
  }
  return null
}
