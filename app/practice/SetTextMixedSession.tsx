'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Brain, CheckCircle2, Lightbulb } from 'lucide-react'
import MathText from '@/components/MathText'
import TextQuestionCard from '@/components/TextQuestionCard'
import LongQuestionCard from '@/components/LongQuestionCard'
import QuestionProvenance from '@/components/QuestionProvenance'
import QuestionMedia from '@/components/QuestionMedia'
import { EnoughTodayButton } from '@/components/PracticeSupport'
import { A11yButton } from '@/components/A11yPanel'
import { useLocale } from '@/lib/i18n'
import { useAuthSession } from '@/lib/auth/session'
import { answeredBucket, trackAggregateEvent } from '@/lib/attribution'
import { sendPracticeCount } from '@/lib/practiceCount'
import { markGuestFreeSessionUsed } from '@/lib/guestPracticeQuota'
import { fetchMcCheck } from '@/lib/practice/checkClient'
import type { McCheckResult, PublicMc } from '@/lib/practice/publicQuestion'
import { recordSeen } from '@/lib/seen'
import { recordTopicOutcomes } from '@/lib/topicStats'
import { recordConceptHits, textsInQuestion } from '@/lib/conceptNet'
import {
  SET_TEXT_QTYPES,
  SET_TEXT_QTYPE_LABELS,
  setTextById,
  setTextPracticeHref,
} from '@/lib/setTexts'
import type { SelfAssessment, WrittenQuestion } from '@/data/questions/types'

// 指定文言篇章「混合」練習：同一節入面 MC、短答、長答交錯出現。
//
// 純 MC 行 PracticeSession、純短答／純長答行 LongPracticeSession，
// 只有混合需要呢個 runner —— 三種題型嘅判分方式唔同（MC 客觀核對、
// 書寫自評），所以收結只報「MC 揀中幾多、書寫自評幾多條」，
// 唔合成一個分數，更加唔估等級（同 LongPracticeSession 決策 ① 一致：
// 自評唔係客觀分，唔入準確率同練習表現估算）。
//
// 紀錄：MC 同書寫都寫課題掌握度（topicStats）；MC 揀中寫概念網。
// 唔寫 recordAttempt —— 混合節唔係一份 MC 卷，入咗去會污染等級估算。

export type MixedItem =
  | { kind: 'mc'; q: PublicMc }
  | { kind: 'written'; q: WrittenQuestion }

const CREDIT: Record<SelfAssessment, number> = {
  correct: 1, full: 1, partial: 0.5, wrong: 0, none: 0,
}

const TYPE_LABEL: Record<string, { zh: string; en: string }> = {
  mc: { zh: '選擇題', en: 'Multiple choice' },
  text: { zh: '短答題', en: 'Short answer' },
  long: { zh: '長答題', en: 'Long answer' },
}

export default function SetTextMixedSession({
  items,
  textId,
}: {
  items: MixedItem[]
  textId: string
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
  const { status: authStatus } = useAuthSession()
  const text = setTextById(textId)
  const textName = text ? (en ? text.en : text.zh) : tr('指定文言篇章', 'Prescribed text')

  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)
  const [mcAnswered, setMcAnswered] = useState(0)
  const [mcCorrect, setMcCorrect] = useState(0)
  const [writtenDone, setWrittenDone] = useState(0)

  // MC 作答狀態（逐題重置，用 key 換題時連同組件一齊換）
  const [picked, setPicked] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [reveal, setReveal] = useState<McCheckResult | null>(null)
  const [checkFailed, setCheckFailed] = useState(false)
  const recordedRef = useRef<Set<string>>(new Set())

  // 記低今次出過邊幾條，下一節先避得開。MC 同書寫各用返自己條輪替名單，
  // 同 PracticeSession／LongPracticeSession 一致。
  useEffect(() => {
    recordSeen('chinese', items.filter((i) => i.kind === 'mc').map((i) => i.q.id))
    recordSeen('chinese:long', items.filter((i) => i.kind === 'written').map((i) => i.q.id))
  }, [items])

  useEffect(() => {
    if (!done || authStatus === 'authenticated') return
    markGuestFreeSessionUsed()
  }, [done, authStatus])

  // 聚合量度（2026-12-21）：訪客同登入都計，只送類別。
  const aggregateStartCounted = useRef(false)
  const aggregateCompleteCounted = useRef(false)
  const countStartedRef = useRef(false)
  const countCompletedRef = useRef(false)
  const countStartOnce = () => {
    if (countStartedRef.current || idx !== 0 || authStatus !== 'authenticated') return
    countStartedRef.current = true
    sendPracticeCount({ subject: 'chinese', event: 'started', fromResult: false, answered: 0, mode: 'full' })
  }
  useEffect(() => {
    if (aggregateStartCounted.current || items.length === 0 || authStatus === 'loading') return
    aggregateStartCounted.current = true
    trackAggregateEvent('practice_start', { subject: 'chinese', format: 'mixed' })
  }, [items.length, authStatus])
  useEffect(() => {
    if (!done || countCompletedRef.current || authStatus !== 'authenticated') return
    countCompletedRef.current = true
    sendPracticeCount({ subject: 'chinese', event: 'completed', fromResult: false, answered: items.length, mode: 'full' })
  }, [done, items.length, authStatus])
  useEffect(() => {
    if (!done || aggregateCompleteCounted.current) return
    aggregateCompleteCounted.current = true
    trackAggregateEvent('practice_complete', {
      subject: 'chinese', format: 'mixed', answered_bucket: answeredBucket(items.length),
    })
  }, [done, items.length])

  const current = items[idx]

  const advance = () => {
    setPicked(null)
    setReveal(null)
    setCheckFailed(false)
    if (idx + 1 >= items.length) setDone(true)
    else setIdx((i) => i + 1)
  }

  const checkMc = async (q: PublicMc) => {
    if (!picked || checking || reveal) return
    setChecking(true)
    setCheckFailed(false)
    try {
      const result = await fetchMcCheck('chinese', q.id, picked)
      setReveal(result)
      if (!recordedRef.current.has(q.id)) {
        recordedRef.current.add(q.id)
        countStartOnce()
        trackAggregateEvent('practice_question_answered', {
          subject: 'chinese', format: 'mixed', question_index: String(idx + 1),
        })
        setMcAnswered((n) => n + 1)
        if (result.correct) setMcCorrect((n) => n + 1)
        recordTopicOutcomes('chinese', [
          {
            topic: q.topic,
            label: q.topicZh,
            labelEn: q.topicEn,
            correct: result.correct ? 1 : 0,
            total: 1,
          },
        ])
        recordConceptHits([
          { texts: textsInQuestion(q.content, q.topicZh), correct: result.correct },
        ])
      }
    } catch {
      setCheckFailed(true)
    } finally {
      setChecking(false)
    }
  }

  const handleWritten = (q: WrittenQuestion, level: SelfAssessment) => {
    if (!recordedRef.current.has(q.id)) {
      recordedRef.current.add(q.id)
      countStartOnce()
      trackAggregateEvent('practice_question_answered', {
        subject: 'chinese', format: 'mixed', question_index: String(idx + 1),
      })
      setWrittenDone((n) => n + 1)
      recordTopicOutcomes('chinese', [
        {
          topic: q.topic,
          label: q.topicZh,
          labelEn: q.topicEn,
          correct: CREDIT[level] ?? 0,
          total: 1,
        },
      ])
    }
    advance()
  }

  const qtypeLinks = (
    <div className="flex flex-wrap gap-2">
      {SET_TEXT_QTYPES.map((qtype) => (
        <Link
          key={qtype}
          href={setTextPracticeHref(textId, qtype)}
          className={`inline-flex min-h-11 items-center rounded-xl px-3 text-xs font-medium ${
            qtype === 'mixed'
              ? 'bg-accent-strong text-on-accent hover:bg-accent-hover'
              : 'border border-line-strong text-ink-soft hover:bg-surface-sunken'
          }`}
        >
          {en ? SET_TEXT_QTYPE_LABELS[qtype].en : SET_TEXT_QTYPE_LABELS[qtype].zh}
        </Link>
      ))}
      <Link
        href="/subjects/chinese"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line-strong px-3 text-xs font-medium text-ink-soft hover:bg-surface-sunken"
      >
        <ArrowLeft size={14} aria-hidden />
        {tr('返回中文科頁揀其他篇', 'Back to Chinese subject page')}
      </Link>
    </div>
  )

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface px-4 pt-16 text-ink">
        <div className="max-w-md text-center">
          <Brain size={36} aria-hidden className="mx-auto mb-3 text-ink-muted" />
          <p className="mb-2 text-lg font-semibold">
            {tr(`《${textName}》暫時未有混合練習題`, `No mixed practice questions for this text yet`)}
          </p>
          <p className="mb-6 text-sm leading-relaxed text-ink-muted">
            {tr(
              '可以先揀其他題型，或者返中文科頁揀其他篇章。',
              'Try another question type, or pick another text on the Chinese subject page.',
            )}
          </p>
          <div className="flex justify-center">{qtypeLinks}</div>
        </div>
      </div>
    )
  }

  if (done) {
    return (
      <div className="min-h-screen bg-surface px-4 pb-24 pt-16 text-ink sm:px-8">
        <div className="mx-auto max-w-2xl">
          <h2 className="mb-3 text-2xl font-medium">
            {tr(`《${textName}》混合練習完成`, `Mixed practice complete: ${textName}`)}
          </h2>
          <p className="mb-8 text-sm leading-relaxed text-ink-muted">
            {tr(
              `今節做咗 ${items.length} 條：選擇題揀中 ${mcCorrect} / ${mcAnswered} 條，書寫題自評 ${writtenDone} 條。書寫自評只寫入課題練習紀錄，唔會計入準確率或練習表現估算。`,
              `You worked through ${items.length} questions: ${mcCorrect} of ${mcAnswered} multiple-choice correct, and ${writtenDone} written questions self-assessed. Written self-assessment goes into your topic practice record only; it never counts towards accuracy or the practice performance estimate.`,
            )}
          </p>
          <p className="mb-3 text-sm font-medium text-ink">
            {tr('繼續練呢篇，定換個題型？', 'Keep going with this text, or switch type?')}
          </p>
          {qtypeLinks}
        </div>
      </div>
    )
  }

  const typeLabel = TYPE_LABEL[current.q.type] ?? TYPE_LABEL.mc

  return (
    <div className="practice-session min-h-screen bg-surface px-4 py-6 text-ink sm:px-8 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <div className="chrome-material sticky top-16 z-30 -mx-1 mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 border-b border-line px-1 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
          <span className="flex min-w-[8.5rem] flex-1 items-center gap-2">
            <span className="min-w-[7rem] flex-1 break-normal text-[13px] font-medium leading-tight text-ink">
              {tr(`中國語文 · 《${textName}》`, `Chinese Language · ${textName}`)}
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs text-ink-muted">
              {tr(`第 ${idx + 1} / ${items.length} 條`, `${idx + 1} of ${items.length}`)}
            </span>
          </span>
          <span className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 sm:gap-3">
            <span className="text-[11px] text-ink-muted">
              {tr(`混合練習 · ${typeLabel.zh}`, `Mixed · ${typeLabel.en}`)}
            </span>
            <EnoughTodayButton />
            <A11yButton className="!inline-flex" />
          </span>
        </div>

        <p className="mb-3 text-xs leading-relaxed text-ink-muted">
          {en
            ? 'Questions are answered in Chinese. Written questions are self-assessed, not machine-marked. This is practice, not a full mock paper.'
            : '題目以中文作答。書寫題由你自己評分，機器永不批改。呢度係練習，唔係完整模擬卷。'}
        </p>

        {current.kind === 'mc' ? (
          <div key={current.q.id} className="rounded-2xl border border-line bg-surface-raised p-5">
            <div className="mb-4 text-base leading-relaxed text-ink">
              <MathText>{current.q.content}</MathText>
            </div>
            <QuestionMedia image={current.q.image} en={en} />
            <div className="grid gap-2" role="group" aria-label={tr('選項', 'Options')}>
              {current.q.options.map((option, i) => {
                const isPicked = picked === option
                const isCorrect = reveal !== null && reveal.correctText === option
                return (
                  <button
                    key={`${current.q.id}-${i}`}
                    type="button"
                    disabled={reveal !== null || checking}
                    onClick={() => setPicked(option)}
                    aria-pressed={isPicked}
                    className={`flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors ${
                      isCorrect
                        ? 'border-accent bg-accent/[0.08] text-ink'
                        : isPicked
                          ? 'border-accent bg-accent/[0.05] text-ink'
                          : 'border-line-strong text-ink-soft hover:bg-surface-sunken'
                    } disabled:cursor-default`}
                  >
                    <span className="shrink-0 font-medium">{'ABCD'[i] ?? i + 1}.</span>
                    <MathText>{option}</MathText>
                  </button>
                )
              })}
            </div>

            {reveal === null ? (
              <div className="mt-4">
                <button
                  type="button"
                  disabled={!picked || checking}
                  onClick={() => void checkMc(current.q)}
                  className="inline-flex min-h-12 items-center rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {checking ? tr('核對緊…', 'Checking…') : tr('檢查答案', 'Check answer')}
                </button>
                {checkFailed && (
                  <p className="mt-2 text-sm text-ink-muted" role="alert">
                    {tr(
                      '核對唔到，係我哋嗰邊暫時出咗問題。撳多次「檢查答案」就得，你嘅選擇唔會唔見。',
                      'Checking failed on our side for a moment. Tap “Check answer” again — your choice is kept.',
                    )}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <p className="mb-2 inline-flex items-center gap-2 text-sm font-medium text-ink">
                  {reveal.correct ? (
                    <>
                      <CheckCircle2 size={18} aria-hidden className="text-accent" />
                      {tr('揀中，呢個概念你揸得穩。', 'Correct — you hold this concept steady.')}
                    </>
                  ) : (
                    <>
                      <Lightbulb size={18} aria-hidden className="text-gold" />
                      {tr('你發現咗一個新盲點，睇下解析再諗下。', 'You found a new blind spot — read the explanation and think it through.')}
                    </>
                  )}
                </p>
                {!reveal.correct && (
                  <p className="mb-2 text-sm leading-relaxed text-ink-soft">
                    {tr('正確答案：', 'Correct answer: ')}
                    <MathText>{reveal.correctText}</MathText>
                  </p>
                )}
                {reveal.explanation && (
                  <div className="mb-4 text-sm leading-relaxed text-ink-soft">
                    <MathText>{reveal.explanation}</MathText>
                  </div>
                )}
                <button
                  type="button"
                  onClick={advance}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover"
                >
                  {idx + 1 >= items.length
                    ? tr('睇收結', 'See summary')
                    : tr('下一題', 'Next question')}
                  <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            )}
          </div>
        ) : current.q.type === 'long' ? (
          <LongQuestionCard
            key={current.q.id}
            q={current.q}
            onResult={(level) => handleWritten(current.q, level)}
          />
        ) : (
          <TextQuestionCard
            key={current.q.id}
            q={current.q}
            onResult={(level) => handleWritten(current.q, level)}
          />
        )}
        <QuestionProvenance questionId={current.q.id} displayId={current.q.displayId} />
      </div>
    </div>
  )
}
