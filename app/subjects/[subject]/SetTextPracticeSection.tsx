'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpenText } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import {
  SET_TEXTS,
  SET_TEXT_QTYPES,
  SET_TEXT_QTYPE_LABELS,
  SET_TEXT_SESSION_SIZE,
  setTextPracticeHref,
  type SetTextCounts,
  type SetTextQType,
  type SetTextTypeCounts,
} from '@/lib/setTexts'

// 中文科頁「按指定文言篇章練習」：十二篇逐篇入口，每篇可揀
// 混合／純 MC／純短答／純長答。題數由 /api/practice/set-text-counts
// 即時攞（同練習題池同一個已出版 A 級池）；載入中／載入唔到就如實講，
// 唔扮 0 題。某種題型真係 0 題嗰陣，該掣停用並寫明暫未有題，
// 唔俾學生撳入去先發現冇題。

type CountsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; counts: SetTextCounts }

function countFor(counts: SetTextTypeCounts, qtype: SetTextQType): number {
  return qtype === 'mixed' ? counts.total : counts[qtype]
}

export default function SetTextPracticeSection() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [state, setState] = useState<CountsState>({ status: 'loading' })

  useEffect(() => {
    let alive = true
    fetch('/api/practice/set-text-counts')
      .then(async (res) => {
        if (!res.ok) throw new Error('set_text_counts')
        return (await res.json()) as SetTextCounts
      })
      .then((counts) => {
        if (alive) setState({ status: 'ready', counts })
      })
      .catch(() => {
        if (alive) setState({ status: 'error' })
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <section aria-labelledby="set-text-practice" className="mb-10">
      <h2
        id="set-text-practice"
        className="mb-2 flex items-center gap-2 text-lg font-medium text-ink"
      >
        <BookOpenText size={20} aria-hidden className="shrink-0 text-accent" />
        {en
          ? 'Practise by prescribed classical text'
          : '按指定文言篇章練習'}
      </h2>
      <p className="mb-4 text-sm leading-relaxed text-ink-muted">
        {en
          ? 'The twelve prescribed classical texts for Paper 1 Part A. Pick a text, then choose mixed questions, MC only, short answer only, or long answer only. Questions are answered in Chinese; the interface follows your language choice.'
          : '卷一甲部十二篇指定文言篇章。揀一篇，再揀混合、純 MC、純短答或純長答。題目以中文作答，介面語言跟你嘅選擇。'}
      </p>
      <p className="mb-4 text-xs leading-relaxed text-ink-muted">
        {en
          ? `One set: mixed ${SET_TEXT_SESSION_SIZE.mixed} · MC only ${SET_TEXT_SESSION_SIZE.mc} · short answer only ${SET_TEXT_SESSION_SIZE.text} · long answer only ${SET_TEXT_SESSION_SIZE.long} questions (fewer if the text has fewer). Written questions are self-assessed against the reference answer.`
          : `每節題數：混合 ${SET_TEXT_SESSION_SIZE.mixed} 題 · 純 MC ${SET_TEXT_SESSION_SIZE.mc} 題 · 純短答 ${SET_TEXT_SESSION_SIZE.text} 題 · 純長答 ${SET_TEXT_SESSION_SIZE.long} 題（該篇題目不足時照實際題數）。書寫題對照參考答案自評。`}
      </p>

      {state.status === 'loading' && (
        <p className="mb-4 text-sm text-ink-muted" role="status">
          {en
            ? 'Loading question counts for each text…'
            : '正在載入每篇題數…'}
        </p>
      )}
      {state.status === 'error' && (
        <p className="mb-4 text-sm text-ink-muted" role="status">
          {en
            ? 'Question counts could not load just now. You can still start practice below; each set shows how many questions it has.'
            : '題數暫時載入唔到。下面仍然可以開始練習，每節會顯示實際題數。'}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {SET_TEXTS.map((text) => {
          const counts =
            state.status === 'ready' ? state.counts.texts[text.id] : null
          return (
            <div
              key={text.id}
              className="rounded-2xl border border-line bg-surface-raised p-4"
            >
              <div className="mb-0.5 font-medium text-ink">
                {en ? text.en : text.zh}
              </div>
              <div className="mb-2 text-xs text-ink-muted">
                {en ? `${text.zh} · ${text.author}` : text.author}
              </div>
              <div className="mb-3 text-xs tabular-nums text-ink-muted">
                {counts
                  ? en
                    ? `${counts.total} questions · MC ${counts.mc} · short ${counts.text} · long ${counts.long}`
                    : `共 ${counts.total} 題 · MC ${counts.mc} · 短答 ${counts.text} · 長答 ${counts.long}`
                  : state.status === 'loading'
                    ? en
                      ? 'Question count loading…'
                      : '題數載入中…'
                    : en
                      ? 'Question count unavailable'
                      : '題數暫時未能顯示'}
              </div>
              <div className="flex flex-wrap gap-2">
                {SET_TEXT_QTYPES.map((qtype) => {
                  const label = en
                    ? SET_TEXT_QTYPE_LABELS[qtype].en
                    : SET_TEXT_QTYPE_LABELS[qtype].zh
                  const available = counts === null || countFor(counts, qtype) > 0
                  if (!available) {
                    return (
                      <span
                        key={qtype}
                        aria-disabled="true"
                        className="inline-flex min-h-11 items-center rounded-xl border border-line px-3 text-xs font-medium text-ink-muted opacity-60"
                      >
                        {label}
                        {en ? ' · none yet' : ' · 暫未有題'}
                      </span>
                    )
                  }
                  return (
                    <Link
                      key={qtype}
                      href={setTextPracticeHref(text.id, qtype)}
                      aria-label={
                        en
                          ? `${text.en}: ${label} practice`
                          : `${text.zh}：${label}練習`
                      }
                      className={`inline-flex min-h-11 items-center rounded-xl px-3 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                        qtype === 'mixed'
                          ? 'bg-accent-strong text-on-accent hover:bg-accent-hover'
                          : 'border border-line-strong text-ink-soft hover:bg-surface-sunken'
                      }`}
                    >
                      {label}
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-ink-muted">
        {en
          ? 'Cross-text comparison questions count under each text they mention, so the twelve totals can add up to more than the topic total.'
          : '跨篇比較題會同時計入相關篇章，所以十二篇題數加埋可以多過課題總數。'}
      </p>
    </section>
  )
}
