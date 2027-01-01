'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import { loadAttempts } from '@/lib/progress'
import { loadActiveSession } from '@/lib/sessionResume'
import { getSubject } from '@/data/subjects'
import { resolveNextStep, type NextStep } from '@/lib/nextStep'
import { trackAggregateEvent } from '@/lib/attribution'
import { isNotTonight } from '@/lib/notTonight'

/** Dashboard 頂部：今日一件事（Phase 1）。讀本機進度，唔寫新儲存。 */
export default function NextStepCard({ className = '' }: { className?: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [step, setStep] = useState<NextStep | null>(null)

  useEffect(() => {
    if (isNotTonight()) return
    setStep(resolveNextStep(loadActiveSession(), loadAttempts(), (id) => !!getSubject(id)?.isActive))
  }, [])

  if (!step) return null

  const subject = step.kind !== 'pick' && step.subjectId ? getSubject(step.subjectId) : null
  const name = subject ? (en ? subject.shortEn : subject.short) : null

  let title: string
  let sub: string
  if (step.kind === 'resume' && name) {
    title = en ? `Continue ${name}` : `繼續 ${name}`
    sub = en
      ? `${step.done}/${step.total} done — finish this set when you can.`
      : `做咗 ${step.done}/${step.total} 題 —— 得閒就完成呢一節。`
  } else if (step.kind === 'again' && name) {
    title = en ? `Practise ${name}` : `練 ${name}`
    sub = en ? 'One short set in the subject you used last.' : '用上次嗰科，再開一節短練習。'
  } else {
    title = en ? 'Pick a subject' : '揀一科開始'
    sub = en ? 'Choose a subject, then start about 10 questions.' : '揀一科，然後開始約 10 題。'
  }

  return (
    <div className={`rounded-2xl border border-accent/25 bg-surface-raised p-4 text-left ${className}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-accent">
        {en ? 'Today’s one step' : '今日一件事'}
      </p>
      <p className="mt-1 text-base font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{sub}</p>
      <Link
        href={step.href}
        onClick={() =>
          trackAggregateEvent('practice_start_click', {
            placement: 'dashboard_next',
            ...(step.kind !== 'pick' ? { subject: step.subjectId } : {}),
          })
        }
        className="btn-primary mt-3 inline-flex min-h-12 items-center gap-2"
      >
        {en ? 'Go' : '開始'} <ArrowRight size={16} aria-hidden />
      </Link>
    </div>
  )
}
