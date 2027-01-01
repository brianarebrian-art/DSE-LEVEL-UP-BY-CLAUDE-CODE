'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Search } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { topicInventory } from '@/app/subjects/liveInventory'
import type { NoteTopicEntry } from '@/lib/notes/topicIndex'

/**
 * 科目頁唯一課題入口（2026-12-14 大改）。
 * 清單由 server 用 lib/notes/topicIndex.dedupeNoteTopics 砌好傳入，
 * 次序同詳情頁上下課題一致（目錄次序 → 筆記獨有課題），同名重複已合併。
 * 呢度只補即時題數（次要資訊）同課題搜尋；題數未到／攞唔到就如實講，
 * 唔寫死、唔扮 0。冇筆記嘅課題唔列入閱讀清單，數量喺頁尾如實交代。
 */
export default function NotesSubjectIndex({
  subject,
  nameZh,
  nameEn,
  topics,
  topicsWithoutNotes,
}: {
  subject: string
  nameZh: string
  nameEn: string
  topics: NoteTopicEntry[]
  topicsWithoutNotes: number
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
  const counts = useLiveBankCounts()
  const router = useRouter()
  const [query, setQuery] = useState('')

  // 舊深連結 /notes/[subject]?topic=xxx 照去返該課題詳情，
  // 唔好跌返索引要學生再搵一次。只認清單入面真係有筆記嘅課題。
  useEffect(() => {
    const topic = new URLSearchParams(window.location.search).get('topic')
    if (topic && topics.some((t) => t.id === topic)) {
      router.replace(`/notes/${subject}/${topic}`)
    }
  }, [router, subject, topics])

  const q = query.trim().toLowerCase()
  const visible = useMemo(
    () => (q ? topics.filter((t) => `${t.zh} ${t.en ?? ''}`.toLowerCase().includes(q)) : topics),
    [topics, q],
  )

  return (
    <div className="mx-auto max-w-4xl px-4 pb-14 pt-4">
      {topics.length > 12 && (
        <label className="no-print mb-2 flex min-h-[48px] items-center gap-2 rounded-[10px] border border-line bg-surface-raised px-3 focus-within:border-brand">
          <Search size={16} className="shrink-0 text-ink-muted" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('搜尋課題…', 'Search topics…')}
            aria-label={tr('搜尋課題', 'Search topics')}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
      )}

      {topics.length === 0 ? (
        <p className="border-y border-line py-10 text-sm leading-relaxed text-ink-muted">
          {en
            ? 'Notes for this subject are in preparation; there are no topics to read yet, and no other subject’s content is used as a substitute.'
            : '呢科筆記籌備中，暫時未有可閱讀課題；唔會用其他科目內容代替。'}
        </p>
      ) : (
        <ol className="grid sm:grid-cols-2 sm:gap-x-8">
          {visible.map((t) => {
            const inventory = topicInventory(counts, subject, t.bankId ?? t.id)
            const position = topics.indexOf(t) + 1
            return (
              <li key={t.id} className="border-b border-line">
                <Link
                  href={`/notes/${subject}/${t.id}`}
                  className="group flex min-h-[60px] items-center gap-3 py-3 transition-colors duration-150 motion-reduce:transition-none active:bg-surface-sunken"
                >
                  <span className="w-7 shrink-0 text-sm tabular-nums text-ink-muted" aria-hidden="true">
                    {position}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium leading-snug text-ink group-hover:text-brand">
                      {en ? (t.en && !/[\u3400-\u9fff]/.test(t.en) ? t.en : t.id.replace(/_/g, ' ')) : t.zh}
                    </span>
                    <span className="mt-0.5 block text-xs text-ink-muted">
                      {inventory === null
                        ? tr('題數載入中／暫時未能確認', 'Question count loading or unavailable')
                        : inventory.total > 0
                          ? tr(`題庫 ${inventory.total} 題`, `${inventory.total} bank questions`)
                          : t.bankId
                            ? tr('題庫暫未有呢個課題嘅題目', 'No bank questions for this topic yet')
                            : tr('筆記課題 · 練習去科目頁揀課題', 'Notes topic · pick a topic on the subject page to practise')}
                    </span>
                  </span>
                  <ArrowRight size={16} className="shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ol>
      )}
      {topics.length > 0 && visible.length === 0 && (
        <p className="py-10 text-center text-sm text-ink-muted">
          {tr('搵唔到呢個課題，試吓其他字。', 'No topic matches that search.')}
        </p>
      )}

      {topicsWithoutNotes > 0 && (
        <p className="mt-6 max-w-2xl text-xs leading-relaxed text-ink-muted">
          {en
            ? `${topicsWithoutNotes} more catalogue topics in ${nameEn} do not have notes yet, so they are not listed above.`
            : `${nameZh}另有 ${topicsWithoutNotes} 個目錄課題未有筆記，所以唔列喺上面。`}
        </p>
      )}

      <nav className="no-print mt-6 flex flex-wrap gap-x-5" aria-label={en ? 'Subject shortcuts' : '科目入口'}>
        <Link
          href={`/subjects/${subject}`}
          className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 transition-colors duration-150 hover:underline motion-reduce:transition-none"
        >
          {en ? `Practise ${nameEn}` : `去${nameZh}練習`}
        </Link>
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline-offset-4 transition-colors duration-150 hover:underline motion-reduce:transition-none"
        >
          {en ? 'Notes for all subjects' : '所有科目筆記'}
        </Link>
      </nav>
    </div>
  )
}
