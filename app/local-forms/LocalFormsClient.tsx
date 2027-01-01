'use client'

import { useMemo, useState } from 'react'
import HotlineCard from '@/components/HotlineCard'
import BlueprintGate from '@/components/forms/BlueprintGate'
import CoverageCard from '@/components/forms/CoverageCard'
import ElectiveMatrix from '@/components/forms/ElectiveMatrix'
import NonWrittenShell from '@/components/forms/NonWrittenShell'
import TaskFormPractice from '@/components/forms/TaskFormPractice'
import TaskFormPrint from '@/components/forms/TaskFormPrint'
import { canRenderToStudentPreview, missingBlueprintFields, type BlueprintDraft } from '@/lib/forms/blueprint'
import { COVERAGE_FIXTURES } from '@/lib/forms/coverage'
import { FORM_FIXTURES, type FormFixture } from '@/lib/forms/fixtures'
import { WRITTEN_PREVIEW_FORMS, type TaskForm } from '@/lib/forms/taxonomy'
import { useLocale } from '@/lib/i18n'

export default function LocalFormsClient({
  shells,
}: {
  shells: { listening: boolean; speaking: boolean; sbaSupport: boolean; practical: boolean }
}) {
  const { locale, setLocale } = useLocale()
  const en = locale === 'en'
  const [form, setForm] = useState<TaskForm>('data-response')
  const [mode, setMode] = useState<'practice' | 'print'>('practice')
  const item = useMemo(() => FORM_FIXTURES.find((row) => row.taxonomy.taskForm === form), [form])
  const draft = item ? fixtureBlueprint(item) : null
  const blocked = draft ? !canRenderToStudentPreview(draft) : false

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-4xl overflow-x-hidden px-4 py-6 text-ink [overflow-wrap:anywhere]"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <p className="rounded-lg border border-line-strong bg-surface-sunken px-3 py-2 text-sm font-medium">
        {en ? 'FIXTURE preview. Not live questions. Not an HKEAA paper.' : 'FIXTURE 預覽。不是 live 題目，也不是考評局試卷。'}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold">{en ? 'Local form preview' : '本地題型預覽'}</h1>
        <div className="flex gap-2">
          <button type="button" className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" aria-pressed={!en} onClick={() => setLocale('zh')}>
            {!en ? '中文，已選' : '中文'}
          </button>
          <button type="button" className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" aria-pressed={en} onClick={() => setLocale('en')}>
            {en ? 'English, selected' : 'English'}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={en ? 'Task form' : '題型'}>
        {WRITTEN_PREVIEW_FORMS.map((value) => (
          <button
            key={value}
            type="button"
            className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            aria-pressed={form === value}
            onClick={() => setForm(value)}
          >
            {form === value ? (en ? `${value}, selected` : `${value}，已選`) : value}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={en ? 'Preview mode' : '預覽模式'}>
        <button type="button" className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>
          {mode === 'practice' ? (en ? 'Practice, selected' : '練習，已選') : en ? 'Practice' : '練習'}
        </button>
        <button type="button" className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" aria-pressed={mode === 'print'} onClick={() => setMode('print')}>
          {mode === 'print' ? (en ? 'Print, selected' : '列印，已選') : en ? 'Print' : '列印'}
        </button>
      </div>

      <div className="mt-6">
        {item && blocked && draft && (
          <p className="rounded-lg border border-line-strong p-3 text-sm">
            {en ? 'Blocked from student preview. Missing fields: ' : '不能進入學生預覽。缺少欄位：'}
            {missingBlueprintFields(draft).join(', ')}
          </p>
        )}
        {item && !blocked && (mode === 'practice' ? <TaskFormPractice key={item.id} item={item} en={en} /> : <TaskFormPrint key={item.id} item={item} en={en} />)}
      </div>

      <section className="mt-8 space-y-4" aria-labelledby="coverage-heading">
        <h2 id="coverage-heading" className="text-base font-semibold">
          {en ? 'Coverage cards' : '覆蓋卡'}
        </h2>
        {COVERAGE_FIXTURES.map((card) => (
          <CoverageCard key={card.subject} card={card} en={en} />
        ))}
      </section>

      <div className="mt-8">
        <ElectiveMatrix en={en} />
      </div>

      <section className="mt-8" aria-labelledby="shell-status-heading">
        <h2 id="shell-status-heading" className="text-base font-semibold">
          {en ? 'Non-written shells' : '非書寫殼'}
        </h2>
        <ul className="mt-2 space-y-1 text-sm">
          <li>{en ? `Listening: ${shells.listening ? 'open locally' : 'closed'}` : `聆聽：${shells.listening ? '本地已開' : '關閉'}`}</li>
          <li>{en ? `Speaking: ${shells.speaking ? 'open locally' : 'closed'}` : `說話：${shells.speaking ? '本地已開' : '關閉'}`}</li>
          <li>{en ? `SBA support: ${shells.sbaSupport ? 'open locally' : 'closed'}` : `校本評核支援：${shells.sbaSupport ? '本地已開' : '關閉'}`}</li>
          <li>{en ? `Practical: ${shells.practical ? 'open locally' : 'closed'}` : `實習：${shells.practical ? '本地已開' : '關閉'}`}</li>
        </ul>
        <div className="mt-4 space-y-3">
          {shells.listening && <NonWrittenShell kind="listening" en={en} />}
          {shells.speaking && <NonWrittenShell kind="speaking" en={en} />}
          {shells.sbaSupport && <NonWrittenShell kind="sba-support" en={en} />}
          {shells.practical && <NonWrittenShell kind="practical" en={en} />}
        </div>
      </section>
      <div className="mt-8">
        <BlueprintGate en={en} />
      </div>
      <div className="mt-8">
        <HotlineCard />
      </div>
    </div>
  )
}

function fixtureBlueprint(item: FormFixture): BlueprintDraft {
  return {
    id: item.id,
    component: item.taxonomy.component,
    taskForm: item.taxonomy.taskForm,
    materialType: item.taxonomy.materialType,
    pathKind: item.taxonomy.pathKind,
    marks: item.taxonomy.marks,
    timeMinutes: item.taxonomy.timeMinutes,
    year: item.taxonomy.year,
    subject: item.subject,
    stemZh: item.stemZh,
    stemEn: item.stemEn,
  }
}
