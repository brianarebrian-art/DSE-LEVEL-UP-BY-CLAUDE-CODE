'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight, RotateCcw, Sparkles, Coins,
  Bookmark, Moon, Leaf, Wrench, Network, CloudSun, Wind, ChartColumnIncreasing, Route } from 'lucide-react'
import {
  loadAttempts,
  computeStats,
  clearProgress,
  type ProgressStats,
} from '@/lib/progress'
import { getSubject } from '@/data/subjects'
import { getPracticePerformanceBand, PRACTICE_BAND_LABEL } from '@/lib/practiceBand'
import { useLocale } from '@/lib/i18n'
import { trackAggregateEvent } from '@/lib/attribution'
import { getTopicStats, weakestTopics, winRate, topicLabel, type TopicStatEntry } from '@/lib/topicStats'
import RadarChart from '@/components/RadarChart'
// 第 1 週 · 引擎二：課題掌握度圓環（純 SVG，只顯示百分比，無等級）
import MasteryRing from '@/components/MasteryRing'
import SyncStatus from '@/components/SyncStatus'
import SyncReadyBannerGate from '@/components/SyncReadyBannerGate'
import ErrorDNA from '@/components/ErrorDNA'
// Stage 3 merge (2026-12-11): former /predictor sections, now on this page.
import PracticePerformance from '@/components/PracticePerformance'
import DailyPlan from '@/components/DailyPlan'
// 第 2 週 · 引擎四：今日學習光譜（溫柔每日建議，每日最多 3 條，逐條可撳走）
import GentleSuggestions from '@/components/GentleSuggestions'
// 第 3 週 · 引擎二之二：個人進度時間軸（只同自己上一段時間比）
import PersonalTimeline from '@/components/PersonalTimeline'
import JustOneCard from '@/components/JustOneCard'
import NextStepCard from '@/components/NextStepCard'
import QuietModeToggle from '@/components/QuietModeToggle'
import GoodTodayCard from '@/components/GoodTodayCard'
import PracticeRankCard from '@/components/PracticeRankCard'
import { DashboardSkeleton } from '@/components/Skeleton'
import { useSync } from '@/components/SyncProvider'
import type { Dictionary } from '@/lib/dictionary'
// F-NTM: 今晚唔溫得（本地 until-04:00 開關）
import { isNotTonight, setNotTonight } from '@/lib/notTonight'
import { isRestDayToday } from '@/lib/restDay'
import { useQuiet } from '@/lib/quietMode'
// F-PRG / F-DNA / F-REV: 學習光譜 + 錯因雷達 + 重溫排程（全部純本地數據）
import DailySpectrum from '@/components/DailySpectrum'
import ErrorRadar from '@/components/ErrorRadar'
import ReviewScheduler from '@/components/ReviewScheduler'
// 計劃A §5.6：精進軌跡（純 SVG，真實 localStorage 數據）— light-first
import ProgressTrajectory from '@/components/ProgressTrajectory'
import StudyTimeInsight from '@/components/StudyTimeInsight'
import TodayNote from '@/components/TodayNote'
// SPEC-GAMIFY-P1 §MVP P0：儀表板頂部「最近足跡」橫向列 + 邏輯家園入口。
// 兩者都由既有 localStorage 導出，練習頁零改動（見 lib/logicLog.ts 檔首）。
import TrailStrip from '@/components/TrailStrip'
import ProgressMap from '@/components/ProgressMap'
import { SESSION_SIZE } from '@/lib/entitlements'
import { loadActiveSession, practiceHref, sessionAnswered, type ActiveSession } from '@/lib/sessionResume'
import { SignInBenefits, GuestStorageNote } from '@/components/SignInBenefits'

function relativeTime(ts: number, d: Dictionary['dashboard']): string {
  const diff = Date.now() - ts
  const min = Math.floor(diff / 60000)
  if (min < 1) return d.timeJustNow
  if (min < 60) return `${min}${d.timeMinAgo}`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}${d.timeHrAgo}`
  const day = Math.floor(hr / 24)
  return `${day}${d.timeDayAgo}`
}

export default function DashboardPageClient() {
  const { t, locale } = useLocale()
  const d = t.dashboard
  const en = locale === 'en'
  const router = useRouter()
  const { version } = useSync() // re-read local progress after a cloud pull/merge
  const [stats, setStats] = useState<ProgressStats | null>(null)
  const [guestRun, setGuestRun] = useState<ActiveSession | null>(null)
 const [topics, setTopics] = useState<TopicStatEntry[]>([])
  const [confirmReset, setConfirmReset] = useState(false)
  // F-NTM: 今晚唔溫得 — 開啟時 Dashboard 收起所有推送／計數，只顯示休息畫面
  const [ntm, setNtm] = useState(false)
  const [restDay, setRestDay] = useState(false)
  // UX audit B5 (b): quiet mode also hides the score line and the stat cards.
  const quiet = useQuiet()

  // Read client-only progress after mount (avoids SSR hydration mismatch).
  useEffect(() => {
    const read = () => {
      setStats(computeStats(loadAttempts()))
      setTopics(getTopicStats())
      setGuestRun(loadActiveSession())
    }
    read()
    window.addEventListener('dse:progress-changed', read)
    return () => window.removeEventListener('dse:progress-changed', read)
  }, [version])

  // 錨點（/dashboard#error-dna、#review）要等數據到咗先捲得到。
  // 首次 render 係骨架屏，Next 處理 hash 嗰一刻目標 section 仲未存在 ——
  // 唔補呢一步，由側欄或者本頁「練習表現」卡撳過嚟，會停喺頁頂而唔會有任何錯誤。
  //
  // 捲一次都唔夠：上面十幾個組件各自喺自己嘅 effect 讀 localStorage，陸續出現，
  // 會將目標推落去（實測捲完之後仲差 2,512px）。所以每格重新對準，連續 5 格
  // 冇再郁先停，最多 90 格（約 1.5 秒）。學生自己一郁就即刻放手 —— 佢開始睇嘢，
  // 就唔好再搶佢個畫面。
  useEffect(() => {
    if (!stats || !window.location.hash) return
    const id = window.location.hash.slice(1)
    let raf = 0
    let frames = 0
    let stable = 0
    let lastTop = Number.NaN
    const stop = () => cancelAnimationFrame(raf)
    const tick = () => {
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top
      if (Math.abs(top - lastTop) < 1) stable++
      else {
        stable = 0
        el.scrollIntoView()
      }
      lastTop = el.getBoundingClientRect().top
      if (stable < 5 && ++frames < 90) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const events = ['wheel', 'touchstart', 'keydown'] as const
    for (const e of events) window.addEventListener(e, stop, { once: true, passive: true })
    return () => {
      stop()
      for (const e of events) window.removeEventListener(e, stop)
    }
  }, [stats])

  // F-NTM: 讀取 + 監聽開關（setNotTonight 會派 dse-ntm 事件）
  useEffect(() => {
    const read = () => setNtm(isNotTonight())
    read()
    window.addEventListener('dse-ntm', read)
    return () => window.removeEventListener('dse-ntm', read)
  }, [])

  // UX audit B1 (a), Yuna 2026-09-21: a rest day the student chose is a full rest page, like
  // not-tonight, instead of one quiet card on a page that keeps offering tasks.
  // RestDayPicker dispatches dse-rest-day, so a change in another tab applies here too.
  useEffect(() => {
    const read = () => setRestDay(isRestDayToday())
    read()
    window.addEventListener('dse-rest-day', read)
    return () => window.removeEventListener('dse-rest-day', read)
  }, [])

  // #117：進度全部住喺 localStorage，只可以 mount 之後先讀，所以呢一格必然出現。
  // 原本得一句置中「載入中」，慢機上係一閃而過嘅空白；改為骨架屏，版面唔會跳。
  if (!stats) {
    return (
      <div aria-busy="true">
 <span className="sr-only">{t.common.loading}</span>
 <DashboardSkeleton />
 </div>
    )
  }

  // F-NTM: 休息畫面 — 無題目、無計數、無「落後」暗示；/relax 照常開放；04:00 自動失效
  if (ntm) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-surface text-ink-soft">
 <Moon size={40} aria-hidden className="text-ink-muted" />
 <h1 className="text-2xl font-serif text-ink">{en ? 'Not-tonight mode is on' : '今晚唔溫得模式已開啟'}</h1>
 <p className="text-ink-muted leading-relaxed">
          {en ? 'Rest well tonight. See you tomorrow.' : '今晚好好休息。聽日再見。'}
          <br />
          {en ? 'Your progress has been saved automatically.' : '你嘅進度已自動儲存。'}
        </p>
 <Link
          href="/relax"
          className="min-h-11 inline-flex items-center bg-surface-sunken text-accent border border-accent/30 hover:bg-surface-sunken rounded-xl px-6 py-3 font-medium transition-[colors,transform] duration-100"
        >
          {en ? 'Go to the Breathing Space →' : '去呼吸空間唞一唞 →'}
        </Link>
 <button
          onClick={() => setNotTonight(false)}
          className="min-h-11 text-sm text-ink-muted hover:text-accent underline underline-offset-4 transition-colors"
        >
          {en ? 'Turn off early' : '提早關閉呢個模式'}
        </button>
 <p className="text-xs text-ink-muted">{en ? 'Switches off automatically at 04:00.' : '會喺 04:00 自動關閉。'}</p>
 </div>
    )
  }

  // Rest day: no tasks, no counts. The small link lets a student do one question anyway,
  // and nothing about the choice is recorded.
  if (restDay) {
    const last = stats.recent[0]?.subjectId
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center bg-surface text-ink-soft">
 <Leaf size={40} aria-hidden className="text-ink-muted" />
 <h1 className="text-2xl font-serif text-ink">{en ? 'Today is one of your rest days' : '今日係你自己揀咗嘅休息日'}</h1>
 <p className="text-ink-muted leading-relaxed max-w-sm">
          {en
            ? 'Nothing is waiting for you here. Rest is part of the plan, not a gap in it.'
            : '呢度冇嘢等緊你。休息本身就係計劃嘅一部分，唔係一個缺口。'}
          <br />
          {en ? 'Your progress is saved.' : '你嘅進度已經儲好。'}
        </p>
 <Link
          href="/relax"
          className="min-h-11 inline-flex items-center bg-surface-sunken text-accent border border-accent/30 hover:bg-surface-sunken rounded-xl px-6 py-3 font-medium transition-[colors,transform] duration-100"
        >
          {en ? 'Go to the Breathing Space →' : '去呼吸空間唞一唞 →'}
        </Link>
 <Link
          href={last ? `/practice?subject=${encodeURIComponent(last)}&size=1` : '/subjects'}
          className="min-h-11 inline-flex items-center text-sm text-ink-muted hover:text-accent underline underline-offset-4 transition-colors"
        >
          {en ? 'I still feel like doing one' : '今日想做少少都得'}
        </Link>
 <Link href="/account" className="text-xs text-ink-muted hover:text-accent underline underline-offset-4">
          {en ? 'Change my rest days' : '更改休息日'}
        </Link>
 </div>
    )
  }

  // A subject's name in the active locale (falls back to the stored name).
  const subjName = (subjectId: string, stored: string) => {
    const meta = getSubject(subjectId)
    return meta ? (en ? meta.nameEn : meta.name) : stored
  }

  // 訪客／刷新後：完整進度紀錄只留喺分頁記憶體（lib/progress），刷新就冇，
  // 但課題統計留喺呢部裝置（lib/topicStats），科目頁亦係讀呢份。
  // 兩邊要一致：做過題就顯示真數字，唔好扮「未開始練習」。
  const deviceDone = topics.reduce((sum, e) => sum + e.total, 0)
  const deviceCorrect = topics.reduce((sum, e) => sum + Math.max(0, e.total - e.wrong), 0)
  if (stats.totalAttempts === 0 && deviceDone > 0) {
    const bySubject = new Map<string, { done: number; correct: number }>()
    for (const e of topics) {
      const cur = bySubject.get(e.subjectId) ?? { done: 0, correct: 0 }
      cur.done += e.total
      cur.correct += Math.max(0, e.total - e.wrong)
      bySubject.set(e.subjectId, cur)
    }
    return (
      <div className="min-h-screen px-4 py-12 bg-surface text-ink-soft">
        <div className="max-w-md mx-auto">
          <SyncReadyBannerGate />
          <SyncStatus />
          <h1 className="text-3xl font-serif mb-3 text-ink">{d.title}</h1>
          <p className="text-ink-muted mb-6">
            {en
              ? `You have done ${deviceDone} questions on this device, with ${deviceCorrect} correct. Your next step is below.`
              : `你喺呢部裝置已做 ${deviceDone} 題，揀中 ${deviceCorrect} 題。下一步喺下面。`}
          </p>
          <ul className="mb-8 space-y-2">
            {[...bySubject.entries()].map(([subjectId, v]) => (
              <li key={subjectId} className="flex items-center justify-between rounded-2xl border border-line bg-surface-raised px-5 py-4 text-sm">
                <span className="font-medium text-ink">{subjName(subjectId, subjectId)}</span>
                <span className="text-ink-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {en ? `${v.correct}/${v.done} correct` : `揀中 ${v.correct}/${v.done} 題`}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/sign-in"
            className="btn-primary"
          >
            {en ? 'Sign in to keep practising for free' : '登入免費繼續'} <ArrowRight size={16} />
          </Link>
          <SignInBenefits en={en} className="mt-6" />
          <GuestStorageNote en={en} className="mt-4" />
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link href="/result" className="btn-text">
              {en ? 'See this session’s result' : '睇返今節結果'}
            </Link>
            <Link href="/notes" className="btn-text">
              {en ? 'Read subject notes' : '睇學科筆記'}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const guest = sessionAnswered(guestRun)
  // 進行中的訪客練習不是「尚未開始」。完成一整份之後先計入總表。
  if (stats.totalAttempts === 0 && guest.total > 0 && guestRun) {
    const meta = getSubject(guestRun.subjectId)
    const subjectName = meta ? (en ? meta.nameEn : meta.name) : (en ? 'Practice' : '練習')
    const href = `${practiceHref(
      guestRun.subjectId,
      guestRun.topicFilter,
      guestRun.mode === 'weakness' ? 'weakness' : 'normal',
    )}&resume=1`
    const fill = (template: string, values: Record<string, string | number>) =>
      Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template)
    return (
      <div className="min-h-screen px-4 py-20 bg-surface text-ink-soft">
        <div className="max-w-md mx-auto">
          <SyncReadyBannerGate />
          <SyncStatus />
          <div className="text-center">
            <h1 className="text-3xl font-serif mb-3 text-ink">{d.title}</h1>
            <p className="text-ink-muted mb-3">
              {fill(d.guestLead, { subject: subjectName, n: guest.total })}
            </p>
            {guest.splitKnown && (
              <p className="text-ink-soft mb-3">
                {fill(d.guestSplit, { correct: guest.correct, missed: guest.missed })}
              </p>
            )}
            <p className="text-sm text-ink-muted mb-8">{d.guestNote}</p>
            <Link
              href={href}
              className="inline-flex items-center gap-2 bg-accent-strong hover:bg-accent-hover text-on-accent font-medium px-6 py-3 rounded-xl transition-[colors,transform] duration-100"
            >
              {d.guestCta} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Empty state — no practice yet.
  if (stats.totalAttempts === 0) {
    return (
      <div className="min-h-screen px-4 py-20 bg-surface text-ink-soft">
 <div className="max-w-md mx-auto">
          {/* Even with zero history, let new users bind Google to sync */}
          <SyncReadyBannerGate />
 <SyncStatus />
 <div className="ds-empty text-left">
            {/* 2026-09-03：📊 換成吉祥物（捧杯、瞇眼笑）。
                呢個係「你仲未開始練習」嘅空狀態 —— 即係新用戶第一次入到嚟
                見到嗰版。一個圖表 emoji 喺呢一刻讀落係「你冇數據」；
                一隻捧住杯嘅貓頭鷹讀落係「坐低先」。憲章 §7。
                只擺喺空狀態：有數據嗰個分支係做緊嘢嘅版面，
                而且兩個分支互斥，所以成版永遠最多一隻（規則①）。 */}
            <div className="mb-6 flex justify-center">
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src="/illustrations/mascot-waiting.svg" alt="" aria-hidden width={640} height={533} loading="lazy" className="mascot w-52 rounded-2xl object-cover" />
 </div>
 <h1 className="text-3xl font-serif mb-3 text-ink">{d.title}</h1>
 <p className="text-ink-muted mb-8">
              {d.emptyBody}
            </p>
 <Link
              href="/#quick-start"
              className="btn-primary w-full sm:w-auto"
            >
              {d.emptyCta} <ArrowRight size={16} />
 </Link>
 </div>
          {/* 空狀態只留一個主下一步（揀科目開始）；其他入口等有紀錄先出現。 */}

          {/* 空狀態【必須】有呢張卡 —— 一題都未做過嗰個學生，正正最需要聽到
              「你有嚟過已經算數」。只放喺有數據嗰個分支等於淨係恭喜已經做緊嘅人。 */}
          <GoodTodayCard className="mt-4 text-left" headingLevel={2} />
 </div>
 </div>
    )
  }

  // Radar axes: the user's most-practised topics, each scored by win rate (0–1).
  const radarAxes = [...topics]
    .sort((a, b) => b.total - a.total)
    .slice(0, 6)
    .map((e) => ({ label: topicLabel(e, en), value: winRate(e) }))
  // 第 1 週 · 引擎二：掌握度圓環取練得最多嘅 8 個課題。
  // 上限 8 個係為咗唔好一次過鋪成一版數字牆 —— 資訊過載本身就係壓力源。
  const masteryTopics = [...topics].sort((a, b) => b.total - a.total).slice(0, 8)

  const onRepair = () => {
    // Free for everyone: target the subject of the single weakest topic
    // (fallback: most-practised).
    const weak = weakestTopics({ min: 1, limit: 1 })[0]
    const sid = weak?.subjectId ?? stats.subjects[0]?.subjectId
    if (sid) router.push(`/practice?subject=${sid}&mode=weakness`)
  }

  // P2 數據頁摘要先行：唔再出 KPI 牆同無意義百分比，只留下一步需要嘅數。

  return (
    <div className="min-h-screen px-4 py-12 bg-surface text-ink-soft">
 <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
 <div className="min-w-0 flex-1 basis-48">
 <h1 className="text-3xl sm:text-4xl font-serif mb-1 text-ink">{d.title}</h1>
            {!quiet && (
              <p className="text-ink-muted text-sm">
                {d.subtitleA}{stats.activeDays}{d.subtitleB}{stats.totalCorrect}/{stats.totalQuestions}{d.questionsUnit}
              </p>
 )}
 </div>
          {/* ⚠️ flex-wrap 唔可以剷。2026-09-13 喺 375px 實測：四個掣被 flex 壓到
              75–82px 闊，中文標籤逐字斷行 ——「我嘅收藏」四個字佔咗【五行】
              （實測 0.8 字／行）。唔算橫向爆版，所以 responsive-guard 同
              scrollX 探針都唔會嗌，但喺學生主力裝置上係讀唔到嘅。
              揀 flex-wrap 而唔係 overflow-x-auto：換行乜都見到，橫向捲動會
              令第四個掣（繼續練習 —— 呢一行最重要嗰個）喺窄機收埋咗。 */}
          <div className="flex flex-wrap items-center gap-2">
            {/* 考試日管家入口（報告 v4.0 §7.4：Dashboard 放考試日 brief）。
                擺喺呢度而唔係 Navbar：Navbar 橫向已迫到盡（見該檔實測寬度）。 */}
            <Link
              href="/exam-day"
              className="inline-flex whitespace-nowrap items-center gap-2 bg-surface-raised border border-line-strong text-ink-soft hover:text-ink hover:border-accent/40 px-4 py-2.5 rounded-xl transition-colors text-sm min-h-11"
            >
 <CloudSun size={15} aria-hidden /> {en ? 'Exam-day brief' : '考試日管家'}
            </Link>
            {/* #106 收藏頁入口。刻意唔入 Navbar —— 橫向條 7 條連結已迫到盡（見
                Navbar 檔頭實測寬度），第 8 條會喺 1280px 斷點爆版。 */}
            <Link
              href="/bookmarks"
              className="inline-flex whitespace-nowrap items-center gap-2 bg-surface-raised hover:bg-surface-sunken border border-line-strong text-ink-soft px-4 py-2.5 rounded-xl transition-[colors,transform] duration-100 text-sm min-h-11"
            >
 <Bookmark size={15} aria-hidden /> {en ? 'Saved' : '收藏'}
            </Link>
            {/* F-NTM: 今晚唔溫得開關（柔和款式，唔搶眼） */}
            <button
              onClick={() => setNotTonight(true)}
              title={en ? 'Hide all nudges and counters until 04:00' : '收起所有題目推送同計數，到 04:00 自動恢復'}
              className="inline-flex whitespace-nowrap items-center gap-2 bg-surface-raised hover:bg-surface-sunken border border-line-strong text-accent px-4 py-2.5 rounded-xl transition-[colors,transform] duration-100 text-sm min-h-11"
            >
 <Moon size={15} aria-hidden /> {en ? 'Not tonight' : '今晚唔溫得'}
            </button>
 <Link
              href="/#quick-start"
              onClick={() => trackAggregateEvent('practice_start_click', { placement: 'start_nav' })}
              className="btn-primary whitespace-nowrap text-sm"
            >
              {d.continueP} <ArrowRight size={15} />
 </Link>
 </div>
 </div>

        {/* Phase 1：今日一件事用共用 next-step 契約，唔再一律丟去快選。 */}
        {!quiet && <NextStepCard className="mb-6" />}

        {/* P2 摘要先行：只留下一步需要嘅數，唔出 KPI 牆同無意義百分比。 */}
        {!quiet && (
          <section aria-labelledby="dashboard-summary" className="mb-8 rounded-2xl border border-line bg-surface-raised p-5 text-left">
            <h2 id="dashboard-summary" className="font-serif text-lg font-bold text-ink">
              {en ? 'Where you are, and one next step' : '你去到邊，同下一步'}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-ink-soft">
              {en
                ? `You have done ${stats.totalQuestions} questions, with ${stats.totalCorrect} correct. You practised on ${stats.recentActiveDays} of the last 30 days. Rest days do not erase what you did.`
                : `你已做 ${stats.totalQuestions} 題，揀中 ${stats.totalCorrect} 題。近 30 日有 ${stats.recentActiveDays} 日練過。休息唔會抹走你做過嘅嘢。`}
            </p>
            <div className="question-cta-row mt-4">
              <button type="button" onClick={onRepair} className="btn-secondary flex-1 text-base">
                {en ? 'Revisit one topic together' : '一齊重溫一個課題'}
              </button>
            </div>
            <p className="ds-progress-note">
              {en
                ? 'Detailed records are below. You do not need to read them all to take the next step.'
                : '詳細紀錄喺下面。唔使睇晒，先行下一步都得。'}
            </p>
          </section>
        )}

        {/* Quiet mode toggle (lib/quietMode.ts), placed before the detailed
            records so a student can hide numbers first (UX audit B5 (b)). */}
        {!quiet && <ProgressMap />}

        <QuietModeToggle />

        {/* Cross-device sync status (replaces the old on-device teaser) */}
        <SyncReadyBannerGate />
 <SyncStatus />

        {/* 今日提示（藍圖 02 每日溫習信 + 06 錯題溫和提醒，合併為單一提示位）。
            擺喺數據卡之前：一打開就見到「今日做啲乜」，正正針對 ADHD 嘅啟動困難。
            冇提示時組件自行回傳 null，唔會留低空殼。 */}
        <TodayNote className="mb-10" />

        {/* 今日節奏（Night Study 模板「Today's rhythm」）。
            模板嘅 dashboard 畫咗五格，其餘四格呢頁本身已經有（近 30 日統計卡、
            DailyPlan、錯題 DNA、逐科表現）—— 再畫一次就係同一批數據出兩次。
            真係缺嘅得呢一格。模板第一行係 Focus Mode，Brian 2026-09-05 已剷除
            （536397f），換成練習表現入口。2026-12-11 階段 3 合併：/predictor
            嘅表現段搬咗入本頁（#practice-performance），呢格改做頁內錨點。 */}
        <section className="mb-10 rounded-2xl border border-line bg-surface-raised p-5">
 <h2 className="mb-4 font-serif text-lg text-ink">{en ? "Today's rhythm" : '今日節奏'}</h2>
 <div className="space-y-3">
            {[
              {
                href: '/relax',
                Icon: Wind,
                title: en ? 'Breathing Space' : '呼吸空間',
                body: en ? 'Pause, breathe, and take care of yourself. Rest is part of learning.' : '停一停，呼吸，照顧好自己。休息係學習嘅一部分。',
                cta: en ? 'Breathe' : '去唞',
                tone: 'bg-violet/15 text-violet-strong',
              },
              {
                href: '#practice-performance',
                Icon: ChartColumnIncreasing,
                title: en ? 'Practice performance' : '練習表現',
                body: en ? 'A range, not a label and not a promise, per subject.' : '每科一個範圍，唔係標籤，唔係承諾。',
                cta: en ? 'Have a look' : '睇吓',
                tone: 'bg-accent/15 text-accent',
              },
            ].map(({ href, Icon, title, body, cta, tone }) => (
 <Link
                key={href}
                href={href}
                className="flex min-h-16 items-center gap-4 rounded-xl border border-line bg-surface p-3 transition-colors hover:border-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
 <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
 <Icon size={20} strokeWidth={1.4} aria-hidden />
 </span>
 <span className="min-w-0 flex-1">
 <span className="block font-serif text-base text-ink">{title}</span>
 <span className="block text-sm text-ink-muted">{body}</span>
 </span>
 <span className="inline-flex shrink-0 items-center gap-1 text-sm text-accent">
                  {cta}
                  <ArrowRight size={14} aria-hidden />
 </span>
 </Link>
 ))}
 </div>
 </section>

        {/* 計劃A §5.6：精進軌跡（每日正確率曲線，真實數據） */}
        <ProgressTrajectory />

        {/* F-PRG: 今日學習光譜（3:5:2 建議節奏，真實作答數據） */}
        <DailySpectrum />

        {/* 溫習節奏：時長 + 時段狀態。純本地計算，數據源係 dse_progress 已有欄位 */}
        <StudyTimeInsight />

        {/* 最近足跡 + 家園入口。擺喺 JustOneCard 之前：足跡講嘅係「你去過邊」，
            係回顧；之後嗰幾張卡先開始講「今日做啲乜」。 */}
        <TrailStrip className="mb-6" />

        {/* C6：擺喺「今日計劃」之前 —— 見到成個計劃就無力嗰日，起碼仲有呢條路 */}
        <JustOneCard className="mb-6" />

        {/* 「今日已經好叻」+ 自訂鼓勵語。緊接 JustOneCard 之後：連「只做 1 題」都
            做唔到嗰日，呢張卡係最後一級台階 —— 唔要求任何產出，淨係認低你有嚟過。 */}
        <PracticeRankCard className="mb-6" />
 <GoodTodayCard className="mb-6" />

        {/* 第 2 週 · 引擎四：溫柔每日建議。擺喺「今日計劃」之前 ——
            計劃係一張要做嘅清單，建議係可以撳走嘅一句說話；
            先出可以撳走嗰樣，個節奏先至係「你揀」而唔係「你欠」。 */}
        <GentleSuggestions />

        {/* Today's plan — AI-free: targets the weakest topics with direct drill links */}
        <DailyPlan />

        {/* F-REV: 錯題重溫智能排程（艾賓浩斯 1/3/7/14/30 日，本地數據）
            id 係本頁「練習表現估算」段「下一步」嘅錨點。scroll-mt 避開 fixed Navbar（h-16）。 */}
        <div id="review" className="mb-10 scroll-mt-20">
 <ReviewScheduler />
 </div>

        {/* 高效 ROI — replaces the EXP/rank vanity meter with honest money-and-time
            framing tied to the free-for-everyone mission (no fabricated peer percentiles). */}
        <div className="bg-surface-raised border border-line rounded-2xl p-6 mb-10">
 <div className="flex items-start justify-between gap-3 mb-5 flex-wrap">
 <div>
 <div className="text-xs text-ink-muted mb-1">{en ? 'Your growth, in your own record' : '你嘅成長，只睇你自己嘅紀錄'}</div>
 <div className="text-xl font-medium text-ink">
                {en ? 'Each small step becomes understanding you created' : '每一小步，都變成你自己創造嘅理解'}
              </div>
 </div>
 <span className="inline-flex items-center gap-1.5 text-xs text-accent bg-surface-sunken border border-accent/20 px-3 py-1.5 rounded-full">
 <Coins size={13} /> {en ? 'Core features free, no ads · we learn together' : '基本功能免費，冇廣告 · 我哋一齊學'}
            </span>
 </div>

 <div className="grid sm:grid-cols-2 gap-6 items-center">
 <div>
              {radarAxes.length >= 3 ? (
 <RadarChart axes={radarAxes} />
 ) : (
 <div className="text-center text-sm text-ink-muted py-12">
                  {en
                    ? 'Practise a few more topics, step by step, and this picture of your learning will grow with you.'
                    : '一步一步再練幾個課題，呢幅學習圖會陪你慢慢成長。'}
                </div>
 )}
 </div>
 <div className="text-center sm:text-left">
 <h3 className="mb-1 flex items-center gap-2 text-lg font-medium text-ink">
 <Wrench size={17} aria-hidden className="shrink-0 text-ink-muted" />
                {en ? 'One topic to revisit together' : '一齊重溫一個課題'}
              </h3>
 <p className="text-sm text-ink-muted mb-4">
                {en
                  ? `Build a ${SESSION_SIZE}-question set from a topic that has been hard lately. Hard does not mean you cannot. We look at it together, one question at a time.`
                  : `由最近比較難嘅課題，砌一份 ${SESSION_SIZE} 題練習。難唔代表你唔得，我哋一齊一題一題睇。`}
              </p>
 <button
                onClick={onRepair}
                className="btn-secondary"
              >
 <Sparkles size={16} /> {en ? 'Start with this topic' : '由呢個課題開始'}
              </button>
 </div>
 </div>
 </div>

        {/* ── 第 1 週 · 引擎二：課題掌握度圓環 ────────────────────────────
            規格書 §4.3。資料源 100% 本機 localStorage（lib/topicStats），
            冇新增任何數據表，亦冇任何跨用戶數據。
            排序用「已答題數」而非勝率 —— 用勝率排會令做得最差嘅課題永遠置頂，
            每次開儀表板都被迎面撞一次，違反憲章第 7 條。 */}
        {masteryTopics.length > 0 && (
 <>
 <h2 className="text-lg font-serif mb-1 text-ink">
              {en ? 'Topic practice record' : '課題練習紀錄'}
            </h2>
 <p className="text-xs text-ink-muted mb-4">
              {en
                ? 'Your own record only — nobody else’s numbers appear here.'
                : '只計你自己嘅紀錄 —— 呢度唔會出現其他人嘅數字。'}
            </p>
 <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-10">
 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-6">
                {masteryTopics.map((e) => (
 <MasteryRing
                    /* key 用 `${subjectId}::${topicId}` 複合鍵 —— 同一個 topic id
                       可以喺唔同科目重複出現（例：math 同 m1 都有「概率」）。 */
                    key={e.key}
                    label={topicLabel(e, en)}
                    correct={e.total - e.wrong}
                    total={e.total}
                  />
 ))}
 </div>
              {/* 規格書 §4.3：唔出「未完成」標記，用「持續進步中」代替 */}
              <p className="text-xs text-ink-muted mt-5 text-center leading-relaxed">
                {en
                  ? 'Still growing — every attempt moves a ring.'
                  : '持續進步中 —— 每答一題，就有一個圓環會郁。'}
              </p>
 </div>
 </>
        )}

        {/* 第 2 週 · 引擎三：知識概念網入口（中文指定文言範文十二篇）。
            唔喺 Navbar —— 橫向條實測已迫到 1,024px 斷點。 */}
        <Link
          href="/concept-net"
          className="group block bg-surface-raised hover:bg-surface-sunken border border-line rounded-2xl p-5 mb-10 transition-[colors,transform] duration-100"
        >
 <div className="flex items-center justify-between gap-4">
 <div className="flex items-center gap-4">
 <span className="w-11 h-11 rounded-xl bg-surface-sunken border border-accent/25 flex items-center justify-center shrink-0" aria-hidden>
 <Network size={20} className="text-accent" />
 </span>
 <div>
 <div className="text-sm font-medium text-ink">
                  {en ? 'Concept map' : '知識概念網'}
                </div>
 <div className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'Chinese · the twelve prescribed classical texts'
                    : '中國語文 · 指定文言範文十二篇'}
                </div>
 </div>
 </div>
 <span className="text-xs text-accent shrink-0 group-hover:translate-x-0.5 transition-transform">
              {en ? 'Open the map →' : '睇版圖 →'}
            </span>
          </div>
        </Link>

        <Link
          href="/review/trace"
          className="group block bg-surface-raised hover:bg-surface-sunken border border-line rounded-2xl p-5 mb-10 transition-[colors,transform] duration-100"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-surface-sunken border border-accent/25 flex items-center justify-center shrink-0" aria-hidden>
                <Route size={20} className="text-accent" />
              </span>
              <div>
                <div className="text-sm font-medium text-ink">
                  {en ? 'Prerequisite trace' : '先備回溯'}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'A wrong step walks back two layers, then asks a guiding question'
                    : '答不上的一步會回溯兩層先備，再以問題引導'}
                </div>
              </div>
            </div>
            <span className="text-xs text-accent shrink-0 group-hover:translate-x-0.5 transition-transform">
              {en ? 'Open' : '開始'}
            </span>
          </div>
        </Link>

        {/* 第 3 週 · 引擎二之二：個人進度時間軸。擺喺課題掌握度同錯題指紋之間 ——
            掌握度講「而家點」，時間軸講「同上一段時間比點」，錯題指紋講「點解」。 */}
        <PersonalTimeline />

        {/* 階段 3 合併（2026-12-11）：原 /predictor「練習表現估算」段搬入本頁。
            擺喺時間軸之後、完整錯誤模式之前 —— 先摘要（逐週正確率／錯因分佈／
            各科估算／下一步），再落完整版；唔推低上面嘅今日行動卡。
            quiet mode 收起數字（同統計卡同一原則，UX audit B5 (b)）。 */}
        {!quiet && <PracticePerformance refreshKey={version} />}

        {/* 錯題 DNA 兩件（分佈 ＋ 30 日雷達）包埋一齊，做側欄「錯題 DNA」嘅落腳點。
            冇另開 /error-dna：Brian 2026-09-05 將「溫書地圖」合併返進度頁（536397f），
            另開一頁就係重建佢啱啱合併走嘅嘢。見 components/Sidebar.tsx。 */}
        <section id="error-dna" className="scroll-mt-20">
          {/* Error DNA — distribution of self-diagnosed error causes */}
          <ErrorDNA />

          {/* F-DNA: 錯題 DNA 雷達（30 日三軸分佈 + 規則式洞察） */}
          <div className="mt-6 mb-10">
 <ErrorRadar />
 </div>
 </section>

        {/* Per-subject performance */}
        <h2 className="text-lg font-serif mb-4 text-ink">{d.perSubject}</h2>
 <div className="space-y-3 mb-10">
          {stats.subjects.map((s) => {
            const meta = getSubject(s.subjectId)
            const pct = Math.round(s.accuracy * 100)
            return (
              <Link
                key={s.subjectId}
                href={`/subjects/${s.subjectId}`}
                className="block bg-surface-raised hover:bg-surface-sunken border border-line rounded-xl p-4 transition-[colors,transform] duration-100"
              >
 <div className="flex items-center justify-between mb-2">
 <div className="flex items-center gap-2 font-medium text-ink">
 <span className="text-xs font-medium text-ink-muted">{meta ? (en ? meta.shortEn : meta.short) : '·'}</span>
                    {subjName(s.subjectId, s.subjectName)}
                  </div>
 <div className="flex items-center gap-2">
 <span className="text-xs text-ink-muted">{s.questions}{d.questionsUnit}</span>
                    {/* 2026-09-30（改進循環 2）：刪去「最佳 5**」等級標籤。每節由十題推出的等級不是 DSE 等級。 */}
                  </div>
 </div>
 <div className="flex items-center gap-3">
 <div className="flex-1 h-2 bg-line rounded-full overflow-hidden">
 <div
                      className="h-full w-full origin-left rounded-full bg-accent"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
 </div>
 <span className="text-sm text-ink-muted w-10 text-right" style={{ fontVariantNumeric: 'tabular-nums' }}>{pct}%</span>
 </div>
 </Link>
 )
 })}
 </div>

        {/* Weak topics */}
        {stats.weakTopics.length > 0 && (
 <>
 <h2 className="text-lg font-serif mb-4 text-ink">{d.weakTitle}</h2>
 <div className="bg-surface-sunken border border-gold/25 rounded-2xl p-5 mb-10">
 <div className="space-y-3">
                {stats.weakTopics.map((wt) => (
 <div key={wt.topic} className="flex items-center justify-between text-sm">
 <span className="text-ink-soft">{wt.topic}</span>
 <span className="text-gold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {wt.correct}/{wt.total}{d.weakCorrectA}{Math.round(wt.accuracy * 100)}%{d.weakCorrectB}
                    </span>
 </div>
 ))}
 </div>
 </div>
 </>
        )}

        {/* Recent attempts */}
        <h2 className="text-lg font-serif mb-4 text-ink">{d.recentTitle}</h2>
 <div className="bg-surface-raised border border-line rounded-2xl divide-y divide-line mb-10">
          {stats.recent.map((a, i) => {
            const meta = getSubject(a.subjectId)
            return (
              <div key={i} className="flex items-center justify-between p-4">
 <div className="flex items-center gap-3">
 <span className="text-xs font-medium text-ink-muted tabular-nums">{meta ? (en ? meta.shortEn : meta.short) : '·'}</span>
 <div>
 <div className="text-sm font-medium text-ink">{subjName(a.subjectId, a.subjectName)}</div>
 <div className="text-xs text-ink-muted">{relativeTime(a.timestamp, d)}</div>
 </div>
 </div>
 <div className="flex items-center gap-3">
 <span className="text-sm text-ink-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{a.score}/{a.total}</span>
                  {/* 2026-09-30：原本顯示該節的 DSE 等級（5** 等），改為本節表現字眼。 */}
                  <span className="text-xs text-ink-muted">
                    {(() => {
                      const l = PRACTICE_BAND_LABEL[getPracticePerformanceBand(a.score, a.total)]
                      return locale === 'en' ? l.en : l.zh
                    })()}
                  </span>
 </div>
 </div>
 )
 })}
 </div>

        {/* Reset */}
        <div className="text-center">
          {confirmReset ? (
            <div className="inline-flex items-center gap-3 text-xs flex-wrap justify-center">
 <span className="text-ink-muted">{d.resetConfirm}</span>
 <button
                onClick={() => { clearProgress(); setStats(computeStats([])); setConfirmReset(false) }}
                className="font-medium text-rose hover:text-rose-strong"
              >
                {en ? 'Confirm reset' : '確定清除'}
              </button>
 <button
                onClick={() => setConfirmReset(false)}
                className="text-ink-muted hover:text-ink-soft"
              >
                {en ? 'Cancel' : '取消'}
              </button>
 </div>
 ) : (
 <button
              onClick={() => setConfirmReset(true)}
 className="inline-flex min-h-11 items-center gap-2 text-xs text-ink-muted hover:text-ink-soft transition-colors"
 >
 <RotateCcw size={13} /> {d.resetBtn}
            </button>
 )}
 </div>
 </div>

 </div>
  )
}
