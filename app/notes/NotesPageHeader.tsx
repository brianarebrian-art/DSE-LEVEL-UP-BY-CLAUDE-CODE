'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

/**
 * 筆記總覽頁頭（2026-12-14 大改）：壓縮高度，手機第一版即見科目。
 * 標題大而粗、單一深綠主色、無裝飾橫線同陰影；入口改平實文字連結。
 * 覆蓋數字仍由 server 即時計好傳入，計唔到就唔顯示。
 */
export default function NotesPageHeader({ coverage }: { coverage: { subjects: number; notes: number } | null }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <header className="mx-auto max-w-4xl px-4 pt-6 sm:pt-10">
      <h1 className="font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
        {en ? 'Subject notes' : '學科筆記'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
        {en
          ? 'Read topic notes by subject: core concepts, must-know points, exam technique and common traps. Basic features are free, with no ads; these notes are not official HKEAA material.'
          : '按學科與課題閱讀自學筆記：核心概念、必記要點、考試技巧同常見陷阱。基本功能免費，冇廣告；筆記並非考評局官方材料。'}
      </p>
      {coverage && coverage.notes > 0 && (
        <p className="mt-1.5 text-sm font-medium text-brand">
          {en
            ? `${coverage.notes} topic notes across ${coverage.subjects} subjects`
            : `${coverage.subjects} 科 · ${coverage.notes} 份課題筆記`}
        </p>
      )}
      <nav className="mt-1 flex flex-wrap gap-x-5" aria-label={en ? 'Notes shortcuts' : '筆記入口'}>
        <a href="#concept-search" className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 transition-colors duration-150 hover:underline motion-reduce:transition-none">
          {en ? 'Look up a concept' : '查概念'}
        </a>
        <Link href="/subjects" className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 transition-colors duration-150 hover:underline motion-reduce:transition-none">
          {en ? 'Choose a subject to practise' : '揀科目練習'}
        </Link>
      </nav>
    </header>
  )
}
