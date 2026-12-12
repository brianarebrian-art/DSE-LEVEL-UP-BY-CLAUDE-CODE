'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

/**
 * 筆記總覽頁頭（2026-12-12 雙語審計）：原本寫死中文喺 server
 * page.tsx，英文介面之下標題段落同入口掣仍然中文。搬入 client
 * component 跟 locale；覆蓋數字仍由 server 即時計好傳入。
 */
export default function NotesPageHeader({ coverage }: { coverage: { subjects: number; notes: number } | null }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <header className="mx-auto max-w-4xl px-4 pt-8">
      <h1 className="font-serif text-3xl font-semibold text-ink">{en ? 'Subject revision notes' : '學科筆記'}</h1>
      <div className="mt-2 h-1 w-14 rounded bg-brand" aria-hidden="true" />
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
        {en
          ? 'Browse self-study notes by subject and topic: core concepts, must-know points, exam technique and common traps. Your practice record is shown only on your device. Basic features are free, with no ads; these notes are not official HKEAA material.'
          : '按學科與課題瀏覽自學筆記：核心概念、必記要點、考試技巧同常見陷阱；個人練習紀錄只會在你的裝置上顯示。基本功能免費，冇廣告；筆記並非考評局官方材料。'}
      </p>
      {coverage && coverage.notes > 0 && (
        <p className="mt-2 text-sm text-ink-muted">
          {en
            ? `${coverage.notes} topic notes across ${coverage.subjects} subjects are ready to read; topics without notes yet are labelled as such, never filled with other content.`
            : `現有 ${coverage.subjects} 科、${coverage.notes} 份課題筆記可閱讀；未有筆記嘅課題會如實標示，唔會用其他內容填。`}
        </p>
      )}
      <nav className="mt-4 flex flex-wrap gap-2" aria-label={en ? 'Notes shortcuts' : '筆記入口'}>
        <a href="#concept-search" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">{en ? 'Look up a concept' : '查概念'}</a>
        <Link href="/subjects" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">{en ? 'Choose a subject to practise' : '揀科目練習'}</Link>
      </nav>
    </header>
  )
}
