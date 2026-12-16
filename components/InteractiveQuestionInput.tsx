'use client'

// 配對／填空／真假學生輸入（2026-12-12 Ho 拍板）。
// 手機優先：配對用下拉選單（唔靠拖放）、真假用大按鈕、填空格跟文流動，
// 全部 w-full／min-w-0，唔橫捲。按鈕 type="button"＋touch-manipulation，
// 入場唔用 opacity 動畫（真機修復教訓）。
// 判分喺 server；呢度只收輸入同顯示提交後逐項結果（accent／gold，
// 唔用大紅交叉／emoji）。

import { Check, Minus, Circle, Lightbulb } from 'lucide-react'
import type {
  ClozeSpec,
  LabellingSpec,
  MatchingSpec,
  NoteTakingSpec,
  OrderingSpec,
  TrueFalseSpec,
} from '@/data/questions/types'
import { LabellingDiagram } from '@/components/PrintInteractive'
import type { InteractiveGrade, InteractiveInputs } from '@/lib/practice/interactiveGrading'

export {
  isRenderableCloze,
  isRenderableLabelling,
  isRenderableMatching,
  isRenderableNoteTaking,
  isRenderableOrdering,
  isRenderableTrueFalse,
} from '@/components/PrintInteractive'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export interface InteractiveQuestionInputProps {
  format: 'matching' | 'cloze' | 'true_false' | 'ordering' | 'labelling' | 'note_taking'
  matching?: MatchingSpec
  cloze?: ClozeSpec
  trueFalse?: TrueFalseSpec
  ordering?: OrderingSpec
  labelling?: LabellingSpec
  noteTaking?: NoteTakingSpec
  en?: boolean
  values: InteractiveInputs
  onChange: (key: string, value: string) => void
  disabled?: boolean
  /** 提交後 server 判分結果；有就逐項顯示狀態。 */
  result?: InteractiveGrade | null
}

function statusText(
  status: string | undefined,
  en?: boolean,
): { label: string; cls: string } | null {
  switch (status) {
    case 'correct':
      return { label: en ? 'Correct' : '答啱', cls: 'text-accent' }
    case 'wrong':
      return { label: en ? 'Not yet — check the answer below' : '未啱 — 對照下面答案', cls: 'text-gold' }
    case 'blank':
      return { label: en ? 'Left blank' : '未作答', cls: 'text-ink-muted' }
    case 'self':
      return { label: en ? 'Compare with the correction below' : '同下面改正對照自評', cls: 'text-gold' }
    default:
      return null
  }
}

function StatusBadge({ status, en }: { status?: string; en?: boolean }) {
  const s = statusText(status, en)
  if (!s) return null
  const Icon = status === 'correct' ? Check : status === 'wrong' ? Minus : status === 'blank' ? Circle : Lightbulb
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${s.cls}`}>
      <Icon size={14} aria-hidden />
      {s.label}
    </span>
  )
}

function ResultSummary({ result, en }: { result?: InteractiveGrade | null; en?: boolean }) {
  if (!result) return null
  const selfNote = result.selfMarkMarks > 0
    ? en ? `, plus ${result.selfMarkMarks} mark(s) to self-check below` : `，另有 ${result.selfMarkMarks} 分同下面改正對照自評`
    : ''
  return (
    <p className="sr-only" aria-live="polite">
      {en
        ? `Item by item: ${result.awardedMarks} of ${result.totalMarks} marks${selfNote}.`
        : `逐項結果：${result.awardedMarks}／${result.totalMarks} 分${selfNote}。`}
    </p>
  )
}

export default function InteractiveQuestionInput({
  format,
  matching,
  cloze,
  trueFalse,
  ordering,
  labelling,
  noteTaking,
  en,
  values,
  onChange,
  disabled,
  result,
}: InteractiveQuestionInputProps) {
  const gradeOf = (key: string) => result?.items.find((item) => item.key === key)

  if (format === 'matching' && matching) {
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {matching.title && <p className="mb-2 text-sm font-medium text-ink">{matching.title}</p>}
        <ol className="space-y-3">
          {matching.items.map((item, i) => {
            const grade = gradeOf(item.key)
            return (
              <li key={item.key} className="min-w-0">
                <label
                  htmlFor={`matching-${item.key}`}
                  className="mb-1 flex items-baseline gap-2 text-sm text-ink"
                >
                  <span className="font-bold">{i + 1}.</span>
                  <span className="min-w-0 flex-1 break-words">{item.text}</span>
                  <StatusBadge status={grade?.status} en={en} />
                </label>
                <select
                  id={`matching-${item.key}`}
                  value={values[item.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(item.key, e.target.value)}
                  className="min-h-11 w-full min-w-0 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                >
                  <option value="">{en ? 'Choose a match…' : '揀配對…'}</option>
                  {matching.options.map((option, oi) => (
                    <option key={option.key} value={option.key}>
                      {LETTERS[oi]}. {option.text}
                    </option>
                  ))}
                </select>
              </li>
            )
          })}
        </ol>
        <div className="mt-3 rounded-xl border border-line bg-surface-sunken px-3 py-2">
          {matching.rightLabel && (
            <p className="mb-1 text-xs font-bold text-ink-muted">{matching.rightLabel}</p>
          )}
          <ol className="space-y-1 text-sm text-ink-soft">
            {matching.options.map((option, oi) => (
              <li key={option.key} className="flex gap-2">
                <span className="font-bold">{LETTERS[oi]}.</span>
                <span className="min-w-0 break-words">{option.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    )
  }

  if (format === 'cloze' && cloze) {
    const parts = cloze.text.split(/(\{\{[^}]+\}\})/g)
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {cloze.title && <p className="mb-2 text-sm font-medium text-ink">{cloze.title}</p>}
        <p className="text-sm leading-loose text-ink sm:text-base">
          {parts.map((part, i) => {
            const match = part.match(/^\{\{([^}]+)\}\}$/)
            if (!match) return <span key={i}>{part}</span>
            const blank = cloze.blanks.find((b) => b.key === match[1])
            if (!blank) return <span key={i}>{part}</span>
            const grade = gradeOf(blank.key)
            return (
              <span key={i} className="inline-flex max-w-full flex-col align-baseline">
                <input
                  type="text"
                  value={values[blank.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(blank.key, e.target.value)}
                  placeholder={blank.hint ?? (en ? 'fill in' : '填寫')}
                  aria-label={blank.hint ?? (en ? 'Blank' : '空格')}
                  autoComplete="off"
                  className="mx-1 min-h-11 w-36 max-w-full min-w-0 touch-manipulation rounded-lg border border-line-strong bg-surface-sunken px-2 py-1.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                />
                <StatusBadge status={grade?.status} en={en} />
              </span>
            )
          })}
        </p>
      </div>
    )
  }

  if (format === 'true_false' && trueFalse) {
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {trueFalse.title && <p className="mb-2 text-sm font-medium text-ink">{trueFalse.title}</p>}
        <ol className="space-y-4">
          {trueFalse.statements.map((statement, i) => {
            const grade = gradeOf(statement.key)
            const judged = values[statement.key] ?? ''
            const btnCls = (active: boolean) =>
              `min-h-11 flex-1 touch-manipulation rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                active
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-line-strong bg-surface-sunken text-ink-soft'
              }`
            return (
              <li key={statement.key} className="min-w-0">
                <p className="mb-1.5 flex items-baseline gap-2 text-sm text-ink">
                  <span className="font-bold">{i + 1}.</span>
                  <span className="min-w-0 flex-1 break-words">{statement.text}</span>
                  <StatusBadge status={grade?.status} en={en} />
                </p>
                <div className="flex gap-2" role="group" aria-label={en ? 'True or false' : '真定假'}>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-pressed={judged === 'true'}
                    onClick={() => onChange(statement.key, 'true')}
                    className={btnCls(judged === 'true')}
                  >
                    {en ? 'True' : '真'}
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-pressed={judged === 'false'}
                    onClick={() => onChange(statement.key, 'false')}
                    className={btnCls(judged === 'false')}
                  >
                    {en ? 'False' : '假'}
                  </button>
                </div>
                {trueFalse.requireCorrection && judged === 'false' && (
                  <div className="mt-2">
                    <label
                      htmlFor={`tf-correction-${statement.key}`}
                      className="mb-1 flex items-baseline gap-2 text-xs text-ink-muted"
                    >
                      <span>{en ? 'Correction' : '改正'}</span>
                      <StatusBadge status={grade?.correctionStatus} en={en} />
                    </label>
                    <input
                      id={`tf-correction-${statement.key}`}
                      type="text"
                      value={values[`${statement.key}:correction`] ?? ''}
                      disabled={disabled}
                      onChange={(e) => onChange(`${statement.key}:correction`, e.target.value)}
                      placeholder={en ? 'Write the corrected statement…' : '寫出改正後嘅句子…'}
                      autoComplete="off"
                      className="min-h-11 w-full min-w-0 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  if (format === 'ordering' && ordering) {
    const positions = ordering.items.map((_, i) => i + 1)
    const chosen = ordering.items.map((item) => values[item.key]).filter(Boolean)
    const hasDuplicate = new Set(chosen).size !== chosen.length
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {ordering.title && <p className="mb-1 text-sm font-medium text-ink">{ordering.title}</p>}
        {ordering.instruction && (
          <p className="mb-2 text-sm text-ink-muted">{ordering.instruction}</p>
        )}
        <ol className="space-y-3">
          {ordering.items.map((item, i) => {
            const grade = gradeOf(item.key)
            return (
              <li key={item.key} className="min-w-0">
                <label
                  htmlFor={`ordering-${item.key}`}
                  className="mb-1 flex items-baseline gap-2 text-sm text-ink"
                >
                  <span className="font-bold">{LETTERS[i]}.</span>
                  <span className="min-w-0 flex-1 break-words">{item.text}</span>
                  <StatusBadge status={grade?.status} en={en} />
                </label>
                <select
                  id={`ordering-${item.key}`}
                  value={values[item.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(item.key, e.target.value)}
                  className="min-h-11 w-full min-w-0 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                >
                  <option value="">{en ? 'Choose its position…' : '揀佢嘅次序…'}</option>
                  {positions.map((pos) => (
                    <option key={pos} value={String(pos)}>
                      {en ? `Position ${pos}` : `第 ${pos} 位`}
                    </option>
                  ))}
                </select>
              </li>
            )
          })}
        </ol>
        {hasDuplicate && !disabled && (
          <p role="status" className="mt-2 text-xs text-gold">
            {en
              ? 'Two items share the same position — each position can be used once.'
              : '有兩項揀咗同一位置，每個位置只可以用一次。'}
          </p>
        )}
      </div>
    )
  }

  if (format === 'labelling' && labelling) {
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {labelling.title && <p className="mb-2 text-sm font-medium text-ink">{labelling.title}</p>}
        <LabellingDiagram spec={labelling} en={en} />
        <ol className="mt-3 space-y-3">
          {labelling.spots.map((spot, i) => {
            const grade = gradeOf(spot.key)
            return (
              <li key={spot.key} className="min-w-0">
                <label
                  htmlFor={`labelling-${spot.key}`}
                  className="mb-1 flex items-baseline gap-2 text-sm text-ink"
                >
                  <span className="font-bold">{i + 1}.</span>
                  <span className="min-w-0 flex-1 break-words">{spot.hint}</span>
                  <StatusBadge status={grade?.status} en={en} />
                </label>
                <select
                  id={`labelling-${spot.key}`}
                  value={values[spot.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(spot.key, e.target.value)}
                  className="min-h-11 w-full min-w-0 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                >
                  <option value="">{en ? 'Choose a label…' : '揀標籤…'}</option>
                  {labelling.options.map((option, oi) => (
                    <option key={option.key} value={option.key}>
                      {LETTERS[oi]}. {option.text}
                    </option>
                  ))}
                </select>
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  if (format === 'note_taking' && noteTaking) {
    return (
      <div className="w-full min-w-0">
        <ResultSummary result={result} en={en} />
        {noteTaking.title && <p className="mb-2 text-sm font-medium text-ink">{noteTaking.title}</p>}
        <p className="mb-1 text-xs text-ink-muted">
          {en ? 'Written source (not a listening recording)' : '書面材料（並非聆聽錄音）'}
        </p>
        <blockquote className="mb-3 whitespace-pre-line rounded-xl border border-line bg-surface-sunken px-3 py-2.5 text-sm leading-relaxed text-ink">
          {noteTaking.sourceText}
        </blockquote>
        <ol className="space-y-3">
          {noteTaking.fields.map((field, i) => {
            const grade = gradeOf(field.key)
            return (
              <li key={field.key} className="min-w-0">
                <label
                  htmlFor={`note-${field.key}`}
                  className="mb-1 flex items-baseline gap-2 text-sm text-ink"
                >
                  <span className="font-bold">{i + 1}.</span>
                  <span className="min-w-0 flex-1 break-words">{field.label}</span>
                  <StatusBadge status={grade?.status} en={en} />
                </label>
                <input
                  id={`note-${field.key}`}
                  type="text"
                  value={values[field.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(field.key, e.target.value)}
                  placeholder={field.hint ?? (en ? 'Write a short note…' : '寫低要點…')}
                  autoComplete="off"
                  className="min-h-11 w-full min-w-0 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2.5 text-sm text-ink-soft outline-none focus:border-accent disabled:opacity-60"
                />
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  return null
}
