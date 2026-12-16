import {
  DISCLAIMER_ZH,
  HISTORY_NOTE_ZH,
  NOT_APPLIED_ZH,
  PREVIEW_FRAME_ZH,
  PREVIEW_LABELS,
  PREVIEW_TITLE_ZH,
  type PoolImpact,
} from '@/lib/loop-engineering/rubric-100-v1'

export interface Rubric100PreviewSummary {
  methodVersion: string
  policyDate: string
  unverified: true
  teacherReviewed: false
  verifiedDsePlus10: false
  officialStatistic: false
  appliedToStudentPool: false
  servedSet: { itemCount: number; subjectCount: number; week58ServedDrafts: number }
  byGrade: { A: number; B: number; C: number; ungraded: number }
  bySubject: Array<{ subject: string; itemCount: number; A: number; B: number; C: number; ungraded: number }>
  confirmedWithdrawnC: { count: number; remainWithdrawn: Array<{ id: string; subject: string }> }
  immediateC: { candidateCount: number }
  poolImpact: PoolImpact
  disclaimerZh: string
  historyNoteZh: string
}

/** 100 分預覽。練習頁、成績頁與目錄不要掛上。披露句子由頁面傳入 disclosure.ts 的常數。 */
export function Rubric100GradePreview({
  summary,
  bankDisclosure,
  difficultyDisclosure,
  previewLabel,
}: {
  summary: Rubric100PreviewSummary
  bankDisclosure: string
  difficultyDisclosure: string
  previewLabel: string
}) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-sm text-ink-muted">{PREVIEW_FRAME_ZH}</p>
      <h1 className="mt-4 text-xl font-medium text-ink">{PREVIEW_TITLE_ZH}</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink">{DISCLAIMER_ZH}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{NOT_APPLIED_ZH}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{bankDisclosure}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink">{difficultyDisclosure}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{previewLabel}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{HISTORY_NOTE_ZH}</p>

      <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
        <Count label={PREVIEW_LABELS.served} value={summary.servedSet.itemCount} />
        <Count label="A" value={summary.byGrade.A} />
        <Count label="B" value={summary.byGrade.B} />
        <Count label="C" value={summary.byGrade.C} />
        <Count label={PREVIEW_LABELS.ungraded} value={summary.byGrade.ungraded} />
        <Count label={PREVIEW_LABELS.verifiedA} value={summary.poolImpact.verifiedTeacherReviewedA} />
      </dl>

      <p className="mt-4 text-sm text-ink-muted">
        {PREVIEW_LABELS.method} {summary.methodVersion}
        {' · '}
        {PREVIEW_LABELS.policyDate} {summary.policyDate}
        {' · '}
        week58 {summary.servedSet.week58ServedDrafts}
        {' · '}
        {PREVIEW_LABELS.candidates} {summary.immediateC.candidateCount}
      </p>

      <section className="mt-8" aria-labelledby="rubric-100-impact">
        <h2 id="rubric-100-impact" className="text-lg font-medium text-ink">{PREVIEW_LABELS.impact}</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink">{summary.poolImpact.noteZh}</p>
      </section>

      <section className="mt-8" aria-labelledby="rubric-100-subjects">
        <h2 id="rubric-100-subjects" className="text-lg font-medium text-ink">{PREVIEW_LABELS.subjects}</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead className="bg-surface-raised text-ink">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">{PREVIEW_LABELS.subject}</th>
                <th scope="col" className="px-3 py-2 text-right font-medium tabular-nums">{PREVIEW_LABELS.items}</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">A</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">B</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">C</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">{PREVIEW_LABELS.ungraded}</th>
              </tr>
            </thead>
            <tbody>
              {summary.bySubject.map((row) => (
                <tr key={row.subject} className="border-t border-line text-ink">
                  <th scope="row" className="px-3 py-2 font-normal">{row.subject}</th>
                  <td className="px-3 py-2 text-right tabular-nums">{row.itemCount}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.A}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.B}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.C}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.ungraded}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="rubric-100-withdrawn">
        <h2 id="rubric-100-withdrawn" className="text-lg font-medium text-ink">{PREVIEW_LABELS.withdrawn}</h2>
        {summary.confirmedWithdrawnC.remainWithdrawn.length === 0 ? (
          <p className="mt-3 text-sm text-ink">{PREVIEW_LABELS.none}</p>
        ) : (
          <ul className="mt-3 space-y-1 text-sm text-ink">
            {summary.confirmedWithdrawnC.remainWithdrawn.map((row) => (
              <li key={`${row.subject}-${row.id}`}>{row.subject} / {row.id}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-surface-raised p-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="mt-1 text-lg font-medium tabular-nums text-ink">{value}</dd>
    </div>
  )
}
