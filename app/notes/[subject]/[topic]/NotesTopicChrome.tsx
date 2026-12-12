'use client'

import { useLocale } from '@/lib/i18n'

type Sibling = { topicId: string; titleZh: string; titleEn: string }

/**
 * 課題筆記頁頭＋同科其他課題（2026-12-12 雙語審計）：原本 server
 * component 中英並列，英文標題仲夾中文科目名。改為跟 locale 只顯示
 * 一種語言；筆記正文仍由 NotesSubjectClient 按 locale 顯示。
 */
export function NotesTopicHeader({
  titleZh,
  titleEn,
  conceptZh,
  conceptEn,
}: {
  titleZh: string
  titleEn: string
  conceptZh: string
  conceptEn: string
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <header className="no-print mx-auto max-w-4xl px-4 pt-8">
      <h1>{en ? `${titleEn} revision notes` : `${titleZh}自學筆記`}</h1>
      <p className="mt-2 text-sm leading-relaxed" lang={en ? 'en' : 'zh-Hant'}>{en ? conceptEn : conceptZh}</p>
    </header>
  )
}

export function NotesTopicSiblings({
  subject,
  nameZh,
  nameEn,
  siblings,
}: {
  subject: string
  nameZh: string
  nameEn: string
  siblings: Sibling[]
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  if (siblings.length === 0) return null
  return (
    <nav className="no-print mx-auto max-w-4xl px-4 pb-10" aria-labelledby="related-notes-heading">
      <h2 id="related-notes-heading" className="font-serif text-xl font-semibold text-ink">
        {en ? `More ${nameEn} notes` : `同科其他課題筆記`}
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {siblings.map((n) => (
          <li key={n.topicId}>
            <a href={`/notes/${subject}/${n.topicId}`} className="flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink transition-colors hover:border-brand/50 hover:text-brand">
              {en ? n.titleEn : n.titleZh}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
