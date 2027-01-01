'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Brain, LifeBuoy } from 'lucide-react'
import CauseMark from '@/components/marks/CauseMark'
import { writtenSnippet } from '@/lib/practice/checkClient'
import TextQuestionCard from '@/components/TextQuestionCard'
import LongQuestionCard from '@/components/LongQuestionCard'
import QuestionProvenance from '@/components/QuestionProvenance'
import { EnoughTodayButton } from '@/components/PracticeSupport'
import { A11yButton } from '@/components/A11yPanel'
import { useLocale } from '@/lib/i18n'
import { getSubject } from '@/data/subjects'
import { useAuthSession } from '@/lib/auth/session'
import { answeredBucket, trackAggregateEvent } from '@/lib/attribution'
import { sendPracticeCount } from '@/lib/practiceCount'
import { markGuestFreeSessionUsed } from '@/lib/guestPracticeQuota'
import { getSeen, orderUnseenFirst, recordSeen } from '@/lib/seen'
import { recordTopicOutcomes } from '@/lib/topicStats'
import { logReverseError, type ReverseCause } from '@/lib/reverseLog'
import type { SelfAssessment, WrittenQuestion } from '@/data/questions/types'

// 書寫題練習（?mode=long）—— 同 20 題 MC 流程【完全分開】嘅獨立卷。
//
// 2026-07-31 Brian 拍板三項決策，全部喺呢個檔落實：
//
// ① 自評完全分開統計。書寫題只寫入【錯題本（reverseLog）】同【課題掌握度
//    （topicStats）】，**唔會**呼叫 recordAttempt() —— 即係唔入 dse_progress，
//    因此唔會流入整體準確率、predictGrade 等級預測、或每日 3:5:2 學習光譜。
//    理由：自評係學生自己講，唔係客觀分。混入去就等於將主觀數據當客觀指標展示。
//    （光譜亦刻意排除：3:5:2 節奏係按 MC 校準，一條 6 分鐘長題目當一格會失真。）
//
// ② 獨立 session，一次 3 條（DEFAULT_LONG_SESSION）。MC session 一個字都冇改。
//    一條長題目建議用時 5–15 分鐘，同 MC 唔可以 1:1 換算；混入同一個 20 題卷
//    會令「20 題」失去意義。呢個分卷亦對應真實 DSE 卷一／卷二結構。
//
// ③ 唔觸發反思鎖。鎖死由「客觀答錯」觸發（2026-09-05 起不再限中高難度）；書寫題冇客觀
//    對錯，只有自評。若用自評「仲未掌握」去觸發強制凍結，等於【懲罰誠實自評】——
//    學生好快就會學識揀「完全掌握」嚟避開凍結，自評數據即刻失去價值。
//    改為溫和邀請：想記低錯因就撳，唔想就跳過，唔記錄 = 唔會捏造 cause。
export const DEFAULT_LONG_SESSION = 3

// 自評三級 → 課題掌握度嘅得分權重。full = 完全掌握、partial = 部分明白。
// 「部分明白」記半分而非 0：學生寫得出部分步驟同完全唔識，唔應該當同一件事。
const CREDIT: Record<SelfAssessment, number> = {
  correct: 1, full: 1, partial: 0.5, wrong: 0, none: 0,
}

// 同 AnswerSheetClient 一致：`Date.now()` 唔可以喺 component body 直接叫，
// react-hooks 嘅純度規則證明唔到嗰個函數唔會喺 render 期間執行。抽上 module
// scope 之後，呼叫點就明確唔屬於 render。
const nowMs = () => Date.now()

const CAUSES: { key: ReverseCause; zh: string; en: string }[] = [
  { key: 'A', zh: '概念盲區', en: 'Conceptual blind spot' },
  { key: 'B', zh: '審題陷阱', en: 'Misread the question' },
  { key: 'C', zh: '運算粗心', en: 'Careless working' },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function LongPracticeSession({
  bank,
  subjectId,
  topicFilter,
  sessionSize = DEFAULT_LONG_SESSION,
  sessionLabel,
  againHref,
}: {
  bank: WrittenQuestion[]
  subjectId: string
  topicFilter: string | null
  sessionSize?: number
  /** 頂欄 session 標籤（例如指定篇章純短答）；唔傳就用預設「長題目練習 · 自評制」。 */
  sessionLabel?: { zh: string; en: string }
  /** 收結「再做一組」連結；唔傳就返本科書寫卷。按篇練習要傳返同一篇同一題型。 */
  againHref?: string
}) {
  const { locale } = useLocale()
  const { status: authStatus } = useAuthSession()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)

  // 輪替名單同 MC 分開 —— 兩邊題型、節奏、session 大小都唔同，溝埋只會互相
  // 食對方嘅名額。`ssr: false`（見 PracticeGate）所以喺 useMemo 讀 localStorage
  // 安全，同本檔原本就喺 useMemo 度 shuffle 一樣。
  const seenKey = `${subjectId}:long`

  const questions = useMemo(() => {
    const pool = topicFilter ? bank.filter((q) => q.topic === topicFilter) : bank
    // 優先出未見過嘅，其次出最耐冇見過嘅 —— 同 MC 一致（PracticeSession.tsx）。
    //
    // 2026-08-27 之前呢度係 `shuffle(pool).slice(0, sessionSize)`：純隨機，
    // 完全冇記住學生見過乜。實測 30 條、每次 3 條：
    //   · 做勻 30 條平均要 38.9 個 session（有輪替嘅話係 10 個），最壞 129 個
    //   · 做夠 10 個 session（即 30 條嘅份量）平均只見過 19.5 / 30 條
    //   · 即係要做 117 條先見勻 30 條 —— 重複咗 87 條
    // 學生會覺得「得嗰幾條」，但題目一直喺度，只係輪唔到。呢個同 2026-08-27
    // 喺 MC 捉到嗰個「假題庫」bug 係同一類（見 lib/seen.ts 檔頭嘅實測數字）。
    //
    // 隨機性冇減：未見過嗰批照樣洗牌，所以背唔到出題次序。
    return orderUnseenFirst(pool, getSeen(seenKey), shuffle).slice(0, sessionSize)
  }, [bank, topicFilter, sessionSize, seenKey])

  // 記低今次出過邊幾條，下一卷先避得開。
  useEffect(() => {
    recordSeen(seenKey, questions.map((q) => q.id))
  }, [seenKey, questions])

  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)
  // 已自評但仲未決定要唔要記錯因嘅題目（決策 ③ 嘅溫和邀請）
  const [inviteFor, setInviteFor] = useState<WrittenQuestion | null>(null)
  const [assessed, setAssessed] = useState<{ q: WrittenQuestion; credit: number }[]>([])

  // Unsigned visitors: finishing a written set uses the one free session (Fluid CPU).
  useEffect(() => {
    if (!done || authStatus === 'authenticated') return
    markGuestFreeSessionUsed()
  }, [done, authStatus])

  // 聚合量度（2026-12-21）：訪客同登入都計，只送類別。
  const aggregateStartCounted = useRef(false)
  const aggregateCompleteCounted = useRef(false)
  const countStartedRef = useRef(false)
  const countCompletedRef = useRef(false)
  useEffect(() => {
    if (aggregateStartCounted.current || questions.length === 0 || authStatus === 'loading') return
    aggregateStartCounted.current = true
    trackAggregateEvent('practice_start', { subject: subjectId, format: 'written' })
  }, [questions.length, authStatus, subjectId])
  useEffect(() => {
    if (!done || countCompletedRef.current || authStatus !== 'authenticated') return
    countCompletedRef.current = true
    sendPracticeCount({ subject: subjectId, event: 'completed', fromResult: false, answered: questions.length, mode: 'full' })
  }, [done, questions.length, subjectId, authStatus])
  useEffect(() => {
    if (!done || aggregateCompleteCounted.current) return
    aggregateCompleteCounted.current = true
    trackAggregateEvent('practice_complete', {
      subject: subjectId, format: 'written', answered_bucket: answeredBucket(questions.length),
    })
  }, [done, questions.length, subjectId])

  const current = questions[idx]

  const advance = () => {
    setInviteFor(null)
    if (idx + 1 >= questions.length) setDone(true)
    else setIdx((i) => i + 1)
  }

  const handleResult = (q: WrittenQuestion, level: SelfAssessment) => {
    if (!countStartedRef.current && idx === 0 && authStatus === 'authenticated') {
      countStartedRef.current = true
      sendPracticeCount({ subject: subjectId, event: 'started', fromResult: false, answered: 0, mode: 'full' })
    }
    trackAggregateEvent('practice_question_answered', {
      subject: subjectId, format: 'written', question_index: String(idx + 1),
    })
    const credit = CREDIT[level] ?? 0
    // ① 課題掌握度 —— 唯一兩個寫入點之一
    recordTopicOutcomes(subjectId, [
      { topic: q.topic, label: en ? (q.topicEn ?? q.topicZh) : q.topicZh, correct: credit, total: 1 },
    ])
    setAssessed((a) => [...a, { q, credit }])
    // 未完全掌握先出錯因邀請；完全掌握就直接過下一題
    if (credit < 1) setInviteFor(q)
    else advance()
  }

  // ① 錯題本 —— 只有學生真係揀咗錯因先記錄。跳過就唔寫，唔會捏造 cause。
  const logCause = (q: WrittenQuestion, cause: ReverseCause) => {
    logReverseError({
      subjectId,
      questionId: q.id,
      topic: en ? (q.topicEn ?? q.topicZh) : q.topicZh,
      topicId: q.topic,
      cause,
      selected: tr('（書寫題自評）', '(written self-assessment)'),
      correct: (q.referenceAnswer || writtenSnippet(q.id) || '（提交後對照參考答案）').slice(0, 120),
      ts: nowMs(),
      difficulty: q.difficulty, // 真相引擎：分辨基礎盲點 vs 進階未消化
    })
    advance()
  }

  if (questions.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4 pt-16 text-ink">
 <div className="max-w-md text-center">
 <Brain size={36} aria-hidden className="mx-auto mb-3 text-ink-muted" />
 <p className="mb-2 text-lg font-semibold">{tr('呢科暫時未有長題目', 'No written questions here yet')}</p>
 <p className="mb-6 text-sm leading-relaxed text-ink-muted">
            {tr(
              '想即刻練，可以先做選擇題。',
              'The multiple-choice bank is ready now.',
            )}
          </p>
 <Link
            href={`/practice?subject=${subjectId}`}
            className="btn-primary pressable"
          >
            {tr('去做選擇題', 'Practise multiple choice')} <ArrowRight size={16} aria-hidden />
 </Link>
 </div>
 </div>
    )
  }

  if (done) {
    // 刻意【冇分數、冇等級、冇百分比】—— 自評唔係客觀分（決策 ①）。
    const shaky = assessed.filter((a) => a.credit < 1)
    return (
      <div className="min-h-screen bg-surface px-4 pb-24 pt-16 text-ink sm:px-8">
 <div className="mx-auto max-w-2xl">
 <h2 className="text-2xl font-medium mb-3">
            {tr(`你做完咗 ${assessed.length} 條書寫題`, `You worked through ${assessed.length} written questions`)}
          </h2>
 <p className="text-sm text-ink-muted leading-relaxed mb-8">
            {tr(
              '書寫題冇機器分數 —— 因為真正嘅評分準則要人先睇得懂。你嘅自評已寫入課題練習紀錄，唔會計入準確率或練習表現估算。',
              'There is no machine score here — a real marking scheme needs a human eye. Your self-assessment goes into your topic practice record only; it never counts towards accuracy or the practice performance estimate.',
            )}
          </p>

          {shaky.length > 0 && (
 <div className="rounded-2xl border border-gold/30 bg-gold/10 p-5 mb-8">
 <p className="text-sm font-medium text-gold mb-2">
                {tr('你發現咗值得再睇嘅課題', 'Topics worth another look')}
              </p>
 <ul className="text-sm text-ink-soft space-y-1">
                {[...new Set(shaky.map((a) => (en ? (a.q.topicEn ?? a.q.topicZh) : a.q.topicZh)))].map((t) => (
 <li key={t}>· {t}</li>
 ))}
 </ul>
 </div>
 )}

 <div className="flex flex-wrap gap-3">
 <Link
              href={againHref ?? `/practice?subject=${subjectId}&mode=long`}
              className="btn-primary"
            >
              {tr('再做一組', 'Another set')}
            </Link>
 <Link
              href="/dashboard"
              className="btn-secondary"
            >
              {tr('睇返我嘅進度', 'See my progress')}
            </Link>
 </div>
 </div>
 </div>
 )
 }

  return (
    // practice-session：同 MC 練習一樣，令 globals.css 收起 .a11y-fab（頂欄已有
    // A11yButton !inline-flex）。缺呢個 class 時，md+ 會頂欄＋FAB 雙入口開同一個 panel。
    <div className="practice-session min-h-screen bg-surface px-4 py-6 text-ink sm:px-8 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <div className="chrome-material sticky top-16 z-30 -mx-1 mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-b border-line px-1 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
          <span className="flex min-w-[8.5rem] flex-1 items-center gap-2">
            {/* 科目名同 MC 頂欄一致（2026-12-12 真機：書寫頁頂欄冇科目名）。 */}
            <span className="min-w-[7rem] flex-1 break-normal text-[13px] font-medium leading-tight text-ink">
              {(() => { const m = getSubject(subjectId); return m ? tr(m.name, m.nameEn) : tr('練習', 'Practice') })()}
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs text-ink-muted">
              {tr(`第 ${idx + 1} / ${questions.length} 條`, `${idx + 1} of ${questions.length}`)}
            </span>
          </span>
          <span className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 sm:gap-3">
            <span className="text-[11px] text-ink-muted">
              {sessionLabel ? tr(sessionLabel.zh, sessionLabel.en) : tr('書寫練習 · 自評制', 'Written practice · self-assessed')}
            </span>
            <EnoughTodayButton />
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('dse-open-sos'))}
              aria-label={tr('情緒支援', 'Emotional support')}
              className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-lg text-accent hover:bg-line"
            >
              <LifeBuoy size={20} aria-hidden />
            </button>
            {/* 手機的無障礙入口（2026-09-30 Yuna 決定 1）；!inline-flex 令桌面頂欄亦顯示。 */}
            <A11yButton className="!inline-flex" />
          </span>
        </div>

        <p className="mb-3 text-xs leading-relaxed text-ink-muted">{en ? 'Written self-assessment practice, not a full mock paper. Questions have not been reviewed question by question by a registered teacher.' : '書寫自評練習，唔係完整模擬卷。題目未經註冊教師逐題審定。'}</p>
        {current.type === 'long' ? (
          <LongQuestionCard key={current.id} q={current} onResult={(l) => handleResult(current, l)} />
 ) : (
 <TextQuestionCard key={current.id} q={current} onResult={(l) => handleResult(current, l)} />
        )}
        <QuestionProvenance questionId={current.id} subjectId={subjectId} year={current.year} />

        {/* ③ 溫和邀請 —— 唔係強制凍結。撳「暫時唔使」一樣可以行落去。 */}
        {inviteFor && (
          <div className="mt-5 rounded-2xl border border-line bg-surface-raised p-5">
 <p className="text-sm text-ink-soft mb-1 inline-flex items-center gap-2">
 <Brain size={16} className="text-accent" aria-hidden />
              {tr('想唔想順手記低今次係邊一種？', 'Want to note what kind this was?')}
            </p>
 <p className="text-xs text-ink-muted mb-3 leading-relaxed">
              {tr('記低咗會入你嘅錯誤模式統計，之後溫書搵返會快好多。唔想記都完全冇問題。',
                  'It goes into your error-pattern stats so revision is faster later. Skipping is completely fine.')}
            </p>
 <div className="grid gap-2 sm:grid-cols-3">
              {CAUSES.map((c) => (
 <button
                  key={c.key}
                  onClick={() => logCause(inviteFor, c.key)}
                  className="btn-secondary text-sm"
                >
                  <CauseMark cause={c.key} size="sm" />
                  {en ? c.en : c.zh}
                </button>
 ))}
 </div>
 <button
              onClick={advance}
              className="btn-text mt-3 text-sm"
            >
              {tr('暫時唔使，繼續 →', 'Skip for now →')}
            </button>
 </div>
 )}
 </div>
 </div>
  )
}
