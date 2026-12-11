import Link from 'next/link'
import { completeSeoMetadata } from '@/lib/seo'
import PracticeShell from './PracticeShell'
import PracticeCatalogHeader from './PracticeCatalogHeader'

// 練習頁首屏只留學生要睇嘅嘢：標題、一句講明點運作、免費體驗／登入提示、
// 科目入口。舊版中英雙語 SEO 填充段落＋逐科題數清單令登入牆跌出第一屏
// （2026-12-11 審計），已刪；公開索引靠 /subjects，呢頁本身 noindex。
// 有 ?subject= 時 PracticeCatalogHeader 將標題收為 sr-only，學生首屏直接
// 見題目或登入牆；練習、登入、進度同步行為全部不變（PracticeShell／Gate）。
export const metadata = completeSeoMetadata({
  title: 'DSE 練習 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '揀科目同課題開始 DSE 練習，選擇題即時批改，書寫題對照參考答案自評。基本功能免費，冇廣告。', // i18n-exempt: zh-Hant fixed search metadata
}, '/practice')

export default function PracticePage() {
  return (
    <>
      <PracticeCatalogHeader>
        <h1>DSE 練習{/* i18n-exempt: server heading, locale toggle in top bar */}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          掌握邏輯，唔係背答案。選擇題答錯即時睇解析；書寫題自己寫、對照參考答案自評，唔係 AI 批改。{/* i18n-exempt: paired with free-trial note below */}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          基本功能免費，冇廣告。唔登入可以先做 1 節 10 題練習；做完之後用 Google 登入，就可以繼續做，進度亦會同步。{/* i18n-exempt: wording follows /privacy */}
        </p>
        <p className="mt-3 text-sm">
          <Link href="/subjects" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-accent-strong">
            去科目總覽揀科開始{/* i18n-exempt: server link label */}
          </Link>
        </p>
      </PracticeCatalogHeader>

      <PracticeShell />
    </>
  )
}
