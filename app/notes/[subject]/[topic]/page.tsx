import { completeSeoMetadata, breadcrumbJsonLd, articleJsonLd } from '@/lib/seo'
import { topicNotesSeoDescription } from '@/lib/dynamicSeoDescriptions'
import { notFound } from 'next/navigation'
import { getActiveSubjects, getSubject } from '@/data/subjects'
import { getSubjectStudyNotes, getStudyNote } from '@/lib/notes/studyNotes'
import { orderedNoteTopics } from '@/lib/notes/topicOrder'
import { noteTopicHeadline } from '@/lib/notes/noteHeadline'
import { JsonLd } from '@/components/Seo/JsonLd'
import NotesTopicDetailClient from './NotesTopicDetailClient'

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
  const title = `HKDSE ${meta.name}「${note.titleZh}」自學筆記 | DSE Level Up` // i18n-exempt: SEO title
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

  const topics = orderedNoteTopics(subject, await getSubjectStudyNotes(subject), topic)
  const path = `/notes/${subject}/${topic}`
  // headline 同 SSR 可見 H1 同源：跟內容語言（英文／英語文學用英文），唔寫中英並列。
  const h1 = noteTopicHeadline(subject, note.titleZh, note.titleEn)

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
        {/* 詳情頁專用閱讀模板（2026-12-14）：標題＋正文即刻見，
            課題導航收埋抽屜，次序同科目頁共用 orderedNoteTopics。
            唔再疊頁首摘要（同核心概念逐字重複）同同科課題格。 */}
        <NotesTopicDetailClient
          subjectId={subject}
          subjectNameZh={meta.name}
          subjectNameEn={meta.nameEn}
          note={note}
          topics={topics}
        />
      </div>
    </>
  )
}
