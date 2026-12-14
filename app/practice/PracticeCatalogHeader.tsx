'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

/**
 * 練習頁上方題庫導覽。有 `?subject=` 時改為 sr-only：學生首屏見題目，
 * 內容仍留喺 DOM 畀讀屏／誠實說明；無參數時可見（揀科入口）。
 * 頁面本身維持 noindex —— 公開索引靠 /subjects。
 */
function CatalogBody({
  children,
}: {
  children: React.ReactNode
}) {
  const params = useSearchParams()
  const inSession = Boolean(params.get('subject'))
  return (
    <header
      className={
        inSession
          ? 'sr-only'
          : 'mx-auto max-w-4xl px-4 pt-8 pb-4 border-b border-line mb-2'
      }
    >
      {children}
    </header>
  )
}

export default function PracticeCatalogHeader({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense
      fallback={
        <header className="mx-auto max-w-4xl px-4 pt-8 pb-4 border-b border-line mb-2">
          {children}
        </header>
      }
    >
      <CatalogBody>{children}</CatalogBody>
    </Suspense>
  )
}


/**
 * 練習頁頁頭文案（2026-12-12 雙語審計）：原本寫死中文喺 server
 * page.tsx，英文介面之下仍然中文。搬入 client component 跟 locale。
 */
export function PracticePageIntro() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <>
      <h1 className="heading-balance">{en ? 'DSE practice' : 'DSE 練習'}</h1>
      <p className="reading-pretty mt-3 text-sm leading-relaxed text-ink-soft">
        {en
          ? 'Master the logic, not memorised answers. A wrong answer is not failure. It is a chance for us to look clearly together: multiple-choice answers come with an instant explanation; written questions are for you to answer and self-assess against the reference answer. This is not AI marking. Today, just this small step is enough.'
          : '掌握邏輯，唔係背答案。答錯唔係失敗，係我哋一齊睇清楚嘅機會：選擇題即時睇解析；書寫題自己寫、對照參考答案自評，唔係 AI 批改。今日先做好這一小步就可以。'}
      </p>
      <p className="reading-pretty mt-2 text-sm leading-relaxed text-ink-soft">
        {en
          ? 'Basic features are free, with no ads. Without signing in you can do one set of 10 questions first; after that, sign in with Google to keep practising and sync your progress.'
          : '基本功能免費，冇廣告。唔登入可以先做 1 節 10 題練習；做完之後用 Google 登入，就可以繼續做，進度亦會同步。'}
      </p>
      <p className="reading-pretty mt-2 text-sm leading-relaxed text-ink-soft">
        {en
          ? 'Difficulty is set by us internally. In some subjects, questions were written about 10% above public-exam level; in others, the aim was close to public-exam level. None of this has been calibrated with a sample of candidates. How a set feels is only a practice reference, not a public-exam grade. One set does not define you.'
          : '難度係我哋內部設定。部分科目出題時約高過公開試水平一成，其他科目以接近公開試水平為目標。全部未經考生樣本校準。做得順唔順，只係練習參考，唔代表公開試等級。唔使因為一節練習灰心。'}
      </p>
      <p className="mt-3 text-sm">
        <Link href="/subjects" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-accent-strong">
          {en ? 'Choose a subject. We begin together' : '去科目總覽揀科，我哋一齊開始'}
        </Link>
      </p>
    </>
  )
}
