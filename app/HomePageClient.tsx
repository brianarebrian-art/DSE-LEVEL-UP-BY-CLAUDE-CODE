'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import CountdownBanner from '@/components/CountdownBanner'
import InstallHint from '@/components/InstallHint'
import ContinueCard from '@/components/ContinueCard'
import { getActiveSubjects } from '@/data/subjects'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import BankCountScope from '@/components/BankCountScope'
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
            className="btn-secondary pressable flex !min-h-[64px] w-full items-center justify-center py-3 [overflow-wrap:anywhere] text-center text-xl font-bold tracking-wide"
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
      body: en ? 'Read one topic at a time, or look up a concept when a question raises it. We work through it with you, step by step.' : '一次睇一個課題，或者做題時查一個概念。我哋陪你一步一步拆清楚。',
    },
    {
      href: '/paper-warrior',
      img: '/illustrations/empty-print.svg',
      title: en ? 'Printable practice papers' : '列印練習卷',
      body: en ? 'Print one set and work through it on paper, at your own pace. Today, just this small step is enough.' : '印一份出嚟，用紙筆慢慢做。今日先做好呢一小步，已經足夠。',
    },
    {
      href: '/relax',
      img: '/illustrations/sound-lofi.svg',
      title: en ? 'Breathing space' : '呼吸空間',
      body: en ? 'Breathing, sounds, grounding and the time capsule. Resting is part of learning, not falling behind.' : '呼吸、聲音、落地練習同時間囊。休息係學習嘅一部分，唔係落後。',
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
              <h1 id="homepage-heading" className="font-serif heading-balance mb-4 min-w-0 flex-1 text-[clamp(2.5rem,11vw,4.25rem)] font-black leading-[1.12] tracking-normal text-ink">
                {/* tracking-normal（唔用 tight）：全形句號前唔好留空位（「唔係背答案 。」）。
                    唔用 whitespace-nowrap：200% 字級下整句 nowrap 會撐爆 320px；
                    cjk-keep 令短語唔喺詞中斷、真係唔夠位先斷。 */}
                {en ? (<><span className="hero-line cjk-keep block">Master the logic,</span><span className="hero-line hero-line-2 cjk-keep block">not memorised answers.</span></>) : (<><span className="hero-line cjk-keep block">掌握邏輯，</span><span className="hero-line hero-line-2 cjk-keep block">唔係背答案。</span></>)}
              </h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/illustrations/mascot-owl.svg" alt="" aria-hidden width={714} height={581} className="mascot mb-3 w-16 shrink-0 min-[400px]:w-20 sm:w-24 md:hidden" />
            </div>
            <div aria-hidden className="hero-line hero-line-3 mx-auto mb-5 h-[3px] w-14 bg-[var(--color-terracotta)] md:mx-0" />
            <p className="hero-line hero-line-3 reading-pretty mx-auto mb-3 max-w-xl text-base leading-relaxed text-ink-muted md:mx-0">
              {en
                ? `DSE multiple-choice practice · one set of ${SESSION_SIZE} questions a day, about ${sessionMins} minutes, at your own pace.`
                : `DSE 選擇題練習 · 每日 1 節 ${SESSION_SIZE} 題，約 ${sessionMins} 分鐘。唔使趕，按自己節奏就可以。`}
            </p>
            <p className="hero-line hero-line-4 reading-pretty mx-auto mb-3 max-w-xl text-sm leading-relaxed text-ink-muted md:mx-0">
              {en
                ? 'Core features are free, with no ads. Made for Hong Kong students, with SEN-friendly choices.'
                : '基本功能免費，冇廣告。為香港同學而設，照顧 SEN 需要。'}
            </p>
            <p className="hero-line hero-line-4 reading-pretty mx-auto mb-5 max-w-xl text-sm leading-relaxed text-ink-muted md:mx-0">
              {en
                ? 'People come first: a score does not define you. Each practice turns a difficulty into value you create, for yourself and for the people around you.'
                : '以人為本：成績唔定義你。每一次練習，都係將困難變成自己創造嘅價值，亦可以幫到身邊嘅人。'}
            </p>
            <div className="mb-4">
              <ContinueCard />
            </div>
            <div id="quick-start" className="mx-auto max-w-md scroll-mt-24 text-center md:mx-0 md:text-left">
              <p id="quick-start-label" className="mb-2 text-lg font-bold text-ink">
                {en ? 'Choose one subject. We begin together' : '揀一科，我哋一齊開始'}
              </p>
              <p className="mb-2 text-sm leading-relaxed text-ink-muted">
                {en ? 'You can stop whenever you need. Your practice is not a test of your worth.' : '需要時隨時可以停。練習唔代表你嘅能力或價值。'}
              </p>
              <p className="mb-4 text-sm font-medium leading-relaxed text-ink">
                {en
                  ? `Visitors can try one free set of ${SESSION_SIZE} questions, then sign in to keep practising for free — signing in never starts a charge. The visitor set does not reset daily.`
                  : `訪客免費試 1 節 ${SESSION_SIZE} 題，之後登入免費繼續，唔會自動收費。訪客額度唔會每日重置。`}
              </p>
              <Link href="/subjects" className="btn-primary mb-3 flex w-full">{en ? 'Start practising' : '開始練習'}</Link>
              <QuickStartGrid labelledBy="quick-start-label" en={en} />
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className="btn-text text-sm"
                >
                  {en ? 'See my progress' : '睇我的進度'}
                </Link>
                <Link
                  href={hero.ctaStartHref}
                  className="btn-secondary text-[15px]"
                >
                  {en ? 'Browse subjects' : '瀏覽科目'}
                </Link>
              </div>
            </div>
          </div>

          <div className="hero-mascot hero-rise hero-rise-2 relative mx-auto hidden w-full max-w-sm justify-center md:flex md:max-w-none">
            {/* 桌面拱形底襯（品牌綠裝飾底，唔載字） */}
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
              ? 'Ten considered questions, not endless drills. No leaderboards, streak pressure or comparison. We talk through each answer with you: what you understood, where it got hard, and one next step you can take.'
              : '十題重判斷，唔使無止境操卷。無排行榜、無連續打卡壓力，亦唔比較同學。我哋同你一齊睇每一題：你明咗邊度、邊度卡住、下一步可以點行。'}
          </p>
          <p className="mt-4">
            <Link
              href="/about#method"
              prefetch={false}
              className="btn-secondary pressable text-sm"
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
            {en ? 'One question, no sign-in. Getting it wrong is fine. See how the explanation walks with you to the next step.' : '唔使登入，做一題。答錯都冇問題，睇吓解析點陪你行到下一步。'}
          </p>
          <BlindTestQuestion />
        </div>
      </section>

      {/* ── 次要入口：筆記／列印／呼吸 ── */}
      <section aria-labelledby="homepage-more" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-more" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink">
            {en ? 'More ways to learn, at your pace' : '其他學習方法，按你節奏'}
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {secondaryEntries.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  prefetch={false}
                  className="group flex items-center gap-4 py-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                  className="block py-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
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
          {counts !== null && <div className="mt-2"><BankCountScope counts={counts} /></div>}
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
              className="btn-text text-sm font-semibold"
            >
              {en ? 'Check any of this' : '逐項查得到'}
            </Link>
            <Link
              href="/transparency"
              prefetch={false}
              className="btn-text text-sm font-semibold"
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
