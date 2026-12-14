import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import NotesOverview from './NotesOverview'
import NotesPageHeader from './NotesPageHeader'
import KnowledgeCardSearch from '@/components/KnowledgeCardSearch'
import { STUDY_NOTE_SUBJECT_IDS, getSubjectStudyNotes } from '@/lib/notes/studyNotes'

// 知識凝結（CONDENSE）總覽。內容 100% 由真題庫 + 你自己嘅 localStorage 聚合，
// 冇 AI 摘要、冇生成內容（見 lib/notes/notes.ts 檔頭）。

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Subject notes | DSE Level Up' : '學科筆記 | DSE Level Up',
    description: en ? 'Browse DSE subject notes by subject and topic, with bank explanations, common traps and your own practice records shown separately.' : '瀏覽按 DSE 學科與課題整理的學科筆記索引；每科頁面把題庫既有解析、常見陷阱和你的本機練習紀錄分開呈現，不在開啟時由模型即時改寫內容，讓你可回到原有題目脈絡溫習，並清楚分辨公開題庫資料與只屬於自己的練習紀錄。各項題數與課題會按現有資料顯示，學生可從索引進入相應科目繼續閱讀，方便作有脈絡的溫習。',
  }, '/notes', locale)
}

export default async function NotesPage() {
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
      <NotesOverview />
      <section id="concept-search" className="no-print mx-auto max-w-4xl scroll-mt-24 px-4 pb-14 pt-10">
        <KnowledgeCardSearch />
      </section>
    </div>
  )
}
