'use client'

import { useLocale } from '@/lib/i18n'
import { electiveRules, hasElectives, strandRule, unitRule } from '@/lib/electives'
import { coverageCountLabel, electivePathCoverage } from '@/lib/gap-repair/elective-coverage-fixture'

function unitLabel(unit: { id: string; zh?: string; en?: string }, en: boolean): string {
  return (en ? unit.en || unit.zh : unit.zh || unit.en) ?? unit.id
}

export default function ElectiveCoverageMatrix({ subject }: { subject: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  if (!hasElectives(subject)) return null

  const rules = electiveRules(subject)
  const strand = strandRule(subject)
  const units = unitRule(subject, strand?.units[0]?.id)

  return (
    <section className="mb-10 rounded-2xl border border-line bg-surface-raised p-5" aria-labelledby={`elective-matrix-${subject}`}>
      <h2 id={`elective-matrix-${subject}`} className="text-lg font-medium text-ink">
        {en ? 'Elective path coverage' : '選修路徑覆蓋'}
      </h2>
      <p className="mt-2 text-sm text-ink-muted">
        {en
          ? 'Fixture counts only. A path with no items shows 0. Empty paths stay visible.'
          : '只顯示示範計數。沒有題目的路徑顯示 0。空白路徑不會隱藏。'}
      </p>

      <div className="mt-4 space-y-4">
        <div className="rounded-xl border-2 border-ink/30 p-3">
          <p className="text-sm font-medium text-ink">
            <span className="mr-2 rounded border border-line px-2 py-0.5 text-xs">{en ? 'Compulsory' : '必修'}</span>
            {en ? 'Compulsory route: taken by every student of this subject.' : '必修路徑：本科每位學生都要修讀。'}
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-ink/40 p-3">
          <p className="mb-3 text-sm font-medium text-ink">
            <span className="mr-2 rounded border border-line px-2 py-0.5 text-xs">{en ? 'Optional' : '選修'}</span>
            {en ? 'Optional route: choose the required number of paths.' : '選修路徑：按規定數目選取。'}
          </p>
          {strand ? (
            <p className="mb-2 text-sm text-ink-soft">
              {en ? `Strand choice: pick ${strand.choose} of ${strand.of}.` : `組別：${strand.of} 選 ${strand.choose}。`}
            </p>
          ) : null}
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">{en ? 'Elective paths and coverage counts' : '選修路徑與覆蓋計數'}</caption>
            <thead>
              <tr>
                <th className="border border-line px-2 py-2 text-left">{en ? 'Path' : '路徑'}</th>
                <th className="border border-line px-2 py-2 text-left">{en ? 'Route type' : '路徑類別'}</th>
                <th className="border border-line px-2 py-2 text-left">{en ? 'Coverage' : '覆蓋'}</th>
              </tr>
            </thead>
            <tbody>
              {(units?.units ?? strand?.units ?? []).map((unit) => {
                const coverage = electivePathCoverage(unit.id)
                return (
                  <tr key={unit.id}>
                    <td className="border border-line px-2 py-2">{unitLabel(unit, en)}</td>
                    <td className="border border-line px-2 py-2">{en ? 'Optional' : '選修'}</td>
                    <td className="border border-line px-2 py-2">{coverageCountLabel(coverage.coverage_count, en)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {rules.length === 0 ? (
            <p className="text-sm text-ink-muted">{en ? 'No elective paths.' : '沒有選修路徑。'}</p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
