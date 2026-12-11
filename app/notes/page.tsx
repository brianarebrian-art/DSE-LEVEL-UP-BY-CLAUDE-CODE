import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import Link from 'next/link'
import NotesOverview from './NotesOverview'
import KnowledgeCardSearch from '@/components/KnowledgeCardSearch'
import { STUDY_NOTE_SUBJECT_IDS, getSubjectStudyNotes } from '@/lib/notes/studyNotes'

// 知識凝結（CONDENSE）總覽。內容 100% 由真題庫 + 你自己嘅 localStorage 聚合，
// 冇 AI 摘要、冇生成內容（見 lib/notes/notes.ts 檔頭）。

export const metadata = completeSeoMetadata({
  title: '學科筆記 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '瀏覽按 DSE 學科與課題整理的知識凝結筆記索引；每科頁面把題庫既有解析、常見陷阱和你的本機練習紀錄分開呈現，不在開啟時由模型即時改寫內容，讓你可回到原有題目脈絡溫習，並清楚分辨公開題庫資料與只屬於自己的練習紀錄。各項題數與課題會按現有資料顯示，學生可從索引進入相應科目繼續閱讀，方便作有脈絡的溫習。', // i18n-exempt: zh-Hant fixed search metadata
}, '/notes')

export default async function NotesPage() {
  // 覆蓋數字即時由筆記資料計，唔寫死；計唔到就唔顯示，唔扮有。
  let coverage: { subjects: number; notes: number } | null = null
  try {
    const counts = await Promise.all(
      STUDY_NOTE_SUBJECT_IDS.map(async (id) => Object.keys(await getSubjectStudyNotes(id)).length),
    )
    coverage = { subjects: counts.filter((n) => n > 0).length, notes: counts.reduce((a, b) => a + b, 0) }
  } catch { coverage = null }
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PageBreadcrumb path="/notes" title={String(metadata.title).replace(/\s*\|\s*DSE Level Up$/, '')} />
      <header className="mx-auto max-w-4xl px-4 pt-8">
        <h1 className="font-serif text-3xl font-semibold text-ink">學科筆記 · Subject revision notes{/* i18n-exempt: server component 無 locale hook */}</h1>
        <div className="mt-2 h-1 w-14 rounded bg-brand" aria-hidden="true" />
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">按學科與課題瀏覽自學筆記：核心概念、必記要點、考試技巧同常見陷阱；個人練習紀錄只會在你的裝置上顯示。基本功能免費，冇廣告；筆記並非考評局官方材料。{/* i18n-exempt: server component 無 locale hook */}</p>
        {coverage && coverage.notes > 0 && (
          <p className="mt-2 text-sm text-ink-muted">
            現有 {coverage.subjects} 科、{coverage.notes} 份課題筆記可閱讀；未有筆記嘅課題會如實標示，唔會用其他內容填。{/* i18n-exempt: server component 無 locale hook */}
          </p>
        )}
        <nav className="mt-4 flex flex-wrap gap-2" aria-label="筆記入口">
          <a href="#concept-search" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">查概念{/* i18n-exempt: server component 無 locale hook */}</a>
          <Link href="/subjects" className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:border-brand/50">揀科目練習{/* i18n-exempt: server component 無 locale hook */}</Link>
        </nav>
      </header>
      {/* 查概念（前 SENSEI 知識卡，階段 3 併入）：頁頭下方直接嵌搜尋組件，
          唔係一張連去舊頁嘅卡。科目頁四科入口連去 /notes#concept-search；
          scroll-mt 俾頂欄留位，錨點唔好俾頂欄遮住標題。 */}
      <section id="concept-search" className="mx-auto max-w-4xl scroll-mt-24 px-4 pt-8">
        <KnowledgeCardSearch />
      </section>
      <NotesOverview />
    </div>
  )
}
