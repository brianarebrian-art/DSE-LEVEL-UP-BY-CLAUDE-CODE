'use client'

import { useLocale } from '@/lib/i18n'

type TopicLink = { id: string; zh: string; en?: string }

/**
 * 科目筆記頁頭（2026-12-12 雙語審計）：原本 server component 中英
 * 並列，英文標題仲用中文科目名（「數學 revision notes」），入口掣
 * 同 aria-label 只有中文。改為 client component 跟 locale，科目名
 * 用 nameEn；課題名跟 locale 顯示，唔再兩種語言並列。
 */
export default function NotesSubjectHeader({
  subject,
  nameZh,
  nameEn,
  topics,
}: {
  subject: string
  nameZh: string
  nameEn: string
  topics: TopicLink[]
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const name = en ? nameEn : nameZh
  return (
    <header className="mx-auto max-w-4xl px-4 pt-8">
      <h1 className="font-serif text-3xl font-semibold text-ink">{en ? `${nameEn} revision notes` : `${nameZh}學科筆記`}</h1>
      <div className="mt-2 h-1 w-14 rounded bg-brand" aria-hidden="true" />
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
        {en
          ? `Topic-by-topic revision notes for ${nameEn}: key points and common traps, kept separate from the live published question bank. All questions are original rewrites, not official HKEAA papers.`
          : `本頁按課題整理${nameZh}的重點與常見陷阱，筆記內容與即時公開題庫分開呈現。所有題目均為原創改寫，並非香港考試及評核局（HKEAA）官方試題。`}
      </p>
      <section aria-labelledby="topic-list-heading" className="mt-6">
        <h2 id="topic-list-heading" className="font-serif text-xl font-semibold text-ink">
          {en ? 'Topics' : '課題一覽'}{topics.length > 0 ? (en ? ` (${topics.length})` : `（${topics.length}）`) : ''}
        </h2>
        {topics.length > 0 ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {topics.map((t) => (
              <li key={t.id}>
                <a href={`/notes/${subject}/${t.id}`} className="flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink transition-colors hover:border-brand/50 hover:text-brand">
                  {en ? t.en ?? t.zh : t.zh}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-xl border border-line bg-surface-raised p-4 text-sm text-ink-muted">
            {en
              ? 'Notes for this subject are in preparation; there are no topics to read yet, and no other subject’s content is used as a substitute.'
              : '呢科筆記籌備中，暫時未有可閱讀課題；唔會用其他科目內容代替。'}
          </p>
        )}
        <nav className="mt-4 flex flex-wrap gap-2" aria-label={en ? 'Subject shortcuts' : '科目入口'}>
          <a href={`/subjects/${subject}`} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">
            {en ? `Practise ${name}` : `去${nameZh}練習`}
          </a>
          <a href="/notes" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">
            {en ? 'Notes for all subjects' : '所有科目筆記'}
          </a>
        </nav>
      </section>
    </header>
  )
}
