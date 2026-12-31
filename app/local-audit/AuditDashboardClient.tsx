'use client'

import { useMemo, useState } from 'react'
import HotlineCard from '@/components/HotlineCard'
import { useLocale } from '@/lib/i18n'
import type { DashboardModel } from '@/lib/audit/progress'

export default function AuditDashboardClient({ model }: { model: DashboardModel }) {
  const { locale, setLocale } = useLocale()
  const en = locale === 'en'
  const [selected, setSelected] = useState(model.subjects[0]?.subject ?? '')
  const current = useMemo(
    () => model.subjects.find((row) => row.subject === selected) ?? model.subjects[0],
    [model.subjects, selected],
  )

  return (
    <div
      className="mx-auto min-h-dvh w-full max-w-6xl overflow-x-hidden px-4 py-6 text-ink [overflow-wrap:anywhere]"
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1rem, env(safe-area-inset-left))',
        paddingRight: 'max(1rem, env(safe-area-inset-right))',
      }}
    >
      <p className="rounded-lg border border-line-strong bg-surface-sunken px-3 py-2 text-sm font-medium">
        {en ? 'FIXTURE data. Not live student records. Not a live question bank.' : 'FIXTURE 資料。不是真實學生紀錄，也不是 live 題庫。'}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold">
          {en ? 'Local audit progress' : '本地審核進度'}
        </h1>
        <div className="flex gap-2" role="group" aria-label={en ? 'Interface language' : '介面語言'}>
          <button
            type="button"
            className="min-h-11 min-w-11 rounded-lg border border-line-strong px-3 text-sm"
            aria-pressed={!en}
            onClick={() => setLocale('zh')}
          >
            {!en ? '中文，已選' : '中文'}
          </button>
          <button
            type="button"
            className="min-h-11 min-w-11 rounded-lg border border-line-strong px-3 text-sm"
            aria-pressed={en}
            onClick={() => setLocale('en')}
          >
            {en ? 'English, selected' : 'English'}
          </button>
        </div>
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        {en
          ? 'A subject is complete only when P0, P1, P2, and unverified counts are all zero, every question has a final decision, duplicates are zero, coverage gaps are zero, and totals reconcile.'
          : '一科只有在 P0、P1、P2、unverified 全部為零、每題都有最終決定、重複為零、覆蓋缺口為零、而且總數對帳成功時，才可標為完成。'}
      </p>
      <p className="mt-2 text-sm">
        {model.overallComplete
          ? en
            ? 'Overall status: complete'
            : '整體狀態：完成'
          : en
            ? 'Overall status: not complete'
            : '整體狀態：未完成'}
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-[16rem_1fr]">
        <nav aria-label={en ? 'Subjects' : '科目'}>
          <h2 className="text-base font-semibold">{en ? 'Subjects' : '科目'}</h2>
          <ul className="mt-2 space-y-2">
            {model.subjects.map((row) => {
              const isSelected = row.subject === current?.subject
              return (
                <li key={row.subject}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-between rounded-lg border border-line-strong px-3 text-left text-sm"
                    aria-pressed={isSelected}
                    onClick={() => setSelected(row.subject)}
                  >
                    <span>{row.subject}</span>
                    <span>
                      {isSelected ? (en ? 'Selected. ' : '已選。') : ''}
                      {row.complete ? (en ? 'Complete' : '完成') : en ? 'Not complete' : '未完成'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {current && (
          <section aria-labelledby="subject-progress-heading">
            <h2 id="subject-progress-heading" className="text-base font-semibold">
              {en ? `Progress for ${current.subject}` : `${current.subject} 進度`}
            </h2>
            <p className="mt-2 text-sm">
              {current.complete ? (en ? 'Status: complete' : '狀態：完成') : en ? 'Status: not complete' : '狀態：未完成'}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 desk:grid-cols-4">
              <Stat label={en ? 'Before' : '審核前'} value={current.decisions.before} />
              <Stat label={en ? 'Retain' : '保留'} value={current.decisions.retain} />
              <Stat label={en ? 'Revise' : '修訂'} value={current.decisions.revise} />
              <Stat label={en ? 'Replace' : '取代'} value={current.decisions.replace} />
              <Stat label={en ? 'Remove' : '刪除'} value={current.decisions.remove} />
              <Stat label="P0" value={current.p0} />
              <Stat label="P1" value={current.p1} />
              <Stat label="P2" value={current.p2} />
              <Stat label={en ? 'Unverified' : '未核實'} value={current.unverified} />
              <Stat label={en ? 'Duplicates' : '重複'} value={current.duplicates} />
              <Stat label={en ? 'Coverage gaps' : '覆蓋缺口'} value={current.coverageGaps} />
            </dl>
            <h3 className="mt-6 text-sm font-semibold">{en ? 'Unverified list' : '未核實清單'}</h3>
            {current.unverifiedIds.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">{en ? 'None in this FIXTURE subject.' : '此 FIXTURE 科目沒有未核實項目。'}</p>
            ) : (
              <ul className="mt-2 list-disc pl-5 text-sm">
                {current.unverifiedIds.map((id) => (
                  <li key={id}>{id}</li>
                ))}
              </ul>
            )}
            <h3 className="mt-6 text-sm font-semibold">{en ? 'Coverage gaps' : '覆蓋缺口'}</h3>
            {current.coverageGapIds.length === 0 ? (
              <p className="mt-2 text-sm text-ink-soft">{en ? 'None in this FIXTURE subject.' : '此 FIXTURE 科目沒有覆蓋缺口。'}</p>
            ) : (
              <ul className="mt-2 list-disc pl-5 text-sm">
                {current.coverageGapIds.map((id) => (
                  <li key={id}>{id}</li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
      <div className="mt-8">
        <HotlineCard />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line bg-surface-raised p-3">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  )
}
