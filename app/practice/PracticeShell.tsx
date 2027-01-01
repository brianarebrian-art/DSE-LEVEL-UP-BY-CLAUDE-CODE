'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useLocale, useT } from '@/lib/i18n'
import PracticeGate from './PracticeGate'
import { parseCause } from '@/lib/causeMode'
import { parseTimedSet } from '@/lib/timedSet'
import { isSetTextId, parseSetTextQType, SET_TEXT_TOPIC } from '@/lib/setTexts'
import PracticeSupport from '@/components/PracticeSupport'
// NTM 溫柔二次確認：開咗「今晚唔溫得」入嚟會先問一次（零強制，確認即放行）
import NotTonightGate from '@/components/NotTonightGate'
import { ArrowRight, BookOpen, Loader2 } from 'lucide-react'

// 2026-07-29：由 `page.tsx` 原封不動搬過嚟。搬遷原因見 page.tsx 檔首註釋 ——
// page.tsx 本身要變返 server component 先有伺服器端內容俾爬蟲讀，
// 而本檔所有互動邏輯（鎖死引擎／錯因自診／NTM／SEN 支援）維持不變。

function LoadingScreen() {
  const t = useT()
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface px-4 pt-16 text-ink-muted"
      role="status"
      aria-live="polite"
    >
      <Loader2 size={28} aria-hidden className="animate-spin text-accent motion-reduce:animate-none" />
      <span className="text-sm">{t.common.loading}</span>
    </div>
  )
}

/** Nielsen H5／H2：冇 ?subject= 時唔默認數學——避免「開始練習」靜默開錯科。 */
function MissingSubject() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="flex flex-col items-center justify-center gap-4 bg-surface px-4 pb-16 pt-6 text-center text-ink-soft">
      <BookOpen size={36} aria-hidden className="text-accent" />
      <h2 className="text-xl font-semibold text-ink">
        {en ? 'Pick a subject to start' : '先揀一科再開始'}
      </h2>
      <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
          {en
            ? 'Practice needs a subject. Use Continue / start to pick up where you left off, or browse all subjects.'
            : '練習要指定科目。用「繼續／開始練習」接返上次，或者去科目總覽揀一科。'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/#quick-start"
          className="pressable inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-control)] bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover"
        >
          {en ? 'Continue / start' : '繼續／開始練習'} <ArrowRight size={16} aria-hidden />
        </Link>
        <Link
          href="/subjects"
          className="pressable inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-control)] border border-line-strong px-5 text-sm text-ink-soft hover:bg-surface-sunken"
        >
          {en ? 'All subjects' : '科目總覽'}
        </Link>
      </div>
    </div>
  )
}

function PracticeRouter() {
  const params = useSearchParams()
  const subjectId = params.get('subject')
  const topicFilter = params.get('topic')
  // `long` = 書寫題獨立卷（決策 ②）。同 MC 卷完全分開，唔共用 sessionSize。
  const rawMode = params.get('mode')
  // `cause` = practise by self-diagnosed error cause (UX audit F1, lib/causeMode.ts).
  // Without a valid ?cause= it is an ordinary session.
  const cause = parseCause(params.get('cause'))
  const mode =
    rawMode === 'weakness' ? 'weakness' : rawMode === 'long' ? 'long' : rawMode === 'cause' && cause ? 'cause' : 'normal'
  // C6「只做 1 題」：唯一支援嘅細卷尺寸。刻意唔開放任意數字 ——
  // 呢個入口存在嘅意義係「門檻低到冇得再低」，唔係一個自訂長度功能。
  const timedSet = mode === 'long' ? null : parseTimedSet(params.get('size'), params.get('timed'))
  const size = timedSet ?? (params.get('size') === '1' ? 1 : undefined)
  // 指定文言篇章按篇練習：?subject=chinese&topic=reading_classical&text=<篇 id>
  // &qtype=mixed|mc|text|long。text 唔啱（唔係十二篇之一／唔係中文科）就當
  // 冇呢個參數，行返一般課題練習，唔好俾學生入到一個空池。
  const textParam = params.get('text')
  const setText =
    subjectId === 'chinese' && isSetTextId(textParam) ? textParam : null
  const qtype = setText ? (parseSetTextQType(params.get('qtype')) ?? 'mixed') : null

  if (!subjectId) return <MissingSubject />

  // Re-mount the gate (and the session beneath it) whenever subject/topic/mode changes.
  return (
    <PracticeGate
      key={`${subjectId}|${topicFilter ?? ''}|${mode}|${cause ?? ''}|${size ?? ''}|${timedSet ? 'timed' : ''}|${setText ?? ''}|${qtype ?? ''}`}
      subjectId={subjectId}
      topicFilter={setText ? SET_TEXT_TOPIC : topicFilter}
      mode={mode}
      cause={mode === 'cause' ? cause : null}
      sessionSize={size}
      timedSet={timedSet}
      setText={setText}
      qtype={qtype}
    />
  )
}

export default function PracticeShell() {
  return (
    <>
      <Suspense fallback={<LoadingScreen />}>
        <NotTonightGate>
          <PracticeRouter />
        </NotTonightGate>
      </Suspense>
      {/* 支援小隊：唞一唞（4-7-8 呼吸）+ 易讀字體切換。防跳行閱讀尺已改為全站常駐（見 layout） */}
      <PracticeSupport />
    </>
  )
}
