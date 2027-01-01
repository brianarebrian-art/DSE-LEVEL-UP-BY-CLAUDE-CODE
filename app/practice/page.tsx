import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import PracticeShell from './PracticeShell'
import PracticeCatalogHeader, { PracticePageIntro } from './PracticeCatalogHeader'

// 練習頁首屏只留學生要睇嘅嘢：標題、一句講明點運作、免費體驗／登入提示、
// 科目入口。舊版中英雙語 SEO 填充段落＋逐科題數清單令登入牆跌出第一屏
// （2026-12-11 審計），已刪；公開索引靠 /subjects，呢頁本身 noindex。
// 有 ?subject= 時 PracticeCatalogHeader 將標題收為 sr-only，學生首屏直接
// 見題目或登入牆；練習、登入、進度同步行為全部不變（PracticeShell／Gate）。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'DSE practice | DSE Level Up' : 'DSE 練習 | DSE Level Up',
    description: en ? 'Choose a subject and topic to start DSE practice. Multiple choice is marked instantly; written questions are self-assessed against model answers. Core features free, no ads.' : '揀科目同課題開始 DSE 練習，選擇題即時批改，書寫題對照參考答案自評。基本功能免費，冇廣告。',
  }, '/practice', locale)
}

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[] }>
}) {
  const inSession = Boolean((await searchParams).subject)
  return (
    <>
      <PracticeCatalogHeader inSession={inSession}>
        <PracticePageIntro />
      </PracticeCatalogHeader>

      <PracticeShell />
    </>
  )
}
