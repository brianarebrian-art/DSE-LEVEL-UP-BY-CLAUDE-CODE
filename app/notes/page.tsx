import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import NotesOverview from './NotesOverview'
import PaidNotesSection from './PaidNotesSection'
import NotesPageHeader from './NotesPageHeader'
import KnowledgeCardSearch from '@/components/KnowledgeCardSearch'
import { STUDY_NOTE_SUBJECT_IDS, getSubjectStudyNotes } from '@/lib/notes/studyNotes'

// 知識凝結（CONDENSE）總覽。內容 100% 由真題庫 + 你自己嘅 localStorage 聚合，
// 冇 AI 摘要、冇生成內容（見 lib/notes/notes.ts 檔頭）。

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE subject notes | Diploma topic notes | DSE Level Up' : 'HKDSE 學科筆記｜文憑試課題筆記 | DSE Level Up',
    description: en ? 'HKDSE subject notes by subject and topic: core concepts, must-know points, exam technique and common traps, printable and linked to topic practice.' : 'HKDSE 文憑試學科筆記：按科目與課題整理核心概念、必記要點、考試技巧與常見陷阱，可列印或儲存 PDF，並連到同課題原創練習。先理解概念。',
  }, '/notes', locale)
}

export const dynamic = 'force-dynamic'

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>
}) {
  const { checkout } = await searchParams
  // 覆蓋數字即時由筆記資料計，唔寫死；計唔到就唔顯示，唔扮有。
  let coverage: { subjects: number; notes: number } | null = null
  try {
    const counts = await Promise.all(
      STUDY_NOTE_SUBJECT_IDS.map(async (id) => Object.keys(await getSubjectStudyNotes(id)).length),
    )
    coverage = { subjects: counts.filter((n) => n > 0).length, notes: counts.reduce((a, b) => a + b, 0) }
  } catch { coverage = null }
  const en = (await getServerLocale()) === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PageBreadcrumb path="/notes" title={en ? 'Subject notes' : '學科筆記'} />
      <NotesPageHeader coverage={coverage} />
      {/* 科目行先（2026-12-14 大改）：手機第一版即見科目同分類篩選。
          查概念移到科目之後，錨點 #concept-search 不變，舊連結照跳到；
          scroll-mt 俾頂欄留位，錨點唔好俾頂欄遮住標題。 */}
      <PaidNotesSection checkoutStatus={checkout ?? null} />
      <NotesOverview />
      <section id="concept-search" className="no-print mx-auto max-w-4xl scroll-mt-24 px-4 pb-14 pt-10">
        <KnowledgeCardSearch />
      </section>
    </div>
  )
}
