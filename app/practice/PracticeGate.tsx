'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { useAuthSession } from '@/lib/auth/session'
import { loadAttempts } from '@/lib/progress'
import { getSeen } from '@/lib/seen'
import { isResumable, loadActiveSession } from '@/lib/sessionResume'
import { getSubject } from '@/data/subjects'
import { SESSION_SIZE } from '@/lib/entitlements'
import { timedSetSeconds, type TimedSetSize } from '@/lib/timedSet'
import { isAuthUiEnabled, mayStartGuestPractice } from '@/lib/guestPracticeQuota'
import { withheldWritten, type PublicMc, type PublicWritten } from '@/lib/practice/publicQuestion'
import { rememberCheckToken } from '@/lib/practice/checkClient'
import { PracticeSkeleton } from '@/components/Skeleton'
import { A11yButton } from '@/components/A11yPanel'
import ElectiveSelector, { useElectiveSelection } from '@/components/ElectiveSelector'
import GuestSessionGate from '@/components/GuestSessionGate'
import { hasElectives, isQuestionInScope, type ElectiveSelection } from '@/lib/electives'
import type { ReverseCause } from '@/lib/reverseLog'
import {
  SET_TEXT_QTYPES,
  SET_TEXT_QTYPE_LABELS,
  SET_TEXT_SESSION_SIZE,
  setTextById,
  setTextPracticeHref,
  type SetTextQType,
} from '@/lib/setTexts'
import type { MixedItem } from './SetTextMixedSession'

// Client-only quiz runner. Signed-in practice is unlimited and free.
// Unsigned visitors get one free set per day, then Google sign-in or tomorrow (Fluid CPU / §5).
const PracticeSession = dynamic(() => import('./PracticeSession'), {
  ssr: false,
  loading: () => <Loading kind="mc" />,
})

// 書寫題（?mode=long）行完全獨立嘅 runner —— 決策 ②。刻意唔塞入 PracticeSession：
// 嗰邊由選項洗牌、客觀對錯、反思鎖到成績結算都係為 MC 而寫，混入去就要
// 喺 1,039 行入面到處加 if，反而更易整爛現有流程。
const LongPracticeSession = dynamic(() => import('./LongPracticeSession'), {
  ssr: false,
  loading: () => <Loading />,
})

// 指定文言篇章「混合」練習（MC＋短答＋長答交錯）先需要呢個 runner；
// 純 MC／純短答／純長答分別行返上面兩個現有 runner。
const SetTextMixedSession = dynamic(() => import('./SetTextMixedSession'), {
  ssr: false,
  loading: () => <Loading />,
})

// #117 骨架屏取代原本得一句置中「載入中」。題庫係 lazy chunk，慢網絡下呢一刻
// 可以係幾秒空白畫面。畫返題目卡輪廓，等待感細好多。
//
// 讀屏用戶：骨架本身 aria-hidden（純視覺），故此另設一個 sr-only 的載入文字，
// 保留原本 `t.common.loading` 嘅語意，唔會因為改視覺而失去無障礙訊息。
//
// audit loop T08（2026-10-02）：加一行看得見的文字，同時以 role="status"（aria-live polite）
// 讀出。選擇題講明題數（SESSION_SIZE），其他情況只講「正在準備題目」。
// 2026-12-12 載入體驗升級（Ho 指示）：等嘅時間唔好悶、唔好覺得等好耐。
// 吉祥物用返 PracticeSession 已有嘅 mascot-loading.svg（翻書姿勢，綠 hoodie），
// 經 <img className="mascot"> 接入 —— 舒適模式（html.no-motion）會整隻收埋，
// 同其他吉祥物同一條規則；唔用 Mascot 組件，因為 /practice 係做題範圍，
// lib/__tests__/mascot.test.mts 鎖住嗰度唔准擺 Mascot 組件，而載入中唔係做緊題。
// 動畫規格喺 globals.css `.loading-mascot-*`：只郁 transform，入場即刻可見
// （opacity 唔由 0 起，之前兩次空白事故嘅教訓），prefers-reduced-motion 全停。
//
// 步驟文案／小貼士輪換全部 aria-hidden：讀屏只聽上面嗰句 role="status"，
// 唔會每幾秒俾輪換文案騷擾。唔做假進度（Ho 2026-12-16）：載入指示係
// 不定式脈衝，唔用寬度扮完成百分比，亦唔掛 progressbar role。
const LOADING_STEPS = {
  zh: ['揀緊題目…', '排緊次序，唔好俾你估到答案…', '就快好，貓頭鷹翻緊最後一頁…'],
  en: ['Picking your questions…', 'Shuffling the order so answers stay a surprise…', 'Almost there — the owl is on the last page…'],
} as const
const LOADING_TIPS = {
  zh: [
    '小貼士：掌握邏輯，唔係背答案。',
    '小貼士：做錯唔緊要，睇明點解錯先係進步。',
    '小貼士：唔識嘅題先跳過，返轉頭再諗，唔好卡死喺一題。',
    '基本功能免費，冇廣告。安心慢慢做。',
    '深呼吸一下。你肯開始，已經行咗第一步。',
  ],
  en: [
    'Tip: master the logic, not memorised answers.',
    'Tip: a wrong answer is fine — understanding why is the progress.',
    'Tip: stuck on one question? Skip it and come back with fresh eyes.',
    'Basic features are free, with no ads. Take your time.',
    'Take a breath. Starting at all is already the first step.',
  ],
} as const
/** 超過呢個時間仲未載入完，就俾提示＋重試掣，唔好俾學生對住骨架屏乾等。 */
const LOADING_SLOW_MS = 10_000

function Loading({ kind }: { kind?: 'mc' }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const { status: authStatus } = useAuthSession()
  const text =
    kind === 'mc'
      ? en ? `Getting your set of ${SESSION_SIZE} questions ready…` : `正在準備你嘅 1 節 ${SESSION_SIZE} 題…`
      : en ? 'Getting your questions ready…' : '正在準備題目…'
  const [elapsedMs, setElapsedMs] = useState(0)
  useEffect(() => {
    const started = Date.now()
    const id = window.setInterval(() => setElapsedMs(Date.now() - started), 250)
    return () => window.clearInterval(id)
  }, [])
  const steps = en ? LOADING_STEPS.en : LOADING_STEPS.zh
  const tips = en ? LOADING_TIPS.en : LOADING_TIPS.zh
  const step = steps[Math.min(steps.length - 1, Math.floor(elapsedMs / 2_400))]
  const tipIndex = Math.floor(elapsedMs / 4_800) % tips.length
  const slow = elapsedMs >= LOADING_SLOW_MS
  return (
    <div aria-busy="true" className="practice-session relative min-h-[100svh] overflow-x-clip">
      {/* 載入緊都要有得走：唔好俾學生困喺骨架屏，隨時返去揀過第二科。 */}
      <div className="absolute left-3 top-16 z-30">
        <Link
          href="/subjects"
          className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl border border-line-strong bg-surface-raised px-4 text-sm font-medium text-ink hover:bg-surface-sunken"
        >
          {en ? '← Back to subjects' : '← 返回揀科'}
        </Link>
      </div>
      <div className="absolute right-3 top-16 z-30">
        <A11yButton className="!inline-flex min-h-12" />
      </div>
      <div className="mx-auto w-full max-w-md px-4 pt-14 text-center">
        <div aria-hidden className="loading-mascot-stage relative mx-auto w-32 sm:w-36">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/illustrations/mascot-loading.svg"
            alt=""
            aria-hidden
            width={640}
            height={640}
            className="mascot loading-mascot-bob pointer-events-none w-full select-none rounded-2xl object-cover"
          />
          <div className="loading-mascot-shadow mx-auto mt-1 h-2 w-3/5 rounded-full bg-ink/15" />
        </div>
        <p role="status" aria-live="polite" className="mt-4 text-center text-base font-medium text-ink">
          {text}
        </p>
        {kind === 'mc' && authStatus === 'unauthenticated' && (
          <p className="mt-1.5 text-center text-sm text-ink-muted">
            {en
              ? `Visitors get one free set of ${SESSION_SIZE} questions every day; sign in for unlimited practice.`
              : `訪客每日免費試做 1 節 ${SESSION_SIZE} 題；登入後無限練習。`}
          </p>
        )}
        <p aria-hidden className="mt-1.5 min-h-5 text-sm text-ink-muted">
          {step}
        </p>
        {/* Doherty 即時回饋＋唔做假進度：脈衝只表示「處理緊」，唔表示完成咗幾多。 */}
        <div aria-hidden className="mx-auto mt-4 h-2 w-full max-w-xs overflow-hidden rounded-full bg-line">
          <div className="loading-progress-fill h-full w-1/3 rounded-full bg-accent-strong" />
        </div>
        <div aria-hidden className="mt-3 flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="loading-dot h-1.5 w-1.5 rounded-full bg-accent-soft"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </div>
        <p
          key={tipIndex}
          aria-hidden
          className="loading-tip mx-auto mt-4 min-h-10 max-w-sm text-sm leading-relaxed text-ink-soft"
        >
          {tips[tipIndex]}
        </p>
        {slow && (
          <div role="status" aria-live="polite" className="mx-auto mt-2 max-w-sm rounded-2xl border border-line bg-surface-raised px-4 py-4">
            <p className="text-sm leading-relaxed text-ink-soft">
              {en
                ? "This is taking longer than usual on our side — it's not your connection. You can keep waiting, try again, or pick another subject."
                : '今次等得耐咗少少，係我哋嗰邊慢，唔係你部機冇網。你可以繼續等、撳下面再試一次，或者返去揀過第二科。'}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover"
              >
                {en ? 'Try again' : '再試一次'}
              </button>
              <Link
                href="/subjects"
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl border border-line-strong px-5 text-sm font-medium text-ink hover:bg-surface-sunken"
              >
                {en ? 'Back to subjects' : '返回揀科'}
              </Link>
            </div>
          </div>
        )}
      </div>
      <PracticeSkeleton />
    </div>
  )
}

/**
 * UX audit C1 (a), Yuna 2026-09-21: a bank that fails to load (offline, chunk never
 * cached) used to leave the skeleton spinning forever, and a screen reader kept
 * announcing "loading". This says what happened and lists subjects this device has
 * practised before, which are the ones most likely to still open offline.
 */
function BankLoadError({
  subjectId,
  reason = 'network',
}: {
  subjectId: string
  reason?: 'network' | 'empty' | 'rate_limited' | 'coming_soon'
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [others, setOthers] = useState<string[]>([])
  useEffect(() => {
    const seen = new Set<string>()
    for (const a of [...loadAttempts()].sort((x, y) => y.timestamp - x.timestamp)) {
      if (a.subjectId !== subjectId && getSubject(a.subjectId)) seen.add(a.subjectId)
    }
    setOthers([...seen].slice(0, 6))
  }, [subjectId])
  const name = (id: string) => {
    const m = getSubject(id)
    return m ? (en ? m.nameEn : m.name) : id
  }
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h2 className="text-xl font-medium text-ink">
        {reason === 'coming_soon'
          ? en
            ? 'This subject is not open for practice yet'
            : '呢科暫未開放練習'
          : reason === 'empty'
          ? en
            ? 'New Grade-A bilingual bank is being prepared'
            : '呢科嘅全新 A 級題庫正在審核上線中'
          : reason === 'rate_limited'
            ? en
              ? 'Too many practice sets requested'
              : '練習請求過於頻密，請稍等片刻'
            : en
              ? "The questions couldn't load just now — it's not your connection"
              : '題目暫時載入唔到，唔係你部機冇網'}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        {reason === 'coming_soon'
          ? en
            ? 'There are no practice questions for this subject here yet. Opening will be announced on the subject page.'
            : '本站暫時未有呢科練習題，開放後會喺科目頁公佈。'
          : reason === 'empty'
          ? en
            ? 'Every question is independently reviewed to Grade-A standard and synced directly from Supabase. Questions for this subject will appear automatically as soon as they pass review.'
            : '所有題目均須通過獨立覆核達 A 級標準後自動同步至 Supabase。此科目完成審核後會即時開放，歡迎先練習其他已上線科目。'
          : reason === 'rate_limited'
            ? en
              ? 'To protect the question bank, please wait a minute before starting a new practice set.'
              : '為保護題庫安全，請稍候約一分鐘再開始新一輪練習。'
            : en
              ? "Something went wrong on our server for a moment, so there's nothing you need to check on your device. Tap “Try again”, or head back and pick another subject."
              : '係我哋伺服器嗰邊暫時出咗問題，唔使檢查你部機。撳「再試一次」就得，或者返去揀過第二科。'}
      </p>
      {others.length > 0 && (
        <div className="mt-6">
          <p className="text-sm text-ink-soft">{en ? 'Subjects you have practised here before, worth a try:' : '你之前喺呢部機做過呢幾科，可以試下：'}</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {others.map((id) => (
              <li key={id}>
                <Link href={`/practice?subject=${encodeURIComponent(id)}`} className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 text-sm text-ink hover:bg-surface-sunken">
                  {name(id)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover">
          {en ? 'Try again' : '再試一次'}
        </button>
        <Link
          href="/#quick-start"
          className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl border border-line-strong px-5 text-sm font-medium text-ink hover:bg-surface-sunken"
        >
          {en ? 'Continue / start' : '繼續／開始練習'}
        </Link>
        <Link
          href="/subjects"
          className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl border border-line-strong px-5 text-sm font-medium text-ink hover:bg-surface-sunken"
        >
          {en ? '← Back to subjects' : '← 返回揀科'}
        </Link>
      </div>
    </div>
  )
}

/**
 * 按篇練習空池：呢篇呢種題型暫時真係冇題（唔係載入失敗）。
 * 講明邊篇邊種題型冇題，俾學生即刻轉其他題型或者其他篇，
 * 唔好用「題庫準備中」嗰種成科講法遮住。
 */
function SetTextEmpty({ textId, qtype }: { textId: string; qtype: SetTextQType }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const text = setTextById(textId)
  const name = text ? (en ? text.en : text.zh) : textId
  const label = en ? SET_TEXT_QTYPE_LABELS[qtype].en : SET_TEXT_QTYPE_LABELS[qtype].zh
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-16 text-center">
      <h2 className="text-xl font-medium text-ink">
        {en
          ? `No ${label.toLowerCase()} questions for this text yet`
          : `《${name}》暫時未有${label}題目`}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        {en
          ? 'New questions appear here automatically once they pass review. Meanwhile, try another question type for this text, or another text.'
          : '新題通過審核後會自動喺呢度出現。可以先試呢篇嘅其他題型，或者揀其他篇章。'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {SET_TEXT_QTYPES.filter((t) => t !== qtype).map((t) => (
          <Link
            key={t}
            href={setTextPracticeHref(textId, t)}
            className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 text-sm text-ink hover:bg-surface-sunken"
          >
            {en ? SET_TEXT_QTYPE_LABELS[t].en : SET_TEXT_QTYPE_LABELS[t].zh}
          </Link>
        ))}
        <Link
          href="/subjects/chinese"
          className="inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent hover:bg-accent-hover"
        >
          {en ? 'All twelve texts' : '十二篇總覽'}
        </Link>
      </div>
    </div>
  )
}

export default function PracticeGate({
  subjectId,
  topicFilter,
  mode = 'normal',
  cause = null,
  sessionSize,
  timedSet = null,
  setText = null,
  qtype = null,
}: {
  subjectId: string
  topicFilter: string | null
  mode?: 'normal' | 'weakness' | 'long' | 'cause'
  /** With mode='cause': the error cause to practise (lib/causeMode.ts). */
  cause?: ReverseCause | null
  /** C6「只做 1 題」會傳 1；其餘一律用標準卷長。 */
  sessionSize?: number
  timedSet?: TimedSetSize | null
  /** 指定文言篇章按篇練習的篇 id（中文科）；null = 一般練習。 */
  setText?: string | null
  /** 按篇練習題型；setText 有值時必有值。 */
  qtype?: SetTextQType | null
}) {
  const long = setText ? qtype === 'text' || qtype === 'long' : mode === 'long'
  const mixed = setText !== null && qtype === 'mixed'
  const effectiveSessionSize = setText && qtype
    ? SET_TEXT_SESSION_SIZE[qtype]
    : sessionSize
  const electives = useElectiveSelection(subjectId)
  const { status: authStatus } = useAuthSession()
  const returnPath = guestPracticeReturnPath({
    subjectId,
    topicFilter,
    mode,
    cause,
    sessionSize,
    timedSet,
    setText,
    qtype,
  })

  // The subject's question bank, lazily fetched as its own chunk.
  // 兩條路各自只攞自己嗰種題 —— MC runner 讀 options／correctIndex，攞錯會即時爆。
  const [mcBank, setMcBank] = useState<PublicMc[] | null>(null)
  const [writtenBank, setWrittenBank] = useState<PublicWritten[] | null>(null)
  const [mixedBank, setMixedBank] = useState<(PublicMc | PublicWritten)[] | null>(null)
  const [loadError, setLoadError] = useState<'network' | 'empty' | 'rate_limited' | null>(null)

  const comingSoon = getSubject(subjectId)?.status === 'coming-soon'
  const guestBlocked =
    !comingSoon &&
    isAuthUiEnabled() &&
    authStatus === 'unauthenticated' &&
    (timedSet !== null || !mayStartGuestPractice({ authStatus, authUiEnabled: true }))

  useEffect(() => {
    if (guestBlocked || comingSoon) return
    let alive = true
    setLoadError(null)
    const kind = mixed ? 'mixed' : long ? 'written' : 'mc'
    const params = new URLSearchParams()
    params.set('subject', subjectId)
    params.set('kind', kind)
    if (topicFilter) params.set('topic', topicFilter)
    if (setText && qtype) {
      params.set('text', setText)
      params.set('qtype', qtype)
    }
    const reqSize = Math.min(40, Math.max(1, effectiveSessionSize ?? SESSION_SIZE))
    params.set('size', String(reqSize))
    // 續做上一節：有未做完嘅節就按 id 攞返嗰節題，唔好隨機抽新池令
    // PracticeSession 因題目唔喺池而放棄接續、扮重新開始。
    // 按篇練習唔續做：續做紀錄冇記低邊一篇，攞返嚟會出錯篇嘅題。
    const saved = !long && !setText ? loadActiveSession() : null
    const resumeIds =
      saved && (mode === 'normal' || mode === 'weakness') && isResumable(saved, subjectId, topicFilter, mode)
        ? saved.questionIds.slice(0, 40)
        : []
    if (resumeIds.length > 0) {
      params.set('ids', resumeIds.join(','))
      params.set('size', String(resumeIds.length))
    } else {
      // DOCX P3 cooldown: exclude recently attempted questions for this subject when possible
      // 按篇書寫／混合要避開書寫輪替名單，唔係 MC 名單。
      const seenKeys = setText && (long || mixed)
        ? [subjectId, `${subjectId}:long`]
        : [subjectId]
      const recentIds = [...new Set(seenKeys.flatMap((k) => getSeen(k)))].slice(0, 80)
      if (recentIds.length > 0) {
        params.set('exclude', recentIds.join(','))
      }
    }
    // 伺服器暫時性 5xx（例如題池 cold load 撞正 Supabase 500）自動重試一次，
    // 唔好一次失敗就彈錯誤畫面俾學生。404／429 係確定狀態，唔重試。
    // Runner chunk 同題目並行預載：以前要等 catalog 返嚟先開始載
    // PracticeSession，兩段等待串聯。預載失敗唔理，dynamic() 會再試。
    void (mixed
      ? import('./SetTextMixedSession')
      : long
        ? import('./LongPracticeSession')
        : import('./PracticeSession')
    ).catch(() => {})
    const attempt = (retriesLeft: number) => {
    fetch(`/api/practice/catalog?${params.toString()}`)
      .then(async (res) => {
        if (res.status >= 500 && retriesLeft > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1_200))
          if (alive) attempt(retriesLeft - 1)
          return
        }
        if (res.status === 404) {
          // 純書寫課題（例如中文命題／實用寫作）用 MC 入口入嚟會空池：
          // 自動轉去同一課題嘅書寫卷，唔好俾學生見「冇題」。
          // 按篇練習唔自動轉：學生明揀咗題型，空池要如實講（SetTextEmpty）。
          if (!long && !setText && topicFilter && alive) {
            const w = new URLSearchParams({ subject: subjectId, kind: 'written', topic: topicFilter, size: '1' })
            try {
              const wr = await fetch(`/api/practice/catalog?${w.toString()}`)
              if (wr.ok && alive) {
                window.location.replace(`/practice?subject=${encodeURIComponent(subjectId)}&topic=${encodeURIComponent(topicFilter)}&mode=long`)
                return
              }
            } catch { /* fall through to empty state */ }
          }
          if (alive) setLoadError('empty')
          return
        }
        if (res.status === 429) {
          if (alive) setLoadError('rate_limited')
          return
        }
        if (!res.ok) throw new Error('catalog')
        const body = (await res.json()) as { questions?: (PublicMc | PublicWritten)[]; checkToken?: string }
        if (body.checkToken && body.questions) rememberCheckToken(subjectId, body.questions.map((q) => q.id), body.checkToken)
        if (!alive) return
        if (mixed) setMixedBank(body.questions ?? [])
        else if (long) setWrittenBank((body.questions ?? []) as PublicWritten[])
        else setMcBank((body.questions ?? []) as PublicMc[])
      })
      .catch(() => {
        if (retriesLeft > 0) {
          setTimeout(() => {
            if (alive) attempt(retriesLeft - 1)
          }, 1_200)
          return
        }
        if (alive) setLoadError('network')
      })
    }
    attempt(1)
    return () => {
      alive = false
    }
  }, [subjectId, long, mixed, guestBlocked, comingSoon, topicFilter, effectiveSessionSize, mode, setText, qtype])

  // Mixed practice follows the saved electives. A session the student opened on
  // one topic is left alone: choosing that topic is an explicit request. If the
  // filter would leave nothing, the whole bank is used rather than an empty session.
  //
  // Memoised on the selection's content, not its object identity: readElectives()
  // returns a fresh object on every storage event, and LongPracticeSession
  // rebuilds (reshuffles) its pool whenever `bank` changes identity.
  const selKey = JSON.stringify(electives.sel ?? null)
  const scopedMc = useMemo(() => mcBank && inScope(mcBank, subjectId, topicFilter, selKey), [mcBank, subjectId, topicFilter, selKey])
  const scopedWritten = useMemo(
    () => writtenBank && inScope(writtenBank, subjectId, topicFilter, selKey),
    [writtenBank, subjectId, topicFilter, selKey],
  )
  // Map once per bank. A fresh array on every render makes LongPracticeSession
  // reshuffle and wipe an answer the student is still writing.
  const writtenForSession = useMemo(
    () => (scopedWritten ? scopedWritten.map(withheldWritten) : null),
    [scopedWritten],
  )
  // 混合池：MC 原樣、書寫轉 withheld（答案提交後先由 check 接口回）。
  // Memoised 同上 —— 新陣列身份會令 runner 重置作答狀態。
  const mixedItems = useMemo<MixedItem[] | null>(
    () =>
      mixedBank
        ? mixedBank.map((q) =>
            q.type === 'mc'
              ? { kind: 'mc' as const, q }
              : { kind: 'written' as const, q: withheldWritten(q) },
          )
        : null,
    [mixedBank],
  )

  // Wait for auth before gating — avoids a flash of the runner then the wall.
  if (isAuthUiEnabled() && authStatus === 'loading') return <Loading kind={long ? undefined : 'mc'} />
  if (guestBlocked) return <GuestSessionGate returnPath={returnPath} />

  if (comingSoon) return <BankLoadError subjectId={subjectId} reason="coming_soon" />
  if (loadError === 'empty' && setText && qtype) {
    return <SetTextEmpty textId={setText} qtype={qtype} />
  }
  if (loadError) return <BankLoadError subjectId={subjectId} reason={loadError} />

  // A subject with electives needs an answer before the first session. The
  // dialog accepts "not assigned / not sure", which shows every topic.
  if (hasElectives(subjectId) && (!electives.ready || !electives.complete)) {
    return electives.ready ? <ElectiveSelector subject={subjectId} /> : <Loading />
  }

  if (mixed && setText) {
    if (mixedItems === null) return <Loading />
    return (
      <SetTextMixedSession
        key={subjectId + '|' + setText + '|mixed'}
        items={mixedItems}
        textId={setText}
      />
    )
  }

  if (long) {
    if (scopedWritten === null) return <Loading />
    return (
      <LongPracticeSession
        key={subjectId + '|' + (topicFilter ?? '') + '|long|' + (setText ?? '') + '|' + (qtype ?? '')}
        bank={writtenForSession ?? []}
        subjectId={subjectId}
        topicFilter={topicFilter}
        sessionSize={effectiveSessionSize}
        sessionLabel={
          setText && qtype
            ? {
                zh: `《${setTextById(setText)?.zh ?? ''}》${SET_TEXT_QTYPE_LABELS[qtype].zh} · 自評制`,
                en: `${setTextById(setText)?.en ?? ''} · ${SET_TEXT_QTYPE_LABELS[qtype].en} · self-assessed`,
              }
            : undefined
        }
        againHref={
          setText && qtype ? setTextPracticeHref(setText, qtype) : undefined
        }
      />
    )
  }

  if (scopedMc === null) return <Loading kind="mc" />

  return (
    <PracticeSession
      key={subjectId + '|' + (topicFilter ?? '') + '|' + mode + '|' + (cause ?? '') + '|' + (effectiveSessionSize ?? '') + '|' + (timedSet ?? '') + '|' + (setText ?? '')}
      bank={scopedMc}
      subjectId={subjectId}
      topicFilter={topicFilter}
      sessionSize={effectiveSessionSize ?? SESSION_SIZE}
      initialSessionTimerSeconds={timedSet ? timedSetSeconds(timedSet) : undefined}
      mode={mode === 'weakness' || mode === 'cause' ? mode : 'normal'}
      cause={cause}
    />
  )
}

function inScope<T extends { id: string; topic: string }>(bank: T[], subjectId: string, topicFilter: string | null, selKey: string): T[] {
  if (topicFilter) return bank
  const sel = JSON.parse(selKey) as ElectiveSelection | null
  const kept = bank.filter((q) => isQuestionInScope(subjectId, q, sel ?? undefined))
  return kept.length ? kept : bank
}

function guestPracticeReturnPath(opts: {
  subjectId: string
  topicFilter: string | null
  mode: 'normal' | 'weakness' | 'long' | 'cause'
  cause: ReverseCause | null | undefined
  sessionSize?: number
  timedSet?: TimedSetSize | null
  setText?: string | null
  qtype?: SetTextQType | null
}): string {
  if (opts.setText && opts.qtype) return setTextPracticeHref(opts.setText, opts.qtype)
  const q = new URLSearchParams()
  q.set('subject', opts.subjectId)
  if (opts.topicFilter) q.set('topic', opts.topicFilter)
  if (opts.mode === 'weakness' || opts.mode === 'long') q.set('mode', opts.mode)
  if (opts.mode === 'cause' && opts.cause) {
    q.set('mode', 'cause')
    q.set('cause', opts.cause)
  }
  if (opts.timedSet) { q.set('size', String(opts.timedSet)); q.set('timed', '1') }
  else if (opts.sessionSize === 1) q.set('size', '1')
  return `/practice?${q.toString()}`
}
