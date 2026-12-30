'use client'

import { useMemo, useState } from 'react'
import TextQuestionCard from '@/components/TextQuestionCard'
import LongQuestionCard from '@/components/LongQuestionCard'
import { ConceptDiagnosisLabel, StructuredSubparts } from '@/components/gap-repair/WrittenFormSupport'
import ExtraTimeControl from '@/components/gap-repair/ExtraTimeControl'
import { useLocale } from '@/lib/i18n'
import {
  CONCEPT_DIAGNOSIS_FIXTURE,
  WRITTEN_FORM_FIXTURES,
} from '@/lib/gap-repair/practice-fixtures'
import { TASK_FORM_LABELS } from '@/lib/gap-repair/taxonomy'

export default function GapRepairPreviewClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [active, setActive] = useState(WRITTEN_FORM_FIXTURES[0]?.id ?? '')
  const fixture = useMemo(
    () => WRITTEN_FORM_FIXTURES.find((item) => item.id === active) ?? WRITTEN_FORM_FIXTURES[0],
    [active],
  )

  return (
    <div className="min-h-screen bg-surface px-4 py-8 text-ink">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <h1 className="text-2xl font-medium">{en ? 'Form preview' : '題型預覽'}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {en
              ? 'Original fixture items for local review. They are not live bank questions and not examination papers. Guests may practise 1 set of 10 questions per day; signed-in practice has no daily cap.'
              : '本機覆核用的原創示範題。不是正式題庫，也不是考卷。訪客每日可以做 1 節 10 題練習，登入後無限練習。'}
          </p>
        </header>

        <ExtraTimeControl />

        <div className="flex flex-wrap gap-2" role="tablist" aria-label={en ? 'Fixture forms' : '示範題型'}>
          {WRITTEN_FORM_FIXTURES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === fixture.id}
              className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm ${
                item.id === fixture.id ? 'border-accent bg-accent/10' : 'border-line'
              }`}
              onClick={() => setActive(item.id)}
            >
              {en ? TASK_FORM_LABELS[item.taskForm].en : TASK_FORM_LABELS[item.taskForm].zh}
              {item.material?.kind === 'figure' ? (en ? ' · figure' : ' · 附圖') : ''}
            </button>
          ))}
        </div>

        {fixture ? (
          <section aria-live="polite">
            {fixture.question.type === 'text' ? (
              <TextQuestionCard q={fixture.question} />
            ) : fixture.question.type === 'long' ? (
              <LongQuestionCard q={fixture.question} />
            ) : null}
          </section>
        ) : null}

        <section className="rounded-2xl border border-line bg-surface-raised p-4">
          <h2 className="mb-2 text-lg font-medium">{en ? 'Concept diagnosis fixture' : '概念診斷示範'}</h2>
          <ConceptDiagnosisLabel show en={en} />
          <p className="text-sm text-ink-soft">
            {en ? CONCEPT_DIAGNOSIS_FIXTURE.contentEn : CONCEPT_DIAGNOSIS_FIXTURE.content}
          </p>
        </section>

        <section className="print-fixture rounded-2xl border border-line p-4">
          <h2 className="mb-2 text-lg font-medium">{en ? 'Print answer space' : '列印作答空間'}</h2>
          <p className="mb-3 text-sm text-ink-muted">
            {en
              ? 'Structured parts keep answer space proportional to marks. Original DSE Level Up mock material, not an HKEAA paper.'
              : '結構題按分數分配作答空間。DSE Level Up 原創模擬材料，不是考評局試卷。'}
          </p>
          {WRITTEN_FORM_FIXTURES.find((item) => item.taskForm === 'structured')?.subparts ? (
            <StructuredSubparts
              subparts={WRITTEN_FORM_FIXTURES.find((item) => item.taskForm === 'structured')!.subparts!}
              en={en}
              print
            />
          ) : null}
        </section>
      </div>
    </div>
  )
}
