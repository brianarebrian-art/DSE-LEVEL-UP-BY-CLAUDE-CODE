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
import { isAuthUiEnabled, mayStartGuestPractice } from '@/lib/guestPracticeQuota'
import { withheldWritten, type PublicMc, type PublicWritten } from '@/lib/practice/publicQuestion'
import { PracticeSkeleton } from '@/components/Skeleton'
import { A11yButton } from '@/components/A11yPanel'
import ElectiveSelector, { useElectiveSelection } from '@/components/ElectiveSelector'
import GuestSessionGate from '@/components/GuestSessionGate'
import { hasElectives, isQuestionInScope, type ElectiveSelection } from '@/lib/electives'
import type { ReverseCause } from '@/lib/reverseLog'

// Client-only quiz runner. Signed-in practice is unlimited and free.
// Unsigned visitors get one free set, then Google sign-in (Fluid CPU / §5).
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

// #117 骨架屏取代原本得一句置中「載入中」。題庫係 lazy chunk，慢網絡下呢一刻
// 可以係幾秒空白畫面。畫返題目卡輪廓，等待感細好多。
//
// 讀屏用戶：骨架本身 aria-hidden（純視覺），故此另設一個 sr-only 的載入文字，
// 保留原本 `t.common.loading` 嘅語意，唔會因為改視覺而失去無障礙訊息。
//
// audit loop T08（2026-10-02）：加一行看得見的文字，同時以 role="status"（aria-live polite）
// 讀出。選擇題講明題數（SESSION_SIZE），其他情況只講「正在準備題目」。
function Loading({ kind }: { kind?: 'mc' }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const text =
    kind === 'mc'
      ? en ? `Getting your ${SESSION_SIZE} practice questions ready…` : `正在準備你嘅 ${SESSION_SIZE} 條練習題…`
      : en ? 'Getting your questions ready…' : '正在準備題目…'
  return (
    <div aria-busy="true" className="practice-session relative min-h-[100svh]">
      <div className="absolute right-3 top-16 z-30">
        <A11yButton className="!inline-flex h-12 w-12 min-h-12 min-w-12" />
      </div>
      <p role="status" aria-live="polite" className="px-4 pt-16 text-center text-sm text-ink-muted">
        {text}
      </p>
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
              ? 'This subject isn’t saved on this device yet'
              : '呢科未存喺部機'}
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
              ? 'The questions could not be downloaded, probably because there is no connection right now. Open it once while you are online and it will be saved.'
              : '題目下載唔到，多數係因為而家冇網。有網嗰陣開一次，就會存低喺部機。'}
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
        <Link href="/subjects" className="inline-flex min-h-11 items-center px-3 text-sm text-accent underline underline-offset-4">
          {en ? 'All subjects' : '全部科目'}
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
}: {
  subjectId: string
  topicFilter: string | null
  mode?: 'normal' | 'weakness' | 'long' | 'cause'
  /** With mode='cause': the error cause to practise (lib/causeMode.ts). */
  cause?: ReverseCause | null
  /** C6「只做 1 題」會傳 1；其餘一律用標準卷長。 */
  sessionSize?: number
}) {
  const long = mode === 'long'
  const electives = useElectiveSelection(subjectId)
  const { status: authStatus } = useAuthSession()
  const returnPath = guestPracticeReturnPath({
    subjectId,
    topicFilter,
    mode,
    cause,
    sessionSize,
  })

  // The subject's question bank, lazily fetched as its own chunk.
  // 兩條路各自只攞自己嗰種題 —— MC runner 讀 options／correctIndex，攞錯會即時爆。
  const [mcBank, setMcBank] = useState<PublicMc[] | null>(null)
  const [writtenBank, setWrittenBank] = useState<PublicWritten[] | null>(null)
  const [loadError, setLoadError] = useState<'network' | 'empty' | 'rate_limited' | null>(null)

  const comingSoon = getSubject(subjectId)?.status === 'coming-soon'
  const guestBlocked =
    !comingSoon &&
    isAuthUiEnabled() &&
    authStatus === 'unauthenticated' &&
    !mayStartGuestPractice({ authStatus, authUiEnabled: true })

  useEffect(() => {
    if (guestBlocked || comingSoon) return
    let alive = true
    setLoadError(null)
    const kind = long ? 'written' : 'mc'
    const params = new URLSearchParams()
    params.set('subject', subjectId)
    params.set('kind', kind)
    if (topicFilter) params.set('topic', topicFilter)
    const reqSize = Math.min(25, Math.max(1, sessionSize ?? SESSION_SIZE))
    params.set('size', String(reqSize))
    // 續做上一節：有未做完嘅節就按 id 攞返嗰節題，唔好隨機抽新池令
    // PracticeSession 因題目唔喺池而放棄接續、扮重新開始。
    const saved = !long ? loadActiveSession() : null
    const resumeIds =
      saved && (mode === 'normal' || mode === 'weakness') && isResumable(saved, subjectId, topicFilter, mode)
        ? saved.questionIds.slice(0, 25)
        : []
    if (resumeIds.length > 0) {
      params.set('ids', resumeIds.join(','))
      params.set('size', String(resumeIds.length))
    } else {
      // DOCX P3 cooldown: exclude recently attempted questions for this subject when possible
      const recentIds = getSeen(subjectId).slice(0, 80)
      if (recentIds.length > 0) {
        params.set('exclude', recentIds.join(','))
      }
    }
    fetch(`/api/practice/catalog?${params.toString()}`)
      .then(async (res) => {
        if (res.status === 404) {
          // 純書寫課題（例如中文命題／實用寫作）用 MC 入口入嚟會空池：
          // 自動轉去同一課題嘅書寫卷，唔好俾學生見「冇題」。
          if (!long && topicFilter && alive) {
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
        const body = (await res.json()) as { questions?: PublicMc[] | PublicWritten[] }
        if (!alive) return
        if (long) setWrittenBank((body.questions ?? []) as PublicWritten[])
        else setMcBank((body.questions ?? []) as PublicMc[])
      })
      .catch(() => {
        if (alive) setLoadError('network')
      })
    return () => {
      alive = false
    }
  }, [subjectId, long, guestBlocked, comingSoon, topicFilter, sessionSize, mode])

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

  // Wait for auth before gating — avoids a flash of the runner then the wall.
  if (isAuthUiEnabled() && authStatus === 'loading') return <Loading kind={long ? undefined : 'mc'} />
  if (guestBlocked) return <GuestSessionGate returnPath={returnPath} />

  if (comingSoon) return <BankLoadError subjectId={subjectId} reason="coming_soon" />
  if (loadError) return <BankLoadError subjectId={subjectId} reason={loadError} />

  // A subject with electives needs an answer before the first session. The
  // dialog accepts "not assigned / not sure", which shows every topic.
  if (hasElectives(subjectId) && (!electives.ready || !electives.complete)) {
    return electives.ready ? <ElectiveSelector subject={subjectId} /> : <Loading />
  }

  if (long) {
    if (scopedWritten === null) return <Loading />
    return (
      <LongPracticeSession
        key={subjectId + '|' + (topicFilter ?? '') + '|long'}
        bank={writtenForSession ?? []}
        subjectId={subjectId}
        topicFilter={topicFilter}
      />
    )
  }

  if (scopedMc === null) return <Loading kind="mc" />

  return (
    <PracticeSession
      key={subjectId + '|' + (topicFilter ?? '') + '|' + mode + '|' + (cause ?? '') + '|' + (sessionSize ?? '')}
      bank={scopedMc}
      subjectId={subjectId}
      topicFilter={topicFilter}
      sessionSize={sessionSize ?? SESSION_SIZE}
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
}): string {
  const q = new URLSearchParams()
  q.set('subject', opts.subjectId)
  if (opts.topicFilter) q.set('topic', opts.topicFilter)
  if (opts.mode === 'weakness' || opts.mode === 'long') q.set('mode', opts.mode)
  if (opts.mode === 'cause' && opts.cause) {
    q.set('mode', 'cause')
    q.set('cause', opts.cause)
  }
  if (opts.sessionSize === 1) q.set('size', '1')
  return `/practice?${q.toString()}`
}
