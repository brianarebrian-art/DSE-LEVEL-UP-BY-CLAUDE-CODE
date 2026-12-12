import { completeSeoMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { getActiveSubjects, getSubject } from '@/data/subjects'
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import { getSubjectStudyNotes } from '@/lib/notes/studyNotes'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import { notesDescription, NOTES_METADATA_OVERRIDES } from '@/app/subjects/seoCopy'
import NotesSubjectClient from './NotesSubjectClient'

// 每科一版靜態頁（同 /subjects/[subject] 一致），課題用 ?topic= 深連結 ——
// 唔為每個 subject×topic 起一版（25 科 × ~15 課題 = ~375 版，冇必要）。
export function generateStaticParams() {
  return getActiveSubjects().map((s) => ({ subject: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()
  const override = NOTES_METADATA_OVERRIDES[subject]
  return completeSeoMetadata({
    title: override?.title ?? `${meta.name}筆記 | DSE Level Up`, // i18n-exempt: 靜態 SEO <title>，Next.js metadata 唔跟 client locale
    description: override?.description ?? notesDescription(meta.name), // i18n-exempt: 靜態 SEO meta description
  }, `/notes/${subject}`)
}

export default async function NotesSubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()

  const notes = await getSubjectStudyNotes(subject)
  const labels = TOPIC_LABELS[subject] ?? []
  const topics = Object.entries(notes).map(([id, note]) => ({ id, zh: labels.find((t) => t.id === id)?.zh ?? note.titleZh, en: labels.find((t) => t.id === id)?.en ?? note.titleEn }))
  const description = NOTES_METADATA_OVERRIDES[subject]?.description ?? notesDescription(meta.name)
  const h1 = `${meta.name}知識凝結筆記 · ${meta.name} revision notes` // i18n-exempt: actual bilingual resource title
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${SITE_ORIGIN}/notes/${subject}#resource`,
        url: `${SITE_ORIGIN}/notes/${subject}`,
        name: h1, // i18n-exempt: 與可見 H1 完全一致的 server-only JSON-LD 名稱
        headline: h1,
        description,
        learningResourceType: 'Revision notes',
        educationalLevel: 'Hong Kong Diploma of Secondary Education (HKDSE)',
        inLanguage: 'zh-HK',
        isAccessibleForFree: true,
        isPartOf: { url: `${SITE_ORIGIN}/notes` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_ORIGIN}/notes/${subject}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DSE Level Up', item: SITE_ORIGIN },
          { '@type': 'ListItem', position: 2, name: '所有科目', item: `${SITE_ORIGIN}/notes` }, // i18n-exempt: 可見返回連結文字
          { '@type': 'ListItem', position: 3, name: h1 },
        ],
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-surface text-ink-soft">
        <header className="mx-auto max-w-4xl px-4 pt-8">
          <h1 className="font-serif text-3xl font-semibold text-ink">{meta.name}知識凝結筆記 · {meta.name} revision notes{/* i18n-exempt: 雙語已並列（server component 冇 locale） */}</h1>
          <div className="mt-2 h-1 w-14 rounded bg-brand" aria-hidden="true" />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">本頁按課題整理{meta.name}的重點與常見陷阱，筆記內容與即時公開題庫分開呈現。所有題目均為原創改寫，並非香港考試及評核局（HKEAA）官方試題。{/* i18n-exempt: 雙語已並列，緊接下段英文（server component 冇 locale） */}</p>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-muted" lang="en">
            Topic-by-topic revision notes for {meta.name}. Readable notes and live published question inventory are separate. Not affiliated with the HKEAA.
          </p>
          <section aria-labelledby="topic-list-heading" className="mt-6">
            <h2 id="topic-list-heading" className="font-serif text-xl font-semibold text-ink">課題一覽 · Topics{topics.length > 0 ? `（${topics.length}）` : ''}{/* i18n-exempt: 雙語已並列（server component 冇 locale） */}</h2>
            {topics.length > 0 ? (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {topics.map((t) => (
                  <li key={t.id}>
                    <a href={`/notes/${subject}/${t.id}`} className="flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink transition-colors hover:border-brand/50 hover:text-brand">
                      {t.zh}
                      {t.en ? <span className="text-ink-muted">{` · ${t.en}`}</span> : null}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl border border-line bg-surface-raised p-4 text-sm text-ink-muted">
                呢科筆記籌備中，暫時未有可閱讀課題；唔會用其他科目內容代替。{/* i18n-exempt: server component 無 locale hook */}
                <span lang="en"> Notes for this subject are in preparation.</span>
              </p>
            )}
            <nav className="mt-4 flex flex-wrap gap-2" aria-label="科目入口">
              <a href={`/subjects/${subject}`} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">去{meta.name}練習{/* i18n-exempt: server component 無 locale hook */}</a>
              <a href="/notes" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">所有科目筆記{/* i18n-exempt: server component 無 locale hook */}</a>
            </nav>
          </section>
        </header>

        <NotesSubjectClient subjectId={subject} />
      </div>
    </>
  )
}
