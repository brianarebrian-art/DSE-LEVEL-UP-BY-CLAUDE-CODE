'use client'

import Link from 'next/link'
import { CalendarCheck, ArrowRight } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 非個人化入口：唔按最弱課題排程，唔俾今日任務。學生自己揀科目同課題。
// 保留組件名同 dashboard 位置，避免大改版面；內容只係一般入口。
export default function DailyPlan() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="bg-surface-raised border border-gold/20 rounded-2xl p-6 mb-10">
      <div className="flex items-center gap-2.5 mb-1">
        <CalendarCheck size={18} className="text-gold shrink-0" aria-hidden />
        <h3 className="text-lg font-medium text-ink">
          {en ? 'Choose what to practise' : '自己揀課題練習'}
        </h3>
      </div>
      <p className="text-sm text-ink-muted mb-4">
        {en
          ? 'No personalised plan and no set tasks. Pick a subject and topic yourself, and practise at your own pace.'
          : '冇個人化計劃，亦冇指定任務。你自己揀科目同課題，按自己步伐練習。'}
      </p>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/subjects"
          className="inline-flex min-h-11 items-center gap-2 text-sm bg-accent-strong hover:bg-accent-hover text-on-accent font-medium px-4 py-2 rounded-xl transition-colors"
        >
          {en ? 'Pick a subject' : '揀一科開始'} <ArrowRight size={15} aria-hidden />
        </Link>
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center gap-2 text-sm border border-line text-ink font-medium px-4 py-2 rounded-xl transition-colors"
        >
          {en ? 'Read notes first' : '先睇筆記'}
        </Link>
      </div>
    </div>
  )
}
