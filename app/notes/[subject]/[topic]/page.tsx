import { completeSeoMetadata, breadcrumbJsonLd, articleJsonLd } from '@/lib/seo'
import { topicNotesSeoDescription } from '@/lib/dynamicSeoDescriptions'
import { notFound } from 'next/navigation'
import { getActiveSubjects, getSubject } from '@/data/subjects'
import { getSubjectStudyNotes, getStudyNote } from '@/lib/notes/studyNotes'
import { JsonLd } from '@/components/Seo/JsonLd'
import NotesSubjectClient from '../NotesSubjectClient'

// Structured data mirrors the bilingual visible note, independent of client locale.
const tr = (zh: string, en: string) => `${zh} · ${en}`

export async function generateStaticParams() {
  return (await Promise.all(getActiveSubjects().map(async (s) =>
    Object.keys(await getSubjectStudyNotes(s.id)).map((topic) => ({ subject: s.id, topic })),
  ))).flat()
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>
}) {
  const { subject, topic } = await params
  const meta = getSubject(subject)
  const note = await getStudyNote(subject, topic)
  if (!meta || !note) notFound()
  const title = `${note.titleZh}自學筆記 | ${meta.name} | DSE Level Up` // i18n-exempt: SEO title
  const description = topicNotesSeoDescription({ name: meta.name, titleZh: note.titleZh })
  return completeSeoMetadata(
    { title, description },
    `/notes/${subject}/${topic}`,
  )
}

export default async function NotesTopicPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string }>
}) {
  const { subject, topic } = await params
  const meta = getSubject(subject)
  const note = await getStudyNote(subject, topic)
  if (!meta || !note) notFound()

  const siblings = Object.values(await getSubjectStudyNotes(subject)).filter((n) => n.topicId !== topic)
  const path = `/notes/${subject}/${topic}`
  const h1 = `${note.titleZh}自學筆記 · ${note.titleEn} revision notes` // i18n-exempt: bilingual H1

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...articleJsonLd({
          path,
          title: h1,
          description: note.conceptZh.slice(0, 160),
        }),
        '@type': 'TechArticle',
      },
      breadcrumbJsonLd([
        { name: 'DSE Level Up', path: '/' },
        { name: tr('所有科目筆記', 'Subject notes'), path: '/notes' },
        { name: meta.name, path: `/notes/${subject}` },
        { name: note.titleZh, path },
      ]),
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: tr(`${note.titleZh}要記咩？`, `What should I remember about ${note.titleEn}?`),
            acceptedAnswer: {
              '@type': 'Answer',
              text: tr(note.mustKnowZh.join('；'), note.mustKnowEn.join('; ')),
            },
          },
          {
            '@type': 'Question',
            name: tr(`${note.titleZh}常見陷阱係咩？`, `What are common traps in ${note.titleEn}?`),
            acceptedAnswer: {
              '@type': 'Answer',
              text: tr(note.commonTrapZh, note.commonTrapEn),
            },
          },
        ],
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-surface text-ink-soft">
        {/* SEO／AEO 可見正文：列印同螢幕互動版交俾 client（MathText＋QR），避免雙份。 */}
        <header className="no-print mx-auto max-w-4xl px-4 pt-8">
          <h1>{h1}</h1>
          <p className="mt-2 text-sm leading-relaxed">{note.conceptZh}</p>
          <p className="mt-2 text-sm leading-relaxed" lang="en">{note.conceptEn}</p>
        </header>

        <NotesSubjectClient subjectId={subject} initialTopic={topic} />

        {siblings.length > 0 && (
          <nav className="no-print mx-auto max-w-4xl px-4 pb-10" aria-labelledby="related-notes-heading">
            <h2 id="related-notes-heading" className="font-serif text-xl font-semibold text-ink">同科其他課題筆記 · More {meta.name} notes{/* i18n-exempt: 雙語已並列（server component 冇 locale） */}</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {siblings.map((n) => (
                <li key={n.topicId}>
                  <a href={`/notes/${subject}/${n.topicId}`} className="flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm text-ink transition-colors hover:border-brand/50 hover:text-brand">
                    {n.titleZh}<span className="text-ink-muted">{` · ${n.titleEn}`}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  )
}
