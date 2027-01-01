import type { FormFixture } from '@/lib/forms/fixtures'

export default function TaskFormPrint({
  item,
  en,
}: {
  item: FormFixture
  en: boolean
}) {
  const table = item.table
  return (
    <article className="rounded-xl border border-line-strong bg-surface-raised p-4 print:border-0">
      <p className="text-xs font-medium">DSE Level Up · FIXTURE · {item.taxonomy.taskForm}</p>
      <h2 className="mt-1 font-serif text-xl font-bold">{en ? item.titleEn : item.titleZh}</h2>
      <p className="mt-2 text-sm leading-relaxed">{en ? item.stemEn : item.stemZh}</p>
      {(en ? item.materialEn : item.materialZh) && (
        <p className="mt-3 text-sm leading-relaxed">{en ? item.materialEn : item.materialZh}</p>
      )}
      {table && (
        <table className="mt-3 w-full border-collapse text-sm">
          <caption className="mb-2 text-left">{en ? table.captionEn : table.captionZh}</caption>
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
      <ol className="mt-4 space-y-4">
        {item.parts.map((part) => (
          <li key={part.id}>
            <p className="text-sm font-medium">
              {en ? part.promptEn : part.promptZh} ({part.marks})
            </p>
            <div className="mt-2 min-h-20 border-b border-line-strong" aria-hidden="true" />
            <div className="mt-2 min-h-20 border-b border-line-strong" aria-hidden="true" />
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs text-ink-muted">
        {en
          ? 'Original DSE Level Up fixture. Not an HKEAA paper. Self-assessed after writing.'
          : 'DSE Level Up 原創 FIXTURE。不是考評局試卷。寫完後自行對照。'}
      </p>
    </article>
  )
}
