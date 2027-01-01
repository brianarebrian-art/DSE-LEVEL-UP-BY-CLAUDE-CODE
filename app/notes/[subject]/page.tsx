import { completeSeoMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { getActiveSubjects, getSubject } from '@/data/subjects'
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import { getSubjectStudyNotes } from '@/lib/notes/studyNotes'
import { dedupeNoteTopics } from '@/lib/notes/topicIndex'
import { notesSubjectHeadline } from '@/lib/notes/noteHeadline'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import { notesDescription, NOTES_METADATA_OVERRIDES } from '@/app/subjects/seoCopy'
import NotesSubjectHeader from './NotesSubjectHeader'
import NotesSubjectIndex from './NotesSubjectIndex'

// 每科一版靜態頁（同 /subjects/[subject] 一致）。
// 2026-12-14 大改：科目頁係課題索引，得一套入口；正文閱讀、工具列、
// 上下課題喺詳情頁 /notes/[subject]/[topic]（NotesSubjectClient），
// 唔再喺科目頁嵌一次正文。舊 ?topic= 深連結由 NotesSubjectIndex
// 轉去詳情頁。
//
// 課題次序同詳情頁上下課題同一資料源：topicCatalog 次序行先，
// 筆記獨有課題跟尾（同 NotesSubjectClient 砌 topics 嘅次序一致），
// 再經 dedupeNoteTopics 合併同 id／同名重複。詳情頁整合時應
// 同樣經 dedupeNoteTopics，見 lib/notes/topicIndex.ts 檔頭。

export function generateStaticParams() {
  return getActiveSubjects().map((s) => ({ subject: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()
  const override = NOTES_METADATA_OVERRIDES[subject]
  return completeSeoMetadata({
    title: override?.title ?? `HKDSE ${meta.name}筆記 | DSE Level Up`, // i18n-exempt: 靜態 SEO <title>，Next.js metadata 唔跟 client locale
    description: override?.description ?? notesDescription(meta.name), // i18n-exempt: 靜態 SEO meta description
  }, `/notes/${subject}`)
}

export default async function NotesSubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()

  const notes = await getSubjectStudyNotes(subject)
  const labels = TOPIC_LABELS[subject] ?? []
  const known = new Set(labels.map((t) => t.id))
  const noteOnly = Object.entries(notes)
    .filter(([id]) => !known.has(id))
    .map(([id, note]) => ({ id, zh: note.titleZh, en: note.titleEn }))
  const allTopics = dedupeNoteTopics([...labels.map((t) => ({ ...t, bankId: t.id })), ...noteOnly], notes)
  const topics = allTopics.filter((t) => t.hasNote)
  const topicsWithoutNotes = allTopics.length - topics.length
  const description = NOTES_METADATA_OVERRIDES[subject]?.description ?? notesDescription(meta.name)
  // headline 同 SSR 可見 H1 同源（NotesSubjectHeader 中文預設版），唔寫中英並列。
  const h1 = notesSubjectHeadline(meta.name)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${SITE_ORIGIN}/notes/${subject}#resource`,
        url: `${SITE_ORIGIN}/notes/${subject}`,
        name: h1,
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
          { '@type': 'ListItem', position: 2, name: '所有科目筆記', item: `${SITE_ORIGIN}/notes` }, // i18n-exempt: server-only JSON-LD
          { '@type': 'ListItem', position: 3, name: h1 },
        ],
      },
    ],
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="min-h-screen bg-surface text-ink-soft">
        <NotesSubjectHeader nameZh={meta.name} nameEn={meta.nameEn} noteCount={topics.length} />
        <NotesSubjectIndex
          subject={subject}
          nameZh={meta.name}
          nameEn={meta.nameEn}
          topics={topics}
          topicsWithoutNotes={topicsWithoutNotes}
        />
      </div>
    </>
  )
}
