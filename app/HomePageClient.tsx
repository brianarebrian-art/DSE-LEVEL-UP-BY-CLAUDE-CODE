'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import CountdownBanner from '@/components/CountdownBanner'
import InstallHint from '@/components/InstallHint'
import ContinueCard from '@/components/ContinueCard'
import { getActiveSubjects } from '@/data/subjects'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { SESSION_SIZE, sessionMinutes } from '@/lib/entitlements'
import { quickStartSubjects, quickStartHref } from '@/lib/quickStart'
import { useLocale } from '@/lib/i18n'
import { getCurrentSeason } from '@/utils/season'
import { getSeasonalHero } from '@/data/heroContent'
import BlindTestQuestion from '@/components/BlindTestQuestion'
import FAQSection from '@/components/FAQSection'

// 首頁區塊次序（階段 5 架構表）：Hero（主視覺＋開始）→科目快選→點解咁設計
// →盲測示範→筆記／列印／呼吸次要入口→信任摘要→FAQ。先做嘢，後解釋。
// 科目快選緊貼 hero 文字、喺貓頭鷹之前（手機版單欄時 quick-start 唔會俾
// 主視覺推走出第一屏；桌面版貓頭鷹喺右欄）。

const activeSubjects = getActiveSubjects()
const quickSubjects = quickStartSubjects()
const sessionMins = sessionMinutes()

function QuickStartGrid({ labelledBy, en }: { labelledBy: string; en: boolean }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
      {quickSubjects.map((s) => (
        <li key={s.id}>
          <Link
            href={quickStartHref(s.id)}
            aria-label={en ? `${s.shortEn}: start ${SESSION_SIZE} questions` : `${s.short}：開始 ${SESSION_SIZE} 題`}
            className="pressable flex min-h-16 items-center justify-center py-3 [overflow-wrap:anywhere] rounded-[var(--radius-control)] bg-accent-strong px-4 text-center text-xl font-bold tracking-wide text-on-accent transition-[background-color,transform] hover:bg-accent-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {en ? s.shortEn : s.short}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function HomePage() {
  const { t, locale } = useLocale()
  const h = t.home
  const counts = useLiveBankCounts()
  const en = locale === 'en'
  const hero = getSeasonalHero(getCurrentSeason(), locale === 'en')
  const pathname = usePathname()

  // /start is rewritten to this same document. Scroll here; do not navigate again.
  useEffect(() => {
    const browserPath = window.location.pathname.replace(/\/$/, '') || '/'
    if (browserPath !== '/start' && pathname !== '/start') return
    document.getElementById('quick-start')?.scrollIntoView({ block: 'start' })
  }, [pathname])

  const secondaryEntries = [
    {
      href: '/notes',
      img: '/illustrations/subjects/chinese.svg',
      title: en ? 'Subject notes and concept lookup' : '學科筆記同查概念',
      body: en ? 'Read topic notes, or look up a concept on a checked knowledge card.' : '按課題睇筆記，或者查一張經真人審核嘅知識卡。',
    },
    {
      href: '/paper-warrior',
      img: '/illustrations/empty-print.svg',
      title: en ? 'Printable practice papers' : '列印練習卷',
      body: en ? 'Print a set and work through it on paper.' : '印一份出嚟，用紙筆慢慢做。',
    },
    {
      href: '/relax',
      img: '/illustrations/sound-lofi.svg',
      title: en ? 'Breathing space' : '呼吸空間',
      body: en ? 'Breathing, sounds, grounding and the time capsule, whenever you need a pause.' : '呼吸、聲音、落地練習同時間囊，需要唞嗰陣入嚟。',
    },
  ]

  return (
    <div className="min-h-[100svh] bg-surface text-ink-soft">
      <CountdownBanner />

      {/* ── Hero ＋ 科目快選 ── */}
      <section id="homepage-hero" aria-labelledby="homepage-heading" className="relative px-4 pb-12 pt-5 sm:pb-16 sm:pt-8">
        <div className="relative z-10 mx-auto grid max-w-5xl items-start gap-8 md:grid-cols-[1.1fr_0.9fr] md:gap-14">
          <div className="hero-rise text-center md:text-left">
            {/* 手機首屏：吉祥物細尺寸伴隨 h1（六項大改①），快選位置不變、唔推落摺疊下 */}
            <div className="flex items-center justify-center gap-3 md:block">
              <h1 id="homepage-heading" className="font-serif hero-rise-1 heading-balance mb-3 min-w-0 flex-1 text-[2.125rem] font-bold leading-[1.3] tracking-normal text-ink sm:text-5xl">
                {/* tracking-normal（唔用 tight）：全形句號前唔好留空位（「唔係背答案 。」）。
                    唔用 whitespace-nowrap：200% 字級下整句 nowrap 會撐爆 320px；
                    cjk-keep 令短語唔喺詞中斷、真係唔夠位先斷。 */}
                {en ? (<><span className="cjk-keep">Master the logic,</span>{' '}<span className="cjk-keep">not memorised answers.</span></>) : (<><span className="cjk-keep">掌握邏輯，</span><span className="cjk-keep">唔係背答案。</span></>)}
              </h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/illustrations/mascot-owl.svg" alt="" aria-hidden width={714} height={581} className="mascot mb-3 w-16 shrink-0 min-[400px]:w-20 sm:w-24 md:hidden" />
            </div>
            <div aria-hidden className="mx-auto mb-4 h-1 w-14 rounded-full bg-brand md:mx-0" />
            <p className="reading-pretty mx-auto mb-3 max-w-xl text-base leading-relaxed text-ink-muted md:mx-0">
              {en
                ? `DSE multiple-choice practice · one set of ${SESSION_SIZE} questions a day, about ${sessionMins} minutes, at your own pace.`
                : `DSE 選擇題練習 · 每日 1 節 ${SESSION_SIZE} 題，約 ${sessionMins} 分鐘。唔使趕，按自己節奏就可以。`}
            </p>
            <p className="reading-pretty mx-auto mb-5 max-w-xl text-sm leading-relaxed text-ink-muted md:mx-0">
              {en
                ? 'Core features are free, with no ads. Made for Hong Kong students, with SEN-friendly choices.'
                : '基本功能免費，冇廣告。為香港同學而設，照顧 SEN 需要。'}
            </p>
            <div className="mb-4">
              <ContinueCard />
            </div>
            <div id="quick-start" className="mx-auto max-w-md scroll-mt-24 text-center md:mx-0 md:text-left">
              <p id="quick-start-label" className="mb-2 text-lg font-bold text-ink">
                {en ? 'Choose one subject to begin' : '揀一科，慢慢開始'}
              </p>
              <p className="mb-2 text-sm leading-relaxed text-ink-muted">
                {en ? 'You can stop whenever you need. Your practice is not a test of your worth.' : '需要時隨時可以停。練習唔代表你嘅能力或價值。'}
              </p>
              <p className="mb-4 text-sm font-medium leading-relaxed text-ink">
                {en
                  ? `Visitors can try one free set of ${SESSION_SIZE} questions, then sign in to keep practising for free — signing in never starts a charge. The visitor set does not reset daily.`
                  : `訪客免費試 1 節 ${SESSION_SIZE} 題，之後登入免費繼續，唔會自動收費。訪客額度唔會每日重置。`}
              </p>
              <QuickStartGrid labelledBy="quick-start-label" en={en} />
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className="inline-flex min-h-12 items-center justify-center px-2 text-sm text-ink-muted underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {en ? 'See my progress' : '睇我的進度'}
                </Link>
                <Link
                  href={hero.ctaStartHref}
                  className="inline-flex min-h-12 items-center justify-center px-2 text-[15px] font-bold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {en ? 'Browse subjects' : '瀏覽科目'}
                </Link>
              </div>
            </div>
          </div>

          <div className="hero-mascot hero-rise hero-rise-2 relative mx-auto hidden w-full max-w-sm justify-center md:flex md:max-w-none">
            {/* 桌面拱形底襯（品牌綠裝飾底，唔載字） */}
            <div aria-hidden className="absolute bottom-0 left-1/2 aspect-[4/5] w-[82%] -translate-x-1/2 rounded-t-full bg-brand-soft" />
            <div className="relative w-full max-w-[240px] sm:max-w-[340px] md:max-w-[440px]">
              {/* 吉祥物主視覺（Ho 提供原圖，去黑底透明底） */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/illustrations/mascot-owl.svg"
                alt={en ? 'The DSE Level Up owl mascot in a green hoodie, reading a book' : 'DSE Level Up 吉祥物貓頭鷹著綠色 hoodie 睇書'}
                width={714}
                height={581}
                className="mascot relative w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 安裝提示唔再推低 hero：第一次入嚟先見標題、快選同吉祥物。 */}
      <InstallHint />

      {/* ── 點解咁設計 ── */}
      <section aria-labelledby="homepage-why" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-why" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {en ? 'Learning can be gentler' : '學習可以溫柔啲'}
          </h2>
          <p className="reading-pretty mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            {en
              ? 'Ten considered questions, not endless drills. No leaderboards, streak pressure or comparison.'
              : '十題重判斷，唔使無止境操卷。無排行榜、無連續打卡壓力，亦唔比較同學。'}
          </p>
          <p className="mt-4">
            <Link
              href="/about#method"
              prefetch={false}
              className="pressable inline-flex min-h-12 items-center rounded-[var(--radius-control)] border border-line-strong bg-surface-raised px-4 text-sm font-semibold text-accent transition-[border-color,background-color,transform] hover:border-accent hover:bg-surface-sunken focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {en ? 'Sources & checks' : '題庫來源同核對'}
            </Link>
          </p>
        </div>
      </section>

      {/* ── 盲測示範 ── */}
      <section aria-labelledby="homepage-blind-test" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-xl">
          <h2 id="homepage-blind-test" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink">
            {en ? 'Try one blind question' : '試一題盲測'}
          </h2>
          <p className="mb-6 mt-2 text-sm leading-relaxed text-ink-muted">
            {en ? 'One question, no sign-in. See how the explanations read.' : '唔使登入，做一題，睇吓解析點寫。'}
          </p>
          <BlindTestQuestion />
        </div>
      </section>

      {/* ── 次要入口：筆記／列印／呼吸 ── */}
      <section aria-labelledby="homepage-more" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-more" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink">
            {en ? 'More ways to revise' : '其他溫書方法'}
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {secondaryEntries.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  prefetch={false}
                  className="group flex items-center gap-4 py-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={entry.img} alt="" aria-hidden width={640} height={427} loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover transition-transform duration-200 group-hover:-translate-y-0.5" />
                  <span className="min-w-0">
                    <span className="block text-base font-medium text-ink">{entry.title}</span>
                    <span className="reading-pretty mt-0.5 block text-sm leading-relaxed text-ink-muted">{entry.body}</span>
                  </span>
                </Link>
              </li>
            ))}
            {/* 季節副 CTA（放榜季去 /waiting 等）——同上面三項唔重複先出，
                情緒支援入口唔可以因為版面重排而斷。 */}
            {!secondaryEntries.some((entry) => entry.href === hero.ctaSecHref) && (
              <li>
                <Link
                  href={hero.ctaSecHref}
                  prefetch={false}
                  className="block py-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="block text-base font-medium text-ink">{hero.ctaSecLabel}</span>
                </Link>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* ── 信任摘要 ──
          統計載入唔到就唔顯示數字（唔出「— 條」佔位）。 */}
      <section aria-labelledby="homepage-trust" className="border-t border-line bg-surface-sunken px-4 py-12">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-trust" className="heading-balance font-serif text-xl font-bold tracking-tight text-ink">
            {en ? 'What we can and cannot promise' : '我哋做到同做唔到嘅嘢'}
          </h2>
          {counts !== null && (
            <p className="reading-pretty mt-3 text-sm leading-relaxed text-ink-muted">
              {counts.total.toLocaleString()}
              {en ? ' published rewritten questions' : ' 條已上線改寫題目'}
              <span aria-hidden> · </span>
              {activeSubjects.filter((s) => (counts.subjects[s.id]?.total ?? 0) > 0).length}
              {en ? ' subjects with practice' : ' 科有練習'}
              <span aria-hidden> · </span>
              {en ? 'Not affiliated with the HKEAA' : '與考評局無從屬關係'}
            </p>
          )}
          <p className="reading-pretty mt-3 text-sm leading-relaxed text-ink-muted">
            {en
              ? 'Questions go live after automated checks and have not been reviewed by registered teachers. Withdrawn questions are not necessarily answer errors: reasons include replaced pure-recall items and duplicate stems. Program-recomputed items without individual review are kept out of practice.'
              : '題目經自動檢查上線，未經註冊教師審定。收起原因不一定係答案錯誤，亦包括已換走的純背誦題同重複題幹。由程式重算、未經逐題人手覆核嘅題目唔會放入練習。'}
          </p>
          <p className="reading-pretty mt-3 text-xs leading-relaxed text-ink-muted">
            {h.trust1.trim()}
            <span aria-hidden> · </span>
            {/* 唔用 dictionary trust2「全部功能免費」——同品牌紅線衝突。 */}
            {en ? 'Core features are free, with no ads' : '基本功能免費，冇廣告'}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-4">
            <Link
              href="/transparency"
              prefetch={false}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {en ? 'Check any of this' : '逐項查得到'}
            </Link>
            <Link
              href="/transparency"
              prefetch={false}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {en ? 'Trust page' : '信任頁'}
            </Link>
          </p>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section aria-label={en ? 'Frequently asked questions' : '常見問題'} className="px-4 pb-16 pt-4">
        <div className="mx-auto max-w-2xl">
          <FAQSection />
        </div>
      </section>
    </div>
  )
}
