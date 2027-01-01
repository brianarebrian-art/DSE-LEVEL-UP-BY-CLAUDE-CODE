'use client'

import { useState } from 'react'
import MathText from '@/components/MathText'
import { parseMarkingChecklist } from '@/lib/markingChecklist'

/** D3 逐題得分點自評表：勾選只留喺呢頁，唔儲存、唔計入成績。 */
export default function WrittenMarkingChecklist({ scheme, en }: { scheme?: string; en: boolean }) {
  const points = parseMarkingChecklist(scheme)
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  if (points.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-line p-4 text-xs leading-relaxed text-ink-muted">
        {en
          ? 'No question-specific marking points are recorded for this item, so no checklist is invented. Compare your answer with the reference answer above. This is self-assessment only: no AI marking and no registered-teacher review.'
          : '呢題未有逐題得分點紀錄，所以唔會作一張檢查表出嚟。請對照上面參考答案自評。呢度只係自評：冇 AI 批改，亦未經註冊教師逐題審定。'}
      </p>
    )
  }
  const done = points.filter((p) => checks[p.id]).length
  const markedTotal = points.reduce((n, p) => n + (p.marks ?? 0), 0)
  const markedDone = points.reduce((n, p) => n + (checks[p.id] ? (p.marks ?? 0) : 0), 0)
  return (
    <fieldset className="mt-4 rounded-xl border border-line p-4">
      <legend className="px-1 text-sm font-medium text-ink">
        {en ? 'Marking-point checklist for this question' : '呢題嘅得分點檢查表'}
      </legend>
      <p className="mb-2 text-xs leading-relaxed text-ink-muted">
        {en
          ? 'Tick each point your answer actually covers. Ticks stay on this page, are not saved and do not change your score. Self-assessment only: no AI marking and no registered-teacher review.'
          : '逐項剔低你答案真係做到嘅得分點。勾選只留喺呢頁，唔會儲存，唔會改你分數。呢度只係自評：冇 AI 批改，亦未經註冊教師逐題審定。'}
      </p>
      {points.map((p) => (
        <label key={p.id} className="flex min-h-11 items-start gap-3 py-1 text-sm text-ink-soft">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent-strong)]"
            checked={!!checks[p.id]}
            onChange={(e) => setChecks((c) => ({ ...c, [p.id]: e.target.checked }))}
          />
          <span className="min-w-0"><MathText>{p.text}</MathText></span>
        </label>
      ))}
      <p role="status" className="mt-2 text-xs text-ink-muted">
        {en
          ? `You ticked ${done} of ${points.length} points${markedTotal > 0 ? ` (${markedDone} of ${markedTotal} labelled marks)` : ''}.`
          : `你剔咗 ${done} / ${points.length} 個得分點${markedTotal > 0 ? `（標示分數 ${markedDone} / ${markedTotal} 分）` : ''}。`}
      </p>
    </fieldset>
  )
}
