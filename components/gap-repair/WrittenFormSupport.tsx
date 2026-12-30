'use client'

import { useLocale } from '@/lib/i18n'
import { readBlueprint, toPublicBlueprint } from '@/lib/gap-repair/blueprint'
import { taskFormLabel, type TaskForm } from '@/lib/gap-repair/taxonomy'
import type { FixtureMaterial, FixtureSubpart } from '@/lib/gap-repair/practice-fixtures'
import { WRITTEN_FORM_FIXTURES } from '@/lib/gap-repair/practice-fixtures'

const MATERIAL_FORMS: TaskForm[] = ['data_response', 'case', 'source_analysis', 'unseen_text_analysis']

export function ConceptDiagnosisLabel({ show, en }: { show: boolean; en: boolean }) {
  if (!show) return null
  return (
    <p className="mb-3 rounded-lg border border-line bg-surface-sunken px-3 py-2 text-sm text-ink-soft" role="note">
      {en
        ? 'Concept diagnosis only. This is not the official exam form for this subject.'
        : '只作概念診斷。這不是本科官方考試題型。'}
    </p>
  )
}

export function TaskFormBadge({ form, en }: { form: TaskForm; en: boolean }) {
  return (
    <span className="text-xs font-medium tracking-wide text-ink-soft bg-surface-sunken border border-line rounded-full px-2.5 py-1">
      {taskFormLabel(form, en)}
    </span>
  )
}

export function MaterialPanel({ material, en }: { material: FixtureMaterial; en: boolean }) {
  const title = en ? material.titleEn : material.titleZh
  const body = en ? material.bodyEn : material.bodyZh
  const alt = en ? material.altEn : material.altZh
  const table = material.table
  return (
    <aside
      className="material-panel mb-4 rounded-xl border border-line bg-surface-sunken p-3 md:sticky md:top-20"
      aria-label={en ? 'Question material' : '題目材料'}
    >
      <h2 className="mb-2 text-sm font-medium text-ink">{title}</h2>
      <p className="mb-2 text-sm leading-relaxed text-ink-soft">{body}</p>
      {table ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[16rem] border-collapse text-sm">
            <caption className="sr-only">{alt}</caption>
            <thead>
              <tr>
                {(en ? table.headersEn : table.headersZh).map((header) => (
                  <th key={header} className="border border-line px-2 py-2 text-left font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(en ? table.rowsEn : table.rowsZh).map((row) => (
                <tr key={row.join('-')}>
                  {row.map((cell) => (
                    <td key={cell} className="border border-line px-2 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {material.kind === 'figure' ? (
        <figure className="mt-2">
          <div
            className="grid min-h-40 grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-lg border border-line bg-surface p-4"
            role="img"
            aria-label={alt}
          >
            <div className="h-28 rounded-sm bg-ink/20" aria-hidden="true" />
            <div className="h-16 w-16 border-2 border-ink bg-surface-raised" aria-hidden="true" />
            <div className="h-28 rounded-sm bg-ink/20" aria-hidden="true" />
          </div>
          <figcaption className="mt-2 text-xs text-ink-muted">{alt}</figcaption>
        </figure>
      ) : (
        <p className="sr-only">{alt}</p>
      )}
    </aside>
  )
}

export function StructuredSubparts({
  subparts,
  en,
  print = false,
}: {
  subparts: FixtureSubpart[]
  en: boolean
  print?: boolean
}) {
  return (
    <ol className="mb-4 space-y-3">
      {subparts.map((part) => (
        <li key={part.id} className="rounded-lg border border-line p-3">
          <p className="text-sm text-ink">
            {en ? part.promptEn : part.promptZh}{' '}
            <span className="text-ink-muted">{en ? `(${part.marks} marks)` : `（${part.marks} 分）`}</span>
          </p>
          <div
            className="mt-2 rounded-md border border-dashed border-line bg-surface"
            style={{ minHeight: `${Math.max(48, part.marks * (print ? 28 : 36))}px` }}
            aria-hidden={print ? undefined : true}
          />
        </li>
      ))}
    </ol>
  )
}

export default function WrittenFormSupport({
  question,
  material,
  subparts,
  submitted,
  wordGuidanceZh,
  wordGuidanceEn,
  planningZh,
  planningEn,
  criteriaZh,
  criteriaEn,
}: {
  question: { id?: string; blueprint?: unknown }
  material?: FixtureMaterial
  subparts?: FixtureSubpart[]
  submitted: boolean
  wordGuidanceZh?: string
  wordGuidanceEn?: string
  planningZh?: string
  planningEn?: string
  criteriaZh?: string
  criteriaEn?: string
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const blueprint = readBlueprint(question)
  const pub = toPublicBlueprint(question)
  if (!blueprint || !pub) return null
  const fixture = WRITTEN_FORM_FIXTURES.find((item) => item.question.id === question.id)
  material = material ?? fixture?.material
  subparts = subparts ?? fixture?.subparts
  wordGuidanceZh = wordGuidanceZh ?? fixture?.wordGuidanceZh
  wordGuidanceEn = wordGuidanceEn ?? fixture?.wordGuidanceEn
  planningZh = planningZh ?? fixture?.planningZh
  planningEn = planningEn ?? fixture?.planningEn
  criteriaZh = criteriaZh ?? fixture?.criteriaZh
  criteriaEn = criteriaEn ?? fixture?.criteriaEn

  const showMaterial = Boolean(material) && (MATERIAL_FORMS.includes(pub.task_form) || pub.material_dependency === 'figure_required')
  const essayLike = pub.task_form === 'essay' || pub.task_form === 'writing' || pub.task_form === 'unseen_text_analysis'
  const stepsLike = pub.task_form === 'proof' || pub.task_form === 'full_working'

  return (
    <div className="written-form-support mb-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <TaskFormBadge form={pub.task_form} en={en} />
      </div>
      <ConceptDiagnosisLabel show={pub.concept_diagnosis_only} en={en} />
      {showMaterial && material ? <MaterialPanel material={material} en={en} /> : null}
      {pub.material_dependency === 'figure_required' && !material ? (
        <p className="mb-3 text-sm text-ink-soft" role="status">
          {en ? 'This item needs a figure. The figure or alt text is missing.' : '此題需要附圖。附圖或替代文字尚未提供。'}
        </p>
      ) : null}
      {subparts && subparts.length > 0 ? <StructuredSubparts subparts={subparts} en={en} /> : null}
      {stepsLike ? (
        <p className="mb-3 text-sm text-ink-soft">
          {en
            ? 'Write each step in order. This is not a multiple-choice item.'
            : '請按次序寫出每一步。這不是選擇題。'}
        </p>
      ) : null}
      {essayLike ? (
        <div className="mb-3 space-y-2">
          {(en ? wordGuidanceEn : wordGuidanceZh) ? (
            <p className="text-sm text-ink-soft">{en ? wordGuidanceEn : wordGuidanceZh}</p>
          ) : pub.suggested_time_seconds ? (
            <p className="text-sm text-ink-soft">
              {en
                ? `Suggested time: about ${Math.round(pub.suggested_time_seconds / 60)} minutes.`
                : `建議用時約 ${Math.round(pub.suggested_time_seconds / 60)} 分鐘。`}
            </p>
          ) : null}
          <label className="block text-sm text-ink">
            <span className="mb-1 block">{en ? 'Planning space' : '構思位置'}</span>
            <textarea
              className="min-h-20 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm"
              placeholder={en ? planningEn : planningZh}
            />
          </label>
        </div>
      ) : null}
      {submitted && essayLike && (en ? criteriaEn : criteriaZh) ? (
        <p className="mb-3 rounded-lg border border-line bg-surface-sunken p-3 text-sm text-ink-soft">
          {en ? criteriaEn : criteriaZh}
        </p>
      ) : null}
    </div>
  )
}
