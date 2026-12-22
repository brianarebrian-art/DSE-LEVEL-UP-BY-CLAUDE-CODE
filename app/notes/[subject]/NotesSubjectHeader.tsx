'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import { notesSubjectHeadline } from '@/lib/notes/noteHeadline'

/**
 * 科目筆記頁頭（2026-12-14 大改）：只留返回、標題同簡介。
 * 課題入口得返一套，喺 NotesSubjectIndex；舊版頁頭課題清單加
 * NotesSubjectClient 課題掣係兩套入口，次序仲唔一致，已移除。
 * 正文閱讀、工具列同上下課題喺詳情頁 /notes/[subject]/[topic]。
 */
export default function NotesSubjectHeader({
  nameZh,
  nameEn,
  noteCount,
}: {
  nameZh: string
  nameEn: string
  noteCount: number
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <header className="mx-auto max-w-4xl px-4 pt-6 sm:pt-10">
      <Link
        href="/notes"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-brand underline-offset-4 transition-colors duration-150 hover:underline motion-reduce:transition-none"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        {en ? 'All subject notes' : '所有科目筆記'}
      </Link>
      <h1 className="mt-1 font-serif text-4xl font-bold leading-tight text-ink sm:text-5xl">
        {en ? `${nameEn} notes` : notesSubjectHeadline(nameZh)}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
        {en
          ? `Topic-by-topic revision notes for ${nameEn}: key points and common traps, kept separate from the live published question bank. Open a topic to read it, or print and save it as PDF; only the note body prints.`
          : `按課題整理${nameZh}的重點與常見陷阱，筆記內容與即時公開題庫分開呈現。打開課題即可閱讀，或列印／儲存 PDF，只印筆記正文。`}
      </p>
      {noteCount > 0 && (
        <p className="mt-1.5 text-sm font-medium text-brand">
          {en ? `${noteCount} topic notes to read` : `${noteCount} 份課題筆記可閱讀`}
        </p>
      )}
    </header>
  )
}
