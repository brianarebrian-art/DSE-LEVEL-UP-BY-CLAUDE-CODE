import {
  BLUEPRINT_MISSING,
  BLUEPRINT_OK,
  canRenderToStudentPreview,
  missingBlueprintFields,
} from '@/lib/forms/blueprint'

export default function BlueprintGate({ en }: { en: boolean }) {
  const rows = [BLUEPRINT_OK, BLUEPRINT_MISSING]
  return (
    <section aria-labelledby="blueprint-gate-heading">
      <h2 id="blueprint-gate-heading" className="text-base font-semibold">
        {en ? 'Local blueprint gate FIXTURE' : '本地藍圖閘 FIXTURE'}
      </h2>
      <ul className="mt-3 space-y-3">
        {rows.map((row) => {
          const missing = missingBlueprintFields(row)
          const allowed = canRenderToStudentPreview(row)
          return (
            <li key={row.id} className="rounded-xl border border-line-strong bg-surface-raised p-4 text-sm">
              <p className="font-medium">{row.id}</p>
              <p className="mt-1">
                {allowed
                  ? en
                    ? 'May enter student preview'
                    : '可以進入學生預覽'
                  : en
                    ? 'Blocked from student preview'
                    : '不能進入學生預覽'}
              </p>
              {missing.length > 0 && (
                <p className="mt-1">
                  {en ? 'Missing fields: ' : '缺少欄位：'}
                  {missing.join(', ')}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
