import {
  displayCoverageCount,
  subjectCoverageComplete,
  type SubjectCoverage,
} from '@/lib/forms/coverage'

export default function CoverageCard({
  card,
  en,
}: {
  card: SubjectCoverage
  en: boolean
}) {
  const complete = subjectCoverageComplete(card)
  return (
    <article className="rounded-xl border border-line-strong bg-surface-raised p-4">
      <p className="text-xs font-medium text-ink-muted">FIXTURE</p>
      <h2 className="mt-1 text-lg font-semibold">
        {en ? `${card.subject} coverage` : `${card.subject} 覆蓋`}
      </h2>
      <p className="mt-1 text-sm">
        {complete
          ? en
            ? 'Status: complete'
            : '狀態：完成'
          : en
            ? 'Status: not complete'
            : '狀態：未完成'}
      </p>
      <table className="mt-3 w-full border-collapse text-sm">
        <thead>
          <tr>
            <th className="border border-line-strong px-2 py-2 text-left">{en ? 'Form' : '題型'}</th>
            <th className="border border-line-strong px-2 py-2 text-left">{en ? 'Topic' : '課題'}</th>
            <th className="border border-line-strong px-2 py-2 text-left">{en ? 'Status' : '狀態'}</th>
            <th className="border border-line-strong px-2 py-2 text-left">{en ? 'Count' : '數量'}</th>
          </tr>
        </thead>
        <tbody>
          {card.cells.map((cell) => (
            <tr key={`${cell.form}-${cell.topic}`}>
              <td className="border border-line-strong px-2 py-2">{cell.form}</td>
              <td className="border border-line-strong px-2 py-2">{cell.topic}</td>
              <td className="border border-line-strong px-2 py-2">{cell.status}</td>
              <td className="border border-line-strong px-2 py-2">{displayCoverageCount(cell)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}
