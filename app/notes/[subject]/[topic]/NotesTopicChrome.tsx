'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Check, X } from 'lucide-react'
import type { NoteTopicNav } from '@/lib/notes/topicOrder'

export interface NoteSectionLink {
  id: string
  label: string
}

/**
 * 課題抽屜（2026-12-14 詳情大改）：以前 43 個課題掣排喺正文前，
 * 手機第一版見唔到正文。而家收埋做抽屜，次序同上下課題共用
 * orderedNoteTopics，目前課題高亮兼自動捲到可見位置。
 */
export function NotesTopicDrawer({
  open,
  onClose,
  subjectId,
  subjectName,
  topics,
  currentId,
  en,
}: {
  open: boolean
  onClose: () => void
  subjectId: string
  subjectName: string
  topics: NoteTopicNav[]
  currentId: string
  en: boolean
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const currentRef = useRef<HTMLLIElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    currentRef.current?.scrollIntoView({ block: 'center' })
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="no-print fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={en ? `${subjectName} topics` : `${subjectName}課題`}>
      <button
        type="button"
        aria-label={en ? 'Close topic list' : '關閉課題清單'}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/45"
      />
      <div className="absolute inset-y-0 left-0 flex w-[86vw] max-w-sm flex-col border-r border-line bg-surface-raised">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="min-w-0">
            <span className="block line-clamp-2 break-words font-serif text-lg font-bold text-ink">{subjectName}</span>
            <span className="block text-xs text-ink-muted">
              {en ? `${topics.length} topics with notes` : `${topics.length} 個課題有筆記`}
            </span>
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={en ? 'Close' : '關閉'}
            className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-line text-ink transition-transform duration-150 active:scale-95 motion-reduce:transition-none"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-2" aria-label={en ? 'Topics' : '課題'}>
          <ol>
            {topics.map((t, i) => {
              const current = t.id === currentId
              return (
                <li key={t.id} ref={current ? currentRef : undefined}>
                  <Link
                    href={`/notes/${subjectId}/${t.id}`}
                    aria-current={current ? 'page' : undefined}
                    onClick={onClose}
                    className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 motion-reduce:transition-none ${
                      current
                        ? 'bg-brand-soft font-semibold text-brand'
                        : 'text-ink-soft hover:bg-surface-sunken hover:text-ink'
                    }`}
                  >
                    <span className={`w-6 shrink-0 text-xs tabular-nums ${current ? 'text-brand' : 'text-ink-muted'}`}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">{en ? t.en : t.zh}</span>
                    {current ? <Check size={16} className="shrink-0" aria-hidden="true" /> : null}
                  </Link>
                </li>
              )
            })}
          </ol>
        </nav>
        <div className="border-t border-line px-4 py-3">
          <Link
            href={`/notes/${subjectId}`}
            onClick={onClose}
            className="inline-flex min-h-11 items-center text-sm font-medium text-brand hover:underline"
          >
            {en ? `All ${subjectName} notes` : `${subjectName}全部筆記`}
          </Link>
        </div>
      </div>
    </div>
  )
}

/**
 * 常駐目錄：八節齊全，手機橫捲 chips、桌面左欄直列。
 * 頂邊係閱讀進度條，唔再另外佔位。
 */
export function NotesToc({
  sections,
  activeId,
  progress,
  en,
}: {
  sections: NoteSectionLink[]
  activeId: string
  progress: number
  en: boolean
}) {
  const pct = Math.round(progress * 100)
  return (
    <nav
      aria-label={en ? 'On this page' : '本頁目錄'}
      className="no-print sticky top-16 z-30 -mx-4 border-b border-line bg-surface/95 px-4 backdrop-blur lg:mx-0 lg:border-b-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
    >
      <div
        className="absolute inset-x-0 top-0 h-0.5 bg-line lg:hidden"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={en ? 'Reading progress' : '閱讀進度'}
      >
        <div
          className="h-full bg-brand transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center gap-1 overflow-x-auto py-1.5 [scrollbar-width:none] lg:flex-col lg:items-stretch lg:overflow-visible lg:py-0">
        <p className="hidden px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted lg:block">
          {en ? 'On this page' : '本頁目錄'}
          <span className="ml-2 tabular-nums text-brand">{pct}%</span>
        </p>
        {sections.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={activeId === s.id ? 'true' : undefined}
            className={`inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm transition-colors duration-150 motion-reduce:transition-none lg:rounded-lg ${
              activeId === s.id
                ? 'bg-brand-soft font-semibold text-brand'
                : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
            }`}
          >
            <span className="text-xs tabular-nums opacity-70">{i + 1}</span>
            {s.label}
          </a>
        ))}
      </div>
      <div
        className="mt-3 hidden h-1 overflow-hidden rounded-full bg-line lg:block"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={en ? 'Reading progress' : '閱讀進度'}
      >
        <div
          className="h-full bg-brand transition-[width] duration-150 motion-reduce:transition-none"
          style={{ width: `${pct}%` }}
        />
      </div>
    </nav>
  )
}
