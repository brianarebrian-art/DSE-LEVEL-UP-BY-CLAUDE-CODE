'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

/**
 * 編輯文章英文摘要（2026-12-12 雙語審計）：/dse-maths 等 SEO 文章
 * 正文係中文編輯內容，未有英文全譯。英文介面之下先出呢個摘要，
 * 講明文章講乜、邊度有雙語筆記同練習，唔好令睇唔明中文嘅學生
 * 以為成頁同佢無關。中文介面唔顯示。
 */
export default function EditorialEnglishSummary({
  title,
  summary,
  notesHref,
  practiceHref,
}: {
  title: string
  summary: string
  notesHref: string
  practiceHref: string
}) {
  const { locale } = useLocale()
  if (locale !== 'en') return null
  return (
    <section lang="en" aria-label="English summary" className="mx-auto max-w-5xl px-4 pt-6">
      <div className="rounded-2xl border border-line bg-surface-raised p-5">
        <h2 className="text-lg font-medium text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{summary}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The full article below is currently in Chinese. The topic notes and practice questions linked here are available in English — switch the interface language and they follow.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={notesHref} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">Read the topic notes</Link>
          <Link href={practiceHref} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">Practise this topic</Link>
        </div>
      </div>
    </section>
  )
}
