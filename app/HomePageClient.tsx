'use client'

import { useEffect, useState } from 'react'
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
import SharePracticeButton from '@/components/SharePracticeButton'
import { currentSearch, trackAggregateEvent, withAttribution } from '@/lib/attribution'

// 首頁區塊次序（階段 5 架構表）：Hero（主視覺＋開始）→科目快選→點解咁設計
// →盲測示範→筆記／列印／呼吸次要入口→信任摘要→FAQ。先做嘢，後解釋。
// 科目快選緊貼 hero 文字、喺貓頭鷹之前（手機版單欄時 quick-start 唔會俾
// 主視覺推走出第一屏；桌面版貓頭鷹喺右欄）。

const activeSubjects = getActiveSubjects()
const quickSubjects = quickStartSubjects()
const sessionMins = sessionMinutes()

function QuickStartGrid({ labelledBy, en, search }: { labelledBy: string; en: boolean; search: string }) {
  return (
    <ul aria-labelledby={labelledBy} className="grid grid-cols-2 gap-3">
      {quickSubjects.map((s) => (
        <li key={s.id}>
          <Link
            href={withAttribution(quickStartHref(s.id), search)}
            onClick={() => trackAggregateEvent('practice_start_click', { placement: 'home_quick', subject: s.id })}
            aria-label={en ? `${s.shortEn}: start ${SESSION_SIZE} questions` : `${s.short}：開始 ${SESSION_SIZE} 題`}
            className="btn-secondary pressable flex !min-h-[56px] w-full items-center justify-center py-2 [overflow-wrap:anywhere] text-center text-lg font-semibold tracking-wide"
          >
            {en ? s.shortEn : s.short}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/**
 * 首頁真實介面示範（P2）：用同練習頁一樣嘅版式講價值，
 * 唔用假見證、假排名、Grade Predictor。題目係示範題，標明示範，唔計分。
 * 學生撳「開始練習」先入真題庫；呢度唔扮截圖、唔扮真學生數據。
 */
function PracticeDemo({ en }: { en: boolean }) {
  const options = en
    ? ['It must be true', 'It cannot be true', 'It may or may not be true', 'There is not enough information in the question']
    : ['一定啱', '一定唔啱', '可能啱，可能唔啱', '題目資料唔夠判斷']
  return (
    <div className="rounded-2xl border border-line bg-surface-raised p-5 text-left sm:p-6">
      <div className="question-meta-row">
        <span className="ds-badge ds-badge-info">{en ? 'Demo screen' : '示範畫面'}</span>
        <span className="ds-badge">{en ? 'Question 3 of 10' : '第 3 / 10 題'}</span>
      </div>
      <p className="question-stem">
        {en
          ? 'Every student in a class handed in the homework. Mei is in that class. “Mei handed in the homework” — which is right?'
          : '一班同學全部交咗功課。小美係呢班嘅同學。「小美交咗功課」呢句點睇？'}
      </p>
      <ul className="mt-5 space-y-3" aria-label={en ? 'Demo options' : '示範選項'}>
        {options.map((opt, i) => (
          <li
            key={opt}
            className={`flex min-h-12 items-center gap-3 rounded-[10px] border px-4 py-3 ${
              i === 0 ? 'border-2 border-accent bg-surface-sunken' : 'border-line-strong'
            }`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-sunken text-sm font-bold text-ink-muted">
              {['A', 'B', 'C', 'D'][i]}
            </span>
            <span className="question-option-text text-ink-soft">{opt}</span>
            {i === 0 && <span className="ds-badge ds-badge-success ml-auto shrink-0">{en ? 'Answer' : '答案'}</span>}
          </li>
        ))}
      </ul>
      <div className="question-explanation mt-5 border-t border-line pt-4 text-ink-soft">
        <p className="font-semibold text-ink">{en ? 'How the explanation walks with you' : '解析點陪你行'}</p>
        <p>
          {en
            ? 'First mark the condition: everyone in the class handed it in. Then place Mei inside that group. The conclusion follows step by step, with no guessing.'
            : '先圈條件：全班都交咗。再將小美放返入呢班入面。結論一步一步跟住嚟，唔使估。'}
        </p>
        <p className="ds-progress-note">
          {en
            ? 'Demo question, not scored. In real practice you see which question you are on, and after the set you choose one next step.'
            : '示範題，唔計分。真練習會講清第幾題，做完一節再揀下一步。'}
        </p>
      </div>
      <div className="question-cta-row mt-5">
        <Link href="/subjects" onClick={() => trackAggregateEvent('practice_start_click', { placement: 'home_demo' })} className="btn-primary flex-1 text-base font-bold">
          {en ? 'Start practising' : '開始練習'}
        </Link>
        <Link href="/paper-warrior" prefetch={false} className="btn-secondary flex-1 text-base">
          {en ? 'Printable papers' : '列印練習卷'}
        </Link>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { t, locale } = useLocale()
  const h = t.home
  const counts = useLiveBankCounts()
  const en = locale === 'en'
  const hero = getSeasonalHero(getCurrentSeason(), locale === 'en')
  const pathname = usePathname()
  const [search, setSearch] = useState('')
  useEffect(() => { setSearch(currentSearch()) }, [])

  // /start is rewritten to this same document. Scroll here; do not navigate again.
  useEffect(() => {
    const browserPath = window.location.pathname.replace(/\/$/, '') || '/'
    if (browserPath !== '/start' && pathname !== '/start') return
    document.getElementById('quick-start')?.scrollIntoView({ block: 'start' })
  }, [pathname])

  const secondaryEntries = [
    {
      href: '/notes',
      img: '/illustrations/notes-entry-crop.svg',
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
      body: en ? 'Breathing, sounds, grounding and the time capsule. Resting is part of learning.' : '呼吸、聲音、落地練習同時間囊。休息係學習嘅一部分。',
    },
  ]

  return (
    <div className="command-center min-h-[100svh] bg-surface text-ink-soft">
      <CountdownBanner />

      {/* ── Hero ＋ 科目快選 ── */}
      <section id="homepage-hero" aria-labelledby="homepage-heading" className="relative px-4 pb-10 pt-5 sm:pb-14 sm:pt-8">
        <div className="relative z-10 mx-auto grid max-w-5xl items-start gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:gap-14">
          <div className="hero-rise text-left">
            {/* 手機首屏：吉祥物細尺寸伴隨 h1（六項大改①），快選位置不變、唔推落摺疊下 */}
            <div className="flex items-center justify-start gap-2 md:block">
              <h1 id="homepage-heading" className="font-serif heading-balance mb-4 min-w-0 flex-1 text-[clamp(2rem,9vw,4.25rem)] font-black leading-[1.12] tracking-normal text-ink">
                {/* tracking-normal（唔用 tight）：全形句號前唔好留空位（「唔係背答案 。」）。
                    唔用 whitespace-nowrap：200% 字級下整句 nowrap 會撐爆 320px；
                    cjk-keep 令短語唔喺詞中斷、真係唔夠位先斷。 */}
                {en ? (<><span className="hero-line cjk-keep block">Master the logic,</span><span className="hero-line hero-line-2 cjk-keep block">not memorised answers.</span></>) : (<><span className="hero-line cjk-keep block">掌握邏輯<span className="-ml-[0.36em]">，</span></span><span className="hero-line hero-line-2 cjk-keep block">唔係背<span className="whitespace-nowrap">答案<span className="-ml-[0.36em]">。</span></span></span></>)}
              </h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/illustrations/mascot-owl.svg" alt="" aria-hidden width={714} height={581} className="mascot mb-3 w-14 shrink-0 sm:w-20 md:hidden" />
            </div>
            <div aria-hidden className="hero-line hero-line-3 mb-5 h-[3px] w-14 bg-[var(--color-terracotta)]" />
            <p className="hero-line hero-line-3 reading-pretty mb-3 max-w-xl text-base leading-relaxed text-ink-muted">
              {en
                ? `DSE multiple-choice practice · one set of ${SESSION_SIZE} questions a day, about ${sessionMins} minutes, at your own pace.`
                : `DSE 選擇題練習 · 每日 1 節 ${SESSION_SIZE} 題，約 ${sessionMins} 分鐘。唔使趕，按自己節奏就可以。`}
            </p>
            <p className="hero-line hero-line-4 reading-pretty mb-3 max-w-xl text-sm leading-relaxed text-ink-muted">
              {en
                ? 'Core features are free, with no ads. Larger text, wider line spacing and a quiet mode are built in.'
                : '基本功能免費，冇廣告。可以調大字、疏行距，開安靜模式。'}
            </p>
            <div className="mb-4">
              <ContinueCard />
            </div>
            <div id="quick-start" className="max-w-md scroll-mt-24 text-left">
              <p id="quick-start-label" className="mb-2 text-lg font-bold text-ink">
                {en ? 'Quick start: pick one subject' : '好快開始：揀一科就做得'}
              </p>
              <p className="mb-2 text-sm leading-relaxed text-ink-muted">
                {en ? 'No questionnaire. Tap one subject and begin. You can stop whenever you need. Your practice is not a test of your worth.' : '唔使填問卷，撳一科就開始。需要時隨時可以停。練習唔代表你嘅能力或價值。'}
              </p>
              {/* Miller＋Hick：三步講清流程，學生唔使估下一步去邊。 */}
              <ol className="ux-steps" aria-label={en ? 'How it works: three steps' : '點開始：三步'}>
                <li><b aria-hidden>1</b>{en ? 'Pick one subject' : '揀一科'}</li>
                <li><b aria-hidden>2</b>{en ? `Do ${SESSION_SIZE} questions` : `做 ${SESSION_SIZE} 題`}</li>
                <li><b aria-hidden>3</b>{en ? 'See why, choose next' : '睇解析，揀下一步'}</li>
              </ol>
              <p className="mb-4 text-balance text-sm font-medium leading-relaxed text-ink">
                {en
                  ? `Visitors: one free set of ${SESSION_SIZE} every day. Sign in for unlimited practice. `
                  : `訪客每日免費試 1 節 ${SESSION_SIZE} 題；登入後無限練習。`}
                <Link href={withAttribution('/paper-warrior', search)} prefetch={false} className="font-semibold text-accent underline underline-offset-2">
                  {en ? 'Prefer pen and paper? Sign in for 1 free trial printable paper.' : '想用紙筆做？登入後有 1 份列印練習卷免費試。'}
                </Link>
              </p>
              <p className="mb-4 text-balance text-sm leading-relaxed text-ink-muted">
                {en
                  ? 'Pick a subject, then a topic, and start straight away. Bookmark questions you get wrong and come back to them later.'
                  : '揀科、揀課題、即刻做。未揀中嘅題可以收藏起嚟，之後返嚟再睇。'}
              </p>
              <Link href={withAttribution('/subjects', search)} onClick={() => trackAggregateEvent('practice_start_click', { placement: 'home_hero' })} className="btn-primary mb-3 flex min-h-14 w-full text-lg font-bold">{en ? 'Start practising' : '開始練習'}</Link>
              <QuickStartGrid labelledBy="quick-start-label" en={en} search={search} />
              <div className="mt-4 flex flex-wrap items-center justify-start gap-2">
                <Link href="/subjects" className="btn-text text-sm font-semibold">{en ? `All ${activeSubjects.length} subjects` : `睇晒 ${activeSubjects.length} 科`}</Link>
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className="btn-text text-sm"
                >
                  {en ? 'See my progress' : '睇我的進度'}
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <SharePracticeButton en={en} />
                <Link href={withAttribution('/paper-warrior', search)} className="btn-secondary pressable min-h-12 text-sm font-semibold">
                  {en ? 'Invite a friend: 5 papers each' : '推薦朋友：雙方各送 5 份卷'}
                </Link>
              </div>
            </div>
          </div>

          <div className="hero-mascot hero-rise hero-rise-2 relative mx-auto hidden w-full max-w-sm flex-col items-center justify-center gap-5 md:flex md:max-w-none">
            <div className="home-orbital-core relative w-full max-w-[240px] sm:max-w-[340px] md:max-w-[440px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/illustrations/mascot-owl.svg"
                alt={en ? 'The DSE Level Up owl mascot reading a book' : 'DSE Level Up 吉祥物貓頭鷹睇書'}
                width={714}
                height={581}
                className="mascot relative z-10 w-full"
              />
            </div>
            <aside className="home-intelligence-feed w-full max-w-xl" aria-labelledby="home-feed-title">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 id="home-feed-title" className="text-sm font-semibold tracking-wide text-ink">
                  {en ? 'A calmer way to revise' : '安靜啲嘅溫習方式'}
                </h2>
                <span className="hud-feed-label">{en ? 'THE FACTS' : '平台資料'}</span>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                <li className="hud-feed-item"><span className="hud-feed-mark" aria-hidden="true">25</span><span>{en ? 'subjects with practice' : '科課題練習'}</span></li>
                <li className="hud-feed-item"><span className="hud-feed-mark" aria-hidden="true">10</span><span>{en ? 'questions in a guest daily set' : '訪客每日一節 10 題'}</span></li>
                <li className="hud-feed-item"><span className="hud-feed-mark" aria-hidden="true">∞</span><span>{en ? 'unlimited practice when signed in' : '登入後無限練習'}</span></li>
                <li className="hud-feed-item"><span className="hud-feed-mark hud-feed-mark-word" aria-hidden="true">{en ? 'FREE' : '免費'}</span><span>{en ? 'core features, with no ads' : '基本功能，冇廣告'}</span></li>
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                {en ? 'No ranking, streaks, grade predictions or personalised study plans.' : '冇排名、連續打卡、預測成績或者個人化溫習計劃。'}
              </p>
            </aside>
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

      {/* ── 真實介面示範（P2）：真練習版式，標明示範 ── */}
      <section aria-labelledby="homepage-demo" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-demo" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {en ? 'See how one HKDSE practice question feels' : '睇吓一題 HKDSE 練習點做'}
          </h2>
          <p className="reading-pretty mb-6 mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            {en
              ? 'This is the real practice layout with a demo question. One question at a time, a clear explanation, then one next step you choose.'
              : '呢個係真練習版式，題目係示範。一次一題，解析講清楚，做完再由你揀下一步。'}
          </p>
          <PracticeDemo en={en} />
        </div>
      </section>

      {/* ── 盲測示範 ── */}
      <section aria-labelledby="homepage-blind-test" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-xl">
          <h2 id="homepage-blind-test" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink">
            {en ? 'Try one blind question' : '試一題盲測'}
          </h2>
          <p className="mb-6 mt-2 text-sm leading-relaxed text-ink-muted">
            {en ? 'One question, no sign-in. Not choosing the answer is fine. See how the explanation walks with you to the next step.' : '唔使登入，做一題。未揀中都冇問題，睇吓解析點陪你行到下一步。'}
          </p>
          <BlindTestQuestion />
        </div>
      </section>

      {/* ── 次要入口：筆記／列印／呼吸 ── */}
      <section aria-labelledby="homepage-more" className="border-t border-line px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <h2 id="homepage-more" className="heading-balance font-serif text-2xl font-bold tracking-tight text-ink">
            {en ? 'HKDSE notes and printable papers, at your pace' : 'HKDSE 學科筆記同列印練習卷，按你節奏'}
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {secondaryEntries.map((entry) => (
              <li key={entry.href}>
                <Link
                  href={entry.href}
                  prefetch={false}
                  className="group flex items-center gap-4 py-4 transition-colors hover:text-accent focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {/* eager 載入修正審計量到嘅 naturalWidth 0：
                      chinese.svg／sound-lofi.svg naturalWidth 0（lazy 未載入／wrapper
                      解碼唔可靠）。三張共約 16KB、fetchPriority low，eager 載入唔搶
                      首屏，捲到落嚟已經有圖。 */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={entry.img} alt="" aria-hidden width={320} height={214} loading="eager" fetchPriority="low" decoding="async" className="h-14 w-20 shrink-0 rounded-lg bg-surface-sunken object-contain transition-transform duration-200 group-hover:-translate-y-0.5" />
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
              {counts.mc.toLocaleString()}
              {en ? ' marked instantly' : ' 條即時批改'}
              <span aria-hidden> · </span>
              {counts.written.toLocaleString()}
              {en ? ' self-assessed' : ' 條自評'}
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
