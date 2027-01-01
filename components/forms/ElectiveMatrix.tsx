'use client'

import { useState } from 'react'
import { ELECTIVE_MATRIX_2027 } from '@/lib/forms/electives2027'

export default function ElectiveMatrix({ en }: { en: boolean }) {
  const [picked, setPicked] = useState<Record<string, string[]>>({})

  return (
    <section aria-labelledby="elective-matrix-heading">
      <h2 id="elective-matrix-heading" className="text-base font-semibold">
        {en ? '2027 elective path FIXTURE' : '2027 選修路徑 FIXTURE'}
      </h2>
      <div className="mt-3 space-y-4">
        {ELECTIVE_MATRIX_2027.map((row) => (
          <article key={row.subject} className="rounded-xl border border-line-strong bg-surface-raised p-4">
            <h3 className="font-semibold">{row.subject}</h3>
            <p className="mt-1 text-sm text-ink-soft">{en ? row.noteEn : row.noteZh}</p>
            {row.units.length === 0 ? (
              <p className="mt-2 text-sm">{en ? 'No elective unit to pick.' : '沒有可選的選修單元。'}</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {row.units.map((unit) => {
                  const selected = (picked[row.subject] ?? []).includes(unit.id)
                  return (
                    <li key={unit.id}>
                      <button
                        type="button"
                        className="min-h-11 w-full rounded-lg border border-line-strong px-3 text-left text-sm"
                        aria-pressed={selected}
                        onClick={() =>
                          setPicked((prev) => {
                            const current = prev[row.subject] ?? []
                            const next = selected
                              ? current.filter((id) => id !== unit.id)
                              : [...current, unit.id].slice(-row.choose)
                            return { ...prev, [row.subject]: next }
                          })
                        }
                      >
                        {selected ? (en ? 'Selected. ' : '已選。') : ''}
                        {en ? unit.en : unit.zh}
                        {(en ? unit.languageNoteEn : unit.languageNoteZh) && (
                          <span className="mt-1 block text-ink-soft">
                            {en ? unit.languageNoteEn : unit.languageNoteZh}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
