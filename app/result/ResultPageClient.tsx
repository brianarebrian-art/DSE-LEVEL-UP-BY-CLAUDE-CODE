'use client'

import PracticeEstimateWarning from '@/components/PracticeEstimateWarning'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, Share2, RotateCcw, ClipboardCopy, ClipboardCheck } from 'lucide-react'
import { getPracticePerformanceBand, PRACTICE_BAND_LABEL } from '@/lib/practiceBand'
import { discoveriesSince } from '@/lib/discovery/local-store'
import { DISCOVERY_COPY, dimensionShort } from '@/lib/discovery/copy'
import { DIMENSION_BY_ID } from '@/lib/discovery/dimensions'
import type { Discovery } from '@/lib/discovery/types'

import { getSubject } from '@/data/subjects'
import { useLocale } from '@/lib/i18n'
import { useAuthSession } from '@/lib/auth/session'
import { signInWithGoogle } from '@/lib/auth/google-auth'
import { SITE_ORIGIN, OFFICIAL_SOCIAL } from '@/lib/site'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import SignInNote from '@/components/SignInNote'
import { SignInBenefits, GuestStorageNote } from '@/components/SignInBenefits'
import SessionFeedback from '@/components/SessionFeedback'
import { upcomingReviews, type DueItem } from '@/lib/reviewSchedule'
import EncouragementWall from '@/components/EncouragementWall'
import { useQuiet } from '@/lib/quietMode'
import ShareStatsCardButton from '@/components/ShareStatsCardButton'
import { type DailyStatsCardData } from '@/components/DailyStatsCard'
import { buildCauseCardData } from '@/lib/causeCard'
import { resultNextSteps } from '@/lib/resultNextSteps'
import { breakdownFromLegacy, weakestFromBreakdown, type TopicBreakdown } from '@/lib/resultSummary'
import { withFromResult } from '@/lib/practiceCount'
import { isAuthUiEnabled, mayStartGuestPractice } from '@/lib/guestPracticeQuota'
import { getReverseLog } from '@/lib/reverseLog'
import { formatStudyDay, hkDayString } from '@/lib/hkTime'
import SpotIcon from '@/src/components/ui/SpotIcon'
import { trackAggregateEvent } from '@/lib/attribution'

interface TopicResult {
  topic: string
  correct: number
  total: number
}

type TierKey = 'easy' | 'medium' | 'hard'
type DifficultyResults = Record<TierKey, { correct: number; total: number }>

interface StoredResult {
  score: number
  total: number
  subjectId?: string
  subjectName?: string
  topicFilter?: string | null
  topicResults: TopicResult[]
  difficultyResults?: DifficultyResults
  elapsed: number
  /** 呢一節嘅開始時間。舊記錄冇呢欄，發現卡就唔顯示（唔會估）。 */
  startedAt?: number
  /** 覆核用逐題答案。舊記錄冇呢欄，覆核就靜靜跳過。 */
  submitted?: { questionId: string; selectedZh: string | null }[]
  /** 課題顯示名稱 → 課題 id（2026-09-30 起）。舊記錄冇呢欄，就唔出「練返最弱課題」。 */
  topicIds?: Record<string, string>
  wrong?: number
  skipped?: number
  topicBreakdown?: TopicBreakdown[]
}

/**
 * Parses `dse_result`. Returns null for anything unusable instead of throwing.
 *
 * The key is not only written by PracticeSession: DataPortability imports it
 * from a backup file after checking only that it is an object, and a student can
 * edit it by hand. A malformed value previously threw inside the mount effect
 * (JSON.parse) or during render (`topicResults.map` on undefined), taking the
 * whole page down. An unusable record is now treated the same as no record.
 *
 * Bounds match `isPossibleAttempt` in lib/progress.ts.
 */
export function readStoredResult(raw: string | null): StoredResult | null {
  if (!raw) return null
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof d !== 'object' || d === null) return null
  const { score, total, topicResults, elapsed } = d as Record<string, unknown>
 if (typeof score !== 'number' || typeof total !== 'number') return null
 if (!Number.isInteger(total) || total <= 0) return null
  if (!Number.isInteger(score) || score < 0 || score > total) return null
  if (!Array.isArray(topicResults)) return null
  if (typeof elapsed !== 'number' || !Number.isFinite(elapsed)) return null
  return d as StoredResult
}

/** 服務端覆核狀態。null = 未覆核／覆核唔到（一律靜靜收起，唔嘈學生）。 */
type VerifyState = { ok: true } | { ok: false; score: number; total: number } | null

function useCountUp(target: number, duration = 1500) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    // ⚠️ 滾動計數【只係裝飾】，個數字本身係事實 —— 唔可以因為動畫冇行完而顯示錯。
    //
    // 2026-08-20 實測到嘅缺陷：requestAnimationFrame 喺分頁隱藏時完全唔會 fire，
    // 而最終值以前只由動畫最後一幀寫入。所以學生做完卷、結果頁一載入就切走去覆
    // message，返嚟會見到「0 / 20．0%」—— 一個話佢攞零分嘅結果頁。
    //
    // 三重保障：① 隱藏分頁直接落最終值，唔開動畫；② 尊重減少動態偏好（同
    // globals.css 嘅 prefers-reduced-motion 一致，亦係 SEN 要求）；③ 就算動畫
    // 中途被節流，到期一定用 setTimeout 落定最終值。
    if (typeof window === 'undefined') { setVal(target); return }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reduceMotion || document.hidden) { setVal(target); return }

    let raf = 0
    let start: number | null = null
    const step = (ts: number) => {
      if (start === null) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      setVal(Math.round(progress * target))
      if (progress < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    // 保險網：setTimeout 喺隱藏分頁只會被節流，唔會完全唔行。
    const settle = setTimeout(() => setVal(target), duration + 250)

    return () => { cancelAnimationFrame(raf); clearTimeout(settle) }
  }, [target, duration])
  return val
}

export default function ResultPageClient() {
  const { t, locale } = useLocale()
  const { user, status } = useAuthSession()
  const r = t.result
  const [result, setResult] = useState<StoredResult | null>(null)
  // Whether localStorage has been read yet. Before the mount effect runs (and in
  // the server-rendered HTML) `result` is null, so without this flag every visit
  // painted "no result found" first, including right after finishing a session.
  const [checked, setChecked] = useState(false)
  const [verify, setVerify] = useState<VerifyState>(null)
  const [shared, setShared] = useState(false)
  const [reportCopied, setReportCopied] = useState(false)
  const [siteHost, setSiteHost] = useState('')
  // Captured once on mount so the share card and the teacher report share the
  // Hong Kong study day without calling Date.now during render.
  const [studyAt, setStudyAt] = useState<number | null>(null)
  // Quiet mode hides the encouragement wall (UX audit B5, Yuna 2026-09-26).
  const quiet = useQuiet()

  // Hydrate the result from localStorage on mount. This must run client-side
  // (reading during render would mismatch the SSR'd HTML), so setState here is intentional.
  // Server verify only for signed-in users (Fluid Active CPU — bank reload is costly).
  useEffect(() => {
    const now = Date.now()
    setStudyAt(now)
    setSiteHost(window.location.host)
    let raw: string | null = null
    try {
      raw = localStorage.getItem('dse_result')
    } catch {
      /* storage blocked (some private modes / site-data settings) */
    }
    const data = readStoredResult(raw)
    setChecked(true)
    if (!data) return
    setResult(data)

    if (status !== 'authenticated') return
    if (!data.submitted?.length || !data.subjectId) return
    const ctrl = new AbortController()
    fetch('/api/result/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subjectId: data.subjectId, answers: data.submitted }),
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((v: { verified?: boolean; score?: number; total?: number; unmatched?: number } | null) => {
        if (!v?.verified || typeof v.score !== 'number' || typeof v.total !== 'number') return
        // 有題目已不在覆核答案表（收起、凍結後未納入、或已刪去）。這不是同一份卷，
        // 不用較少的題數覆蓋學生剛得到的分數。
        if ((v.unmatched ?? 0) > 0) return
        if (v.score === data.score && v.total === data.total) {
          setVerify({ ok: true })
          return
        }
        // 唔一致：既然文案講「以伺服器為準」，畫面就要真係跟伺服器 ——
        // 大字留住舊數、細字話你聽真數，等於同一版嘢自己講兩個答案。
        setVerify({ ok: false, score: v.score, total: v.total })
        // 統一全頁分數：wrong/skipped 跟伺服器 score/total 重算，
        // 課題／難度拆分唔知邊題改咗，寧願收起都唔出矛盾數字。
        const skipped = Math.min(
          typeof data.skipped === 'number' ? data.skipped : (data.submitted?.filter((s) => s.selectedZh === null).length ?? 0),
          Math.max(0, v.total - v.score),
        )
        setResult({
          ...data,
          score: v.score,
          total: v.total,
          skipped,
          wrong: Math.max(0, v.total - v.score - skipped),
          topicBreakdown: undefined,
          difficultyResults: undefined,
          topicResults: [],
        })
      })
      .catch(() => {
        /* 離線／中斷 —— 覆核係額外保障，唔係必要條件 */
      })
    return () => ctrl.abort()
  }, [status])

  const displayScore = useCountUp(result?.score ?? 0, 280) // Phase 4：短 enter，唔慶祝

  // After the free unsigned set, practise-again must go through Google (Fluid CPU).
  const guestMustSignIn =
    isAuthUiEnabled() &&
    status === 'unauthenticated' &&
    !mayStartGuestPractice({ authStatus: status, authUiEnabled: true })

  // 聚合量度：未登入結果頁登入／同步提示出現一次；dismiss 只計明確次要行動。
  const signupPromptViewedRef = useRef(false)
  useEffect(() => {
    if (signupPromptViewedRef.current) return
    if (!checked || !result || status !== 'unauthenticated') return
    signupPromptViewedRef.current = true
    trackAggregateEvent('signup_prompt_view', { placement: 'result_signup_prompt' })
  }, [checked, result, status])

  if (!checked) {
    return (
      <div aria-busy="true" className="min-h-[55dvh] grid place-items-center px-4 bg-surface">
 <span className="sr-only">{t.common.loading}</span>
 <div className="w-full max-w-md h-48 rounded-2xl bg-surface-sunken animate-pulse" />
 </div>
    )
  }

  if (!result) {
    // Nielsen H5／H9：唔再直跳 /practice（無 subject 會落 MissingSubject）——
    // 空結果頁主 CTA 去科目總覽；次要先睇進度／接返上次。
    return (
      <div className="min-h-[55dvh] grid place-items-center px-4 py-12 bg-surface">
 <section className="w-full max-w-md bg-surface-raised border border-line rounded-2xl p-6 text-center">
 <h1 className="text-lg font-semibold text-ink">{r.emptyTitle}</h1>
 <p className="mt-3 text-sm leading-relaxed text-ink-muted">{r.emptyBody}</p>
 <div className="mt-6 grid gap-3">
 <Link
              href="/subjects"
              className="flex items-center justify-center gap-2 bg-accent-strong hover:bg-accent-hover text-on-accent font-medium py-3.5 rounded-xl transition-[colors,transform] duration-100"
            >
              {r.emptyStart} <ArrowRight size={16} />
 </Link>
 <Link
              href="/dashboard"
              className="flex items-center justify-center bg-surface-raised hover:bg-surface-sunken border border-line-strong text-ink-soft py-3.5 rounded-xl transition-[colors,transform] duration-100"
            >
              {r.emptyProgress}
            </Link>
 <Link
              href="/#quick-start"
              className="text-sm text-ink-muted underline-offset-2 hover:text-accent hover:underline"
            >
              {locale === 'en' ? 'Continue where you left off' : '接返上次練習'}
            </Link>
 </div>
 </section>
 </div>
    )
  }

  // 跳過唔係答錯：新記錄有 wrong/skipped；舊記錄用 submitted 數跳過；
  // 再舊就冇得拆，照舊 wrong = total - score、skipped = 0，唔估。
  const submittedSkipped = Array.isArray(result.submitted)
    ? result.submitted.filter((s) => s.selectedZh === null).length
    : null
  const skippedCount =
    typeof result.skipped === 'number' && typeof result.wrong === 'number' &&
    result.score + result.wrong + result.skipped === result.total
      ? result.skipped
      : submittedSkipped !== null && submittedSkipped <= result.total - result.score
        ? submittedSkipped
        : 0
  const wrongCount = result.total - result.score - skippedCount
  const answeredCount = result.score + wrongCount
  const breakdown: TopicBreakdown[] =
    Array.isArray(result.topicBreakdown) &&
    result.topicBreakdown.reduce((n, r) => n + r.correct + r.wrong + r.skipped, 0) === result.total
      ? result.topicBreakdown
      : breakdownFromLegacy(result.topicResults)
  const weakest = weakestFromBreakdown(breakdown)
  const barWidth = answeredCount > 0 ? Math.round((result.score / answeredCount) * 100) : 0
  // 2026-09-30（改進循環 2）：原本由十題推出 DSE 等級（5**、5* …），又畫等級刻度、
  // 「距離下一級差幾分」。十題改寫題撐唔起一個考評局等級，所以改為只講本節表現。
  const band = getPracticePerformanceBand(result.score, answeredCount)
  const bandLabel = locale === 'en' ? PRACTICE_BAND_LABEL[band].en : PRACTICE_BAND_LABEL[band].zh
  const formatTime = (s: number) => `${Math.floor(s / 60)}${r.timeMin}${s % 60}${r.timeSec}`

  // Subject name in the active locale (falls back to the stored name).
  const subjMeta = result.subjectId ? getSubject(result.subjectId) : undefined
  const subjName = subjMeta
    ? (locale === 'en' ? subjMeta.nameEn : subjMeta.name)
    : (result.subjectName ?? r.defaultSubject)

  // 中文科診斷警示：在 L2–3 基礎鞏固題全對（100%），卻在任何 L4/L5+ 題失手時觸發。
  // 戳破「答對基礎題 ≠ 5**」的錯覺；文意推論措辭只適用於中文閱讀，故僅限中文科。
  const dr = result.difficultyResults
  const baseAllCorrect = !!dr && dr.easy.total > 0 && dr.easy.correct === dr.easy.total
 const higherHasMiss =
 !!dr && (dr.medium.correct < dr.medium.total || dr.hard.correct < dr.hard.total)
  const showChineseWarning = result.subjectId === 'chinese' && baseAllCorrect && higherHasMiss

  // 戰績卡真數據 —— 只用 REAL session 數據；無虛構 JUPAS/搶分數/streak。
  // Morandi share colours（同 DailyStatsCard SHARE_CARD_COLORS；html2canvas 要字面 hex）
  const tierMeta: { key: TierKey; label: string; color: string }[] = [
    { key: 'easy', label: locale === 'en' ? 'Foundation questions' : '基礎題', color: '#7A9E7E' },
    { key: 'medium', label: locale === 'en' ? 'Standard questions' : '標準題', color: '#B8956F' },
    { key: 'hard', label: locale === 'en' ? 'Harder questions' : '較難題', color: '#8A9FB8' },
  ]
  const cardTiers = dr
    ? tierMeta.filter((m) => dr[m.key].total > 0).map((m) => ({ label: m.label, correct: dr[m.key].correct, total: dr[m.key].total, color: m.color }))
    : []
  const bestTopic = breakdown.find(
    (r) => r.correct > 0 && r.wrong === 0 && r.topic !== weakest?.topic,
  )
  const worstTopic = weakest ?? undefined
  const cardData: DailyStatsCardData = {
    date: formatStudyDay(studyAt ?? 0, locale === 'en'),
    subject: subjName,
    questionsDone: result.total,
    accuracy: answeredCount > 0 ? Math.round((result.score / answeredCount) * 100) : 0,
    correctCount: result.score,
    totalCount: result.total,
    timeSpent: formatTime(result.elapsed),
    avgPerQuestion: formatTime(Math.round(result.elapsed / Math.max(1, result.total))),
    tiers: cardTiers,
    strengthTopic: bestTopic?.topic,
    focusTopic: worstTopic?.topic,
    siteUrl: siteHost || SITE_ORIGIN.replace(/^https:\/\//, ''),
  }
  // UX audit A2 (c): the cause card, shared instead of the score card by default.
  // null when no cause was recorded today in this subject (lib/causeCard.ts).
  const causeCardData = result.subjectId
    ? buildCauseCardData(getReverseLog(), result.subjectId, { date: cardData.date, subject: subjName, siteUrl: cardData.siteUrl })
    : null

  // ── Teacher hand-in report. Fills the fixed template with real diagnostic data;
  // Name/Class stay as blanks for the student to complete.
  const buildTeacherReport = (): string => {
    const divider = '-'.repeat(50)
    const date = hkDayString(studyAt ?? 0)
    const weakLines = weakest
      ? [{ topic: weakest.topic, correct: weakest.correct, total: weakest.correct + weakest.wrong }]
      : []
    const en = locale === 'en'
    const weaknesses = weakLines.length
      ? weakLines.map((tr) => `- ${tr.topic} (${tr.correct}/${tr.total})`).join('\n')
      : en ? '- None — consistent accuracy across all topics' : '- 無 —— 各課題表現一致'
    const topWeak = weakLines[0]?.topic
    const actions = topWeak
      ? en
        ? `Read the worked solutions for ${weakLines.map((w) => w.topic).join(' and ')} next, then try another set on the same topic, step by step. A wrong answer is not failure. It is a chance to see clearly.`
        : `下一步先睇 ${weakLines.map((w) => w.topic).join('、')} 嘅詳解，再一步一步做一組同課題練習。答錯唔係失敗，係睇清楚嘅機會。`
      : en
        ? 'Keep going: try a timed set to practise exam pacing.'
        : '保持節奏：試做一份計時練習，練習考試步速。'
    return [
      en ? '[DSE Level Up — Practice record to share with my teacher]' : '【DSE Level Up — 練習紀錄，分享畀老師】',
      divider,
      en ? 'Student Name: ____________________' : '學生姓名：____________________',
      en ? 'Class & No.: ____________________' : '班別及學號：____________________',
      `${en ? 'Date' : '日期'}: ${date}`,
      `${en ? 'Subject Evaluated' : '評估科目'}: ${subjName}`,
      divider,
      `${en ? 'Chosen' : '揀中'}: ${result.score}/${result.total}${skippedCount ? ` (${en ? 'skipped' : '跳過'} ${skippedCount})` : ''}`,
      `${en ? 'This session' : '本節表現'}: ${bandLabel}`,
      en ? 'Topics I would like to revisit together:' : '我想一齊重溫嘅課題：',
      weaknesses,
      `${en ? 'One next step I can take' : '我可以行嘅下一步'}: ${actions}`,
      divider,
      en ? '*Generated by DSE Level Up — free DSE practice for everyone.' : '*由 DSE Level Up 生成 —— 免費 DSE 練習，人人可用。',
    ].join('\n')
  }

  const copyTeacherReport = () => {
    navigator.clipboard.writeText(buildTeacherReport()).then(() => {
      setReportCopied(true)
      setTimeout(() => setReportCopied(false), 2000)
 })
 }

 return (
 <div className="min-h-screen px-4 py-10 bg-surface text-ink-soft">
 <div className="max-w-2xl mx-auto space-y-6">

        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center gap-0.5 font-semibold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent">
            <ChevronLeft size={20} aria-hidden />
            {locale === 'en' ? 'Home' : '主頁'}
          </Link>
          <p className="min-w-0 line-clamp-2 break-words text-right text-sm font-semibold text-ink">{subjName}</p>
        </div>
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${result.total}, minmax(0, 1fr))` }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={result.total}
          aria-valuenow={result.total}
          aria-label={locale === 'en' ? 'Progress' : '進度'}
        >
          {Array.from({ length: result.total }, (_, i) => (
            <span key={i} className="fill-bar h-2 origin-left rounded-full bg-accent" style={{ animationDelay: `${i * 40}ms` }} />
          ))}
        </div>
        <p className="-mt-4 text-right text-xs text-ink-muted">{result.total} / {result.total}</p>

        <section className="achievement-pop rounded-[var(--radius-card)] border border-line bg-surface-raised px-5 pb-6 pt-6 text-center">
          {/* 官方吉祥物慶祝姿勢（綠 hoodie，跟首頁同一隻） */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/mascot-celebrate.svg" alt="" aria-hidden width={640} height={515} className="mascot mx-auto mb-2 w-44 rounded-2xl object-cover sm:w-52" />
          <h1 className="font-serif text-[1.875rem] font-bold leading-snug text-ink">
            {locale === 'en'
              ? `These ${result.total} questions are done. You took this step.`
              : `呢份 ${result.total} 題已完成。你已經行咗呢一步。`}
          </h1>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-[var(--radius-control)] bg-surface-sunken px-2 py-3">
              <b className="block text-[2.125rem] font-semibold leading-tight text-success">{result.score}</b>
              <span className="text-sm text-ink-muted">{locale === 'en' ? 'Chosen' : '揀中'}</span>
            </div>
            <div className="rounded-[var(--radius-control)] bg-surface-sunken px-2 py-3">
              <b className="block text-[2.125rem] font-semibold leading-tight text-ink">{wrongCount}</b>
              <span className="text-sm text-ink-muted">{locale === 'en' ? 'Not chosen' : '未揀中'}</span>
            </div>
            <div className="rounded-[var(--radius-control)] bg-surface-sunken px-2 py-3">
              <b className="block text-[2.125rem] font-semibold leading-tight text-ink">{skippedCount}</b>
              <span className="text-sm text-ink-muted">{locale === 'en' ? 'Skipped' : '跳過'}</span>
            </div>
          </div>
          {skippedCount > 0 && (
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {locale === 'en'
                ? `You skipped ${skippedCount} this session. Skips do not count as wrong. Pick one and read its explanation slowly.`
                : `今節跳過咗 ${skippedCount} 題，唔計答錯。可以揀一題慢慢睇解析。`}
            </p>
          )}
          <a href="#result-review" className="mt-5 flex h-14 w-full items-center justify-center rounded-[var(--radius-control)] bg-accent-strong text-[17px] font-bold text-on-accent focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent">
            {locale === 'en' ? 'Review the explanations' : '睇返解析'}
          </a>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {!guestMustSignIn && (
              <Link href={result.subjectId ? `/practice?subject=${encodeURIComponent(result.subjectId)}` : '/#quick-start'} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
                {locale === 'en' ? 'Practise another set' : '再練一節'}
              </Link>
            )}
            <Link href="/subjects" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
              {locale === 'en' ? 'Pick another topic' : '揀其他課題'}
            </Link>
          </div>
          {guestMustSignIn && (
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {locale === 'en' ? 'Visitors get one set of 10 questions a day. ' : '訪客每日 1 節 10 題。'}
              <button type="button" onClick={() => { void signInWithGoogle(result.subjectId ? `/practice?subject=${encodeURIComponent(result.subjectId)}` : '/practice') }} className="inline-flex min-h-11 items-center font-medium text-ink underline underline-offset-4">
                {locale === 'en' ? 'Sign in for unlimited practice and, after you agree, sync' : '登入後無限練習，同意後先同步'}
              </button>
              {locale === 'en' ? ', or come back tomorrow. Mood records are never uploaded.' : '，或者明日再嚟。情緒記錄唔上雲。'}
            </p>
          )}
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-surface-sunken p-4 pr-16 text-sm leading-relaxed text-ink-muted">
          <p>
            {guestMustSignIn
              ? locale === 'en'
                ? 'Today’s free set is done. Sign in for unlimited practice, or come back tomorrow.'
                : '今日免費嗰節做完喇。登入後無限練習，或者明日再嚟。'
              : locale === 'en'
                ? 'To keep this progress, sync with Google. Skipping is fine — you can start another set whenever you want.'
                : '想記住進度，可用 Google 同步。唔同步都得，隨時可以再開另一份。'}
          </p>
          {guestMustSignIn && (
            <>
              <SignInBenefits en={locale === 'en'} className="mt-3" />
              <GuestStorageNote en={locale === 'en'} className="mt-3" />
            </>
          )}
          {status !== 'authenticated' && !user && !guestMustSignIn && (
            <button
              type="button"
              onClick={() => { void signInWithGoogle('/result') }}
              className="mt-3 flex h-12 w-full items-center justify-center rounded-[var(--radius-control)] border border-accent bg-surface-raised text-base font-bold text-ink focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {guestMustSignIn
                ? locale === 'en'
                  ? 'Continue with Google'
                  : '用 Google 繼續'
                : locale === 'en'
                  ? 'Sync with Google (optional)'
                  : '用 Google 同步（可選）'}
            </button>
          )}
        </section>

        {/* Subject context */}
        {(result.subjectName || subjMeta) && (
          <div className="text-center text-sm text-ink-muted">
            {subjName}{r.mixedResult}
          </div>
        )}

        {/* 本節表現：先講答對幾多，再用中性字眼講表現。冇 DSE 等級、冇獎盃。 */}
        <div className="bg-surface-raised border border-line rounded-2xl p-8 text-center">
          {/* 2026-09-30（LOOP 42）：此頁原本冇 h1，讀屏用戶以標題導航時由 h2 開始。 */}
          <p className="mb-2 text-sm font-medium text-ink-muted">{locale === 'en' ? 'This session' : '本節分數'}</p>
 <p className="text-ink-muted mb-4 text-sm" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {locale === 'en' ? `${displayScore} of ${result.total} chosen` : `揀中 ${displayScore} / ${result.total}`}
          </p>

 <p className="mb-2 text-base text-ink">
            {r.bandLead}
            <strong className="font-medium">{bandLabel}</strong>
 </p>
 <p className="max-w-md mx-auto mb-6 text-xs leading-relaxed text-ink-muted">
            {band === 'insufficient' ? r.bandTooFew : r.bandNote}
          </p>
          <div className="mx-auto mb-6 max-w-md"><PracticeEstimateWarning /></div>

          {/* 服務端覆核結果。語氣係【安心】唔係【監察】—— 呢個數係核對過嘅，
              你可以信。對唔上時亦唔指控學生（答案庫本身就喺瀏覽器，覆核擋唔到
              有心人），只講「以覆核為準」，最常見成因其實係舊 bundle 或者題庫更新。 */}
          {verify !== null && (
            <p className="text-ink-muted text-xs leading-relaxed mb-4">
              {verify.ok
                ? locale === 'en'
                  ? ' Re-marked against the question bank on our server — same result.'
                  : ' 已用伺服器上嘅答案庫重批一次，結果一樣。'
                : locale === 'en'
                  ? `Re-marked against the bank on our server — the figure above is the server's (${verify.score}/${verify.total}). Usually this just means the question bank was updated since your page loaded.`
                  : `已用伺服器上嘅答案庫重批，上面顯示嘅係伺服器嘅結果（${verify.score}/${verify.total}）。通常只係題庫喺你開頁之後更新過。`}
            </p>
 )}

 </div>

        {/* 完卷兩條問題（審計 #8，創辦人回覆 5a、草稿「5 ok」，2026-10-04）：分數下面，可以唔答。 */}
        {result.subjectId && <SessionFeedback subjectId={result.subjectId} total={result.total} />}

        {/* 下一步（UX 循環 LOOP 7，2026-09-30）：原本在頁底、教師報告及 IG 卡之後（360×800 實測 y≈2,470）。
            現在緊接分數之後。規則見 lib/resultNextSteps.ts。 */}
        {(() => {
          const steps = resultNextSteps({
            ...result,
            topicResults: breakdown.map((r) => ({ topic: r.topic, correct: r.correct, total: r.correct + r.wrong })),
            log: getReverseLog(),
          })
          const en = locale === 'en'
          if (guestMustSignIn) {
            return (
              <nav aria-label={en ? 'Next steps' : '下一步'} className="no-print space-y-3">
                <p className="text-sm leading-relaxed text-ink-muted">
                  {en
                    ? 'Today’s free set is done. Sign in for unlimited practice, or come back tomorrow for another free set. Basic features are free with no ads, and signing in never starts a charge.'
                    : '今日免費嗰節做完喇。登入後無限練習，或者明日再嚟做多一節。基本功能免費，冇廣告，登入唔會自動收費。'}
                </p>
                <button
                  type="button"
                  onClick={() => { void signInWithGoogle(withFromResult(steps.retryHref)) }}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-strong py-3 font-medium text-on-accent transition-[colors,transform] duration-100 hover:bg-accent-hover"
                >
                  {en ? 'Continue with Google' : '用 Google 繼續'}
                </button>
                <Link
                  href="/notes"
                  onClick={() => trackAggregateEvent('signup_prompt_dismiss', { placement: 'result_signup_prompt', secondary_action: 'notes' })}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised py-3 text-ink-soft transition-[colors,transform] duration-100 hover:bg-surface-sunken"
                >
                  {en ? 'Read subject notes (no sign-in needed)' : '睇學科筆記（唔使登入）'} <ArrowRight size={16} aria-hidden />
                </Link>
                <Link
                  href={result.subjectId ? `/paper-warrior?subject=${encodeURIComponent(result.subjectId)}` : '/paper-warrior'}
                  onClick={() => trackAggregateEvent('print_entry_click', { placement: 'result', ...(result.subjectId ? { subject: result.subjectId } : {}) })}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-center text-ink-soft transition-[colors,transform] duration-100 hover:bg-surface-sunken"
                >
                  {en ? 'Try the same subject on paper. Every account gets 1 free trial printable paper.' : '用紙筆做同一科。每個帳戶有 1 份列印卷免費試。'}
                </Link>
              </nav>
            )
          }
          return (
            <nav aria-label={en ? 'Next steps' : '下一步'} className="no-print space-y-3">
              {steps.weakest && (
                <Link
                  href={withFromResult(steps.weakest.href)}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-gold/50 bg-surface-sunken px-4 py-3 text-ink transition-colors hover:border-gold"
                >
 <span className="min-w-0">
 <span className="block text-xs text-ink-muted">
                      {en ? `Needs consolidating this time: ${steps.weakest.correct}/${steps.weakest.total}` : `今次較需要鞏固：${steps.weakest.correct}/${steps.weakest.total}`}
                    </span>
 <span className="block font-medium">
                      {en ? `Practise ${steps.weakest.label}` : `練返「${steps.weakest.label}」`}
                    </span>
 </span>
 <ArrowRight size={16} aria-hidden className="shrink-0 text-gold" />
 </Link>
              )}
              {steps.cause && (
                <Link
                  href={withFromResult(steps.cause.href)}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-ink transition-colors hover:border-gold"
                >
 <span className="min-w-0">
 <span className="block text-xs text-ink-muted">
                      {en ? `You chose this cause ${steps.cause.count} time${steps.cause.count > 1 ? 's' : ''} this session` : `今節揀咗 ${steps.cause.count} 次呢個錯因`}
                    </span>
 <span className="block font-medium">
                      {en ? `Practise against: ${dimensionShort(steps.cause.cause, true)}` : `專練「${dimensionShort(steps.cause.cause, false)}」`}
                    </span>
 </span>
 <ArrowRight size={16} aria-hidden className="shrink-0 text-ink-muted" />
 </Link>
 )}
 <div className="grid grid-cols-2 gap-3">
 <Link
                  href={withFromResult(steps.retryHref)}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent-strong py-3 font-medium text-on-accent transition-[colors,transform] duration-100 hover:bg-accent-hover"
                >
 <RotateCcw size={16} aria-hidden /> {r.retry}
                </Link>
 <Link
                  href={steps.topicsHref}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised py-3 text-ink-soft transition-[colors,transform] duration-100 hover:bg-surface-sunken"
                >
                  {r.pickTopic} <ArrowRight size={16} aria-hidden />
 </Link>
 </div>
 <Link
                  href={result.subjectId ? `/paper-warrior?subject=${encodeURIComponent(result.subjectId)}` : '/paper-warrior'}
                  onClick={() => trackAggregateEvent('print_entry_click', { placement: 'result', ...(result.subjectId ? { subject: result.subjectId } : {}) })}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-center text-ink-soft transition-[colors,transform] duration-100 hover:bg-surface-sunken"
                >
                  {en ? 'Try the same subject on paper. Every account gets 1 free trial printable paper.' : '用紙筆做同一科。每個帳戶有 1 份列印卷免費試。'}
                </Link>
 </nav>
          )
        })()}

        {/* 中文科高階提示 — 基礎全對但高階未穩：講清楚「基礎題全對 ≠ 已經穩陣」。
            2026-09-30（改進循環 2）：文案已刪去「Level 4」等等級字眼，見 R2-1。
            2026-08-23 第 4 週情緒安全審核改寫：原版用紅色 ⚠️「警示」，
            對一個基礎題啱晒嘅學生講「仍有不足」「絕不代表」——
            教學點啱，但呈現方式正正係憲章第 7 條禁嘅打擊自信元素。
            學術內容一個字冇改（執分位 ≠ 5**、要攻高階題），
            改嘅係：紅色→金色、⚠️→💡、「警示」→「下一步」、
            由「你唔夠」改成「你已經拿穩咗乜、跟住攻乜」。 */}
        {showChineseWarning && (
          <div className="bg-surface-sunken border border-gold/25 rounded-2xl p-5">
 <div className="flex items-center gap-2 mb-2">
 
 <span className="text-gold font-medium text-sm">{locale === 'en' ? 'Where the next marks are' : '下一段分數喺邊'}</span>
 </div>
 <p className="text-sm text-ink-soft leading-relaxed">
              {locale === 'en'
                ? 'Your foundation questions came out clean this session. The questions you missed are higher-order inference questions, and those test a different skill, not a harder version of the same one. Keep the foundation, then practise the inference questions next.'
                : '今節的基礎鞏固題全部答對。失分落在高階文意推論題——它考的是另一種能力，而不是同一種能力的加強版。基礎題保持住，下一步就練高階推論題。'}
            </p>
 </div>
        )}

        {/* 答對比例條。2026-09-30 拆走 1–5** 等級刻度及「本節分層表現」的等級對應（難度標籤未校準）。
            長度靠靜態 scaleX（唔靠 w-full）；.fill-bar 只負責入場動畫，reduced-motion 喺 CSS 熄。 */}
        <div className="bg-surface-raised border border-line rounded-2xl p-6">
 <div className="h-3 bg-line rounded-full overflow-hidden mb-2">
 <div
              className="fill-bar h-full w-full origin-left rounded-full bg-accent"
              style={{
                ['--fill-progress' as string]: String(barWidth / 100),
                transform: `scaleX(${barWidth / 100})`,
              }}
            />
 </div>
 <div className="flex justify-between text-xs text-ink-muted tabular-nums">
 <span>0</span>
 <span>{answeredCount}</span>
 </div>
 <div className="mt-4 text-xs text-ink-muted text-center">
            {r.timeUsedA}{formatTime(result.elapsed)}
          </div>
 </div>

 <DiscoveryStrip startedAt={result.startedAt} en={locale === 'en'} attempted={answeredCount} />

        {/* 聽日有嘢等你 —— 回訪鉤子。擺喺發現卡之後：先講「今日你搞明白咗乜」，
            再講「聽日有咩等緊你」，順序同學生嘅情緒節奏一致。 */}
        <TomorrowStrip en={locale === 'en'} />

        {/* Topic breakdown */}
        <div id="result-review" className="scroll-mt-24 bg-surface-raised border border-line rounded-2xl p-6">
 <div className="text-sm font-medium text-ink mb-4">{r.topicAnalysis}</div>
 <div className="space-y-3">
            {breakdown.map((tr) => {
              const answered = tr.correct + tr.wrong
              const pct = answered > 0 ? Math.round((tr.correct / answered) * 100) : 0
              const en = locale === 'en'
              return (
                <div key={tr.topic}>
                  <div className="flex justify-between gap-3 text-sm mb-1">
                    <span className="text-ink-soft">{tr.topic}</span>
                    <span className={answered === 0 ? 'text-ink-muted' : pct >= 80 ? 'text-accent' : pct >= 50 ? 'text-gold' : 'text-rose'}>
                      {en
                        ? `Chosen ${tr.correct} · Wrong ${tr.wrong} · Skipped ${tr.skipped}`
                        : `揀中 ${tr.correct} · 答錯 ${tr.wrong} · 跳過 ${tr.skipped}`}
                    </span>
                  </div>
                  {answered > 0 && (
                    <div className="h-1.5 bg-line rounded-full overflow-hidden">
                      <div
                        className={`h-full w-full origin-left rounded-full ${pct >= 80 ? 'bg-accent' : pct >= 50 ? 'bg-gold' : 'bg-rose'}`}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {weakest ? (
            <div className="mt-4 p-3 bg-surface-sunken border-l-[3px] border-gold rounded-xl text-sm text-ink">
              {r.weakAdviceA}<strong>{weakest.topic}</strong>{r.weakAdviceB}{weakest.correct}/{weakest.correct + weakest.wrong}{r.weakAdviceC}
            </div>
          ) : skippedCount > 0 ? (
            <div className="mt-4 p-3 bg-surface-sunken border-l-[3px] border-gold rounded-xl text-sm text-ink">
              {locale === 'en'
                ? 'No topic needs strengthening from this session yet. The skipped questions are a good place to start reading explanations.'
                : '今節未有課題要特別加強。跳過咗嘅題，可以做睇解析嘅起點。'}
            </div>
          ) : null}
        </div>

        {/* Teacher hand-in tool — copies the fixed report template to clipboard */}
        <button
          onClick={copyTeacherReport}
          className="no-print w-full flex items-center justify-center gap-2 bg-surface-sunken hover:bg-surface-raised border border-violet text-ink font-medium py-3.5 rounded-xl transition-[colors,transform] duration-100"
        >
          {reportCopied ? <ClipboardCheck size={16} className="text-accent" /> : <ClipboardCopy size={16} />}
          {reportCopied
            ? (locale === 'en' ? 'Report copied — paste to your teacher' : '已複製報告 —— 貼給老師即可')
            : (locale === 'en' ? 'Copy Report to Teacher' : '複製成績報告給老師')}
        </button>

        {/* 分享戰績卡到 IG Story（誠實版：真數據 only，html2canvas 客戶端）*/}
        <ShareStatsCardButton data={cardData} causeData={causeCardData} en={locale === 'en'} />

        {/* 「再做一次」「揀另一個課題」已移到分數之後的「下一步」。 */}

        {/* Share */}
        <button
          onClick={() => {
            // 網址由 SITE_ORIGIN 接上，唔喺字典文案入面寫死 —— 見 lib/dictionary.ts
            // shareTextD 嘅註釋（原文寫死咗一個未購入嘅網域）。
            const text = `${r.shareTextA}${subjName}${r.shareTextB}${result.score}/${result.total}${r.shareTextC}${r.shareTextD}${SITE_ORIGIN}`
            if (navigator.share) {
              navigator.share({ text }).catch(() => {})
            } else {
              navigator.clipboard.writeText(text)
              setShared(true)
              setTimeout(() => setShared(false), 1800)
 }
 }}
 className="no-print w-full flex items-center justify-center gap-2 text-ink-muted hover:text-accent border border-line-strong py-3 rounded-xl transition-[colors,transform] duration-100 text-sm"
 >
 <Share2 size={14} /> {shared ? r.shareCopied : r.shareScore}
        </button>

        {/* Q-T39（創辦人 2026-10-03）：做完一節先提示可選同步，唔喺首屏逼登入。已登入就唔顯示。 */}
        <SignInNote withButton />

        {/* 官方帳戶（audit loop T42）：只喺結果頁網頁，唔放上分享卡；經出口閘門。 */}
        <p className="no-print text-center text-sm text-ink-muted">
 <ExternalLinkGate
            href={OFFICIAL_SOCIAL[0].href}
            platform={OFFICIAL_SOCIAL[0].platform}
            className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-accent"
          >
            {locale === 'en'
              ? `Follow ${OFFICIAL_SOCIAL[0].handle} on Instagram for more study tips`
              : `追蹤 ${OFFICIAL_SOCIAL[0].handle} 睇更多溫書貼士`}
          </ExternalLinkGate>
 </p>

        {/* 過來人打氣牆（Sarah — 完成練習嘅情緒時刻） */}
        {!quiet && <EncouragementWall />}

        {/* Peak-End：最後印象係「今日行咗一步，休息都得」，
            唔係催再做一節、唔係推銷。下一步上面已經俾咗，呢度只收尾。 */}
        <section className="ux-peak-end" aria-label={locale === 'en' ? 'A gentle close' : '溫柔收尾'}>
          <p className="text-base font-semibold text-ink">
            {locale === 'en' ? 'You showed up and finished this set. That counts.' : '你嚟咗，仲做完咗呢節。呢一步算數。'}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            {locale === 'en'
              ? 'Stopping here is a complete choice. Rest is part of learning.'
              : '喺呢度停，係一個完整嘅選擇。休息係學習嘅一部分。'}
          </p>
          <Link href="/relax" prefetch={false} className="btn-text mt-2 !px-0 text-sm font-semibold">
            {locale === 'en' ? 'Take a breathing break' : '去呼吸空間抖一抖'}
          </Link>
        </section>

        {/* Disclaimer */}
        <p className="text-xs text-ink-muted text-center">
          {r.disclaimer}
        </p>
 </div>
 </div>
  )
}

// ── 發現卡（BUILD-SPEC §2.3 步驟 5）────────────────────────────────────────
// 一節做完，學生帶走嘅唔應該淨係一個分數。呢一條列返佢今節逐題自診之後
// 記低咗嘅嘢。
//
// 分數本身呢一頁一直都有（等級預測、逐課題對錯）—— 規格 §1.3 主張連分數都
// 唔應該出，嗰個係更大嘅改動，未裁決，所以呢度係【加一層】而唔係取代。
//
// localStorage 要 mount 之後先讀（避免 hydration 唔一致），同 /notes 一致。
function DiscoveryStrip({ startedAt, en, attempted }: { startedAt?: number; en: boolean; attempted: number }) {
  const [items, setItems] = useState<Discovery[] | null>(null)
  useEffect(() => {
    if (startedAt === undefined) { setItems([]); return }
    setItems(discoveriesSince(startedAt))
  }, [startedAt])

  // 舊記錄（冇 startedAt）同讀取中：乜都唔出，唔出空框。
  if (startedAt === undefined || items === null) return null

  const title = items.length > 0 ? DISCOVERY_COPY.cardTitle(items.length) : DISCOVERY_COPY.cardEmpty
 return (
 <section className="mb-6 rounded-xl border border-line bg-surface-raised p-5">
 <h2 className="mb-1 text-base font-medium text-ink">{en ? title.en : title.zh}</h2>
 <p className="mb-3 text-xs text-ink-muted">
        {en ? DISCOVERY_COPY.cardAttempted(attempted).en : DISCOVERY_COPY.cardAttempted(attempted).zh}
      </p>
      {items.length > 0 && (
 <ul className="space-y-1.5">
          {/* 三張以下顯示全部；超過就顯示三張 —— 一次過鋪十幾行係資訊過載，
              而資訊過載本身就係壓力源（規格 §2.3 步驟 5）。 */}
          {items.slice(0, 3).map((d) => (
 <li key={d.id} className="flex items-start gap-2 text-sm text-ink-soft">
              <span className="text-accent shrink-0 mt-0.5" aria-hidden>
                <SpotIcon name={DIMENSION_BY_ID[d.dimension].icon} size={16} />
              </span>
 <span>
                {d.label}
                {/* 而家嘅 label 係系統砌（「課題 · 維度」），已經帶咗維度名，
                    再加個標籤就會出「概念盲區概念盲區」。W3 學生自己改名之後
                    label 就唔一定帶維度，嗰陣個標籤先有用 —— 所以唔係剷走，
                    係重複先隱藏。 */}
                {/* ink-faint 喺兩個主題分別得 2.49 / 2.36 —— globals.css 明文只准
                    佢用於停用控件同 aria-hidden 裝飾。呢個維度名係學生要讀嘅內容，
                    改用 ink-muted（5.82 / 6.00，過 AA），仍然淡過隔離嗰個 ink-soft，
                    層次唔變。 */}
                {!d.label.includes(dimensionShort(d.dimension, en)) && (
                  <span className="ml-2 text-xs text-ink-muted">{dimensionShort(d.dimension, en)}</span>
 )}
 </span>
 </li>
          ))}
          {items.length > 3 && (
 <li className="text-xs text-ink-muted">
              {en ? `+ ${items.length - 3} more` : `仲有 ${items.length - 3} 個`}
            </li>
 )}
 </ul>
 )}
 </section>
  )
}

// ── 聽日有嘢等你（回訪鉤子）────────────────────────────────────────────────
//
// ══ 點解要有 ══
// 遺忘曲線重溫排程（lib/reviewSchedule.ts，1/3/7/14/30 日）早就上線，但淨係
// 喺 /dashboard 出現。而學生交完卷係落 /result —— 嗰一頁由頭到尾冇提過聽日
// 有嘢等緊佢。即係話排程雖然存在，喺【決定佢聽日返唔返嚟】嗰一刻係隱形嘅。
//
// 實測：174 個帳號、97 個做過至少一節，第二日返過嚟得 24 個（14%）。
//
// ══ 點解唔做「連續打卡」 ══
// 2027 目標書要求 Daily Streak。但 lib/progress.ts:158 記低咗連續計數已經
// 被【刻意剷走並取代】—— 中斷一日即歸零，等同宣告「之前的努力白費」；
// 對焦慮傾向學生係純粹壓力，對 ADHD 學生令重新開始嘅門檻更高（憲章 §7）。
//
// 呢度用【聽日有嘢等你】而唔係【你連續咗幾多日】：前者係一個邀請，
// 後者係一個會斷嘅紀錄。兩者都提供回訪理由，但只有前者喺學生休息一日
// 之後唔會懲罰佢。
//
// ⚠️ 冇嘢到期就【乜都唔顯示】，唔會出「聽日冇嘢重溫」之類嘅空狀態 ——
//    嗰句話對一個啱啱全對嘅學生嚟講毫無意義，對一個做少咗題嘅學生嚟講
//    就變成一句提醒佢做得少。空狀態唔係一定要填。
function TomorrowStrip({ en }: { en: boolean }) {
  const [items, setItems] = useState<DueItem[]>([])
  useEffect(() => {
    // localStorage 只喺瀏覽器有 —— 喺 effect 入面讀，避免 SSR 同 hydration 唔一致。
    setItems(upcomingReviews(3))
  }, [])
  if (items.length === 0) return null

  // Nielsen H6／H7：課題可點進練習，唔使記住科目／課題再自己搵。
  // 用 subjectId+topicId 去重；冇 topicId 就只帶 subject。
  const byKey = new Map<string, { label: string; href: string }>()
  for (const d of items) {
    const label = en ? d.topicEn ?? d.topic : d.topic
    const key = `${d.subjectId}|${d.topicId ?? ''}|${label}`
    if (byKey.has(key)) continue
    const q = new URLSearchParams({ subject: d.subjectId })
    if (d.topicId) q.set('topic', d.topicId)
    byKey.set(key, { label, href: `/practice?${q.toString()}` })
  }
  const topics = [...byKey.values()]

  return (
    <section className="bg-surface-raised border border-line rounded-2xl p-5">
 <h3 className="text-sm font-medium text-ink mb-1.5">
        {en ? `${items.length} ${items.length === 1 ? 'question is' : 'questions are'} waiting tomorrow` : `聽日有 ${items.length} 條等你`}
      </h3>
 <p className="text-xs text-ink-muted leading-relaxed mb-3">
        {en
          ? 'Spaced review — these come back at the point where memory starts to fade, so one pass tomorrow is worth several today.'
          : '遺忘曲線排程 —— 呢幾條會喺記憶開始變淡嗰一刻返嚟，所以聽日做一次，抵過今日做幾次。'}
      </p>
 <ul className="flex flex-wrap gap-2">
        {topics.map((t) => (
 <li key={t.href + t.label}>
 <Link
              href={t.href}
              className="inline-flex min-h-11 items-center text-xs text-ink-soft bg-surface-sunken border border-line rounded-lg px-2.5 py-1 hover:border-accent hover:text-accent transition-colors"
            >
              {t.label}
            </Link>
 </li>
 ))}
 </ul>
 </section>
  )
}
