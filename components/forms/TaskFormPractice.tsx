'use client'

import { useState } from 'react'
import type { FormFixture } from '@/lib/forms/fixtures'

export default function TaskFormPractice({
  item,
  en,
}: {
  item: FormFixture
  en: boolean
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const table = item.table

  return (
    <article className="rounded-xl border border-line-strong bg-surface-raised p-4">
      <p className="text-xs font-medium text-ink-muted">FIXTURE · {item.taxonomy.taskForm}</p>
      <h2 className="mt-1 font-serif text-xl font-bold">{en ? item.titleEn : item.titleZh}</h2>
      <p className="mt-2 text-sm leading-relaxed">{en ? item.stemEn : item.stemZh}</p>
      {(en ? item.materialEn : item.materialZh) && (
        <blockquote className="mt-3 border-l-4 border-line-strong pl-3 text-sm leading-relaxed">
          {en ? item.materialEn : item.materialZh}
        </blockquote>
      )}
      {table && (
        <table className="mt-3 w-full border-collapse text-sm">
          <caption className="mb-2 text-left text-ink-soft">{en ? table.captionEn : table.captionZh}</caption>
          <thead>
            <tr>
              {(en ? table.headersEn : table.headersZh).map((header) => (
                <th key={header} className="border border-line-strong px-2 py-2 text-left">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(en ? table.rowsEn : table.rowsZh).map((row) => (
              <tr key={row.join('-')}>
                {row.map((cell) => (
                  <td key={cell} className="border border-line-strong px-2 py-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ol className="mt-4 space-y-3">
        {item.parts.map((part) => (
          <li key={part.id}>
            <label className="block text-sm font-medium" htmlFor={`${item.id}-${part.id}`}>
              {en ? part.promptEn : part.promptZh} ({part.marks})
            </label>
            <textarea
              id={`${item.id}-${part.id}`}
              className="mt-1 min-h-24 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-base"
              value={answers[part.id] ?? ''}
              onChange={(event) => setAnswers((prev) => ({ ...prev, [part.id]: event.target.value }))}
            />
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="mt-4 min-h-11 rounded-lg border border-line-strong px-4 text-sm"
        onClick={() => setSubmitted(true)}
      >
        {en ? 'Show self-check' : '顯示自評提示'}
      </button>
      {submitted && (
        <p className="mt-3 text-sm text-ink-soft">{en ? item.selfCheckEn : item.selfCheckZh}</p>
      )}
    </article>
  )
}
