'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Lightbulb, Target, BookOpen, Printer, Download } from 'lucide-react'
import SubjectMark from '@/components/marks/SubjectMark'
import CauseMark from '@/components/marks/CauseMark'
import QRCode from '@/components/QRCode'
import { useLocale } from '@/lib/i18n'
import MathText from '@/components/MathText'
import { getSubject } from '@/data/subjects'
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { subjectInventory, topicInventory, liveTopicLabels, livePracticePath, inventoryStatus } from '@/app/subjects/liveInventory'
import { SITE_ORIGIN } from '@/lib/site'
import { getReverseLog, type ReverseLogEntry } from '@/lib/reverseLog'
import { getTopicStats, type TopicStatEntry } from '@/lib/topicStats'
import { accuracy, type TopicNote } from '@/lib/notes/notes'
import { getSubjectStudyNotes, type StudyNote } from '@/lib/notes/studyNotes'
import { topicExplainerSrc } from '@/data/notes/explainers'

const CAUSE_LABEL: Record<'A' | 'B' | 'C', { zh: string; en: string }> = {
  A: { zh: '概念盲區', en: 'Conceptual blindspot' },
  B: { zh: '審題陷阱', en: 'Reading trap' },
  C: { zh: '運算粗心', en: 'Execution slip' },
}

function Inner({ subjectId, initialTopic }: { subjectId: string; initialTopic?: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  const meta = getSubject(subjectId)
  const counts = useLiveBankCounts()
  const inventory = subjectInventory(counts, subjectId)
  const [note, setNote] = useState<TopicNote | null>(null)
  const [noteState, setNoteState] = useState<'loading' | 'ready' | 'empty' | 'error'>('loading')

  const [selected, setSelected] = useState<string>('')
  const [log, setLog] = useState<ReverseLogEntry[]>([])
  const [stats, setStats] = useState<TopicStatEntry[]>([])
  const [studyByTopic, setStudyByTopic] = useState<Record<string, StudyNote>>({})
  const [studyState, setStudyState] = useState<'loading' | 'ready' | 'error'>('loading')
  const topics = useMemo(() => {
    const labels = TOPIC_LABELS[subjectId] ?? []
    const known = new Set(labels.map((t) => t.id))
    const noteLabels = Object.entries(studyByTopic).filter(([id]) => !known.has(id)).map(([id, note]) => ({ id, zh: note.titleZh, en: note.titleEn, framework: '' }))
    return liveTopicLabels([...labels, ...noteLabels], counts, subjectId)
  }, [subjectId, counts, studyByTopic])

  useEffect(() => {
    setLog(getReverseLog())
    setStats(getTopicStats())
  }, [])

  useEffect(() => {
    let alive = true
    setStudyState('loading')
    setStudyByTopic({})
    getSubjectStudyNotes(subjectId).then((notes) => { if (alive) { setStudyByTopic(notes); setStudyState('ready') } })
      .catch(() => { if (alive) setStudyState('error') })
    return () => { alive = false }
  }, [subjectId])

  useEffect(() => {
    // 優先 path `/notes/{subject}/{topic}`，其次 ?topic=，最後 initialTopic／首個課題。
    // 唔好淨靠 initialTopic：click 後 router.replace 期間舊 prop 會令選項彈返。
    const pathTopic = pathname?.match(new RegExp(`^/notes/${subjectId}/([^/]+)`))?.[1] ?? ''
    const fromQuery = params.get('topic')
    const candidate = pathTopic || fromQuery || initialTopic || ''
    const next = candidate && topics.some((x) => x.id === candidate) ? candidate : (topics[0]?.id ?? '')
    setSelected((prev) => (prev === next ? prev : next))
  }, [params, topics, initialTopic, pathname, subjectId])

  useEffect(() => {
    const t = topics.find((x) => x.id === selected)
    if (!t) return
    let alive = true
    setNote(null)
    setNoteState('loading')
    const stat = stats.find((s) => s.subjectId === subjectId && s.topic === t.id)
    const mistakes = log
      .filter((e) => e.topicId === t.id || e.topic === t.zh || e.topic === (t.en ?? t.zh))
      .slice(0, 40)
      .map((e) => ({ questionId: e.questionId, topic: e.topic, topicId: e.topicId, cause: e.cause, ts: e.ts }))
    fetch('/api/notes/topic', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        subjectId,
        topicId: t.id,
        mistakes,
        attempted: stat?.total,
        wrong: stat?.wrong,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('notes')
        const body = (await res.json()) as { note?: TopicNote }
        if (!alive) return
        setNote(body.note ?? null)
        setNoteState(body.note ? 'ready' : 'empty')
      })
      .catch(() => {
        if (!alive) return
        setNote(null)
        setNoteState('error')
      })
    return () => { alive = false }
  }, [topics, selected, stats, subjectId, log])

  const study = selected ? (studyByTopic[selected] ?? null) : null

  const acc = note ? accuracy(note) : null
  const selectedInventory = selected ? topicInventory(counts, subjectId, selected) : null
  const canPractice = selectedInventory !== null && selectedInventory.total > 0
  const practicePath = selected ? livePracticePath(subjectId, selected, counts) : ''
  const practiceUrl = selected ? `${SITE_ORIGIN}${practicePath}` : ''
  const explainer = selected
    ? topicExplainerSrc(subjectId, selected, study?.explainerSrc)
    : null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-28 sm:pb-8">
      <Link
        href="/notes"
        className="no-print mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-accent-strong hover:underline"
      >
        <ArrowLeft size={15} aria-hidden="true" /> {tr('所有科目', 'All subjects')}
      </Link>

      <header className="mb-5">
        <h2 className="flex items-center gap-2 text-2xl font-medium text-ink">
          {meta ? <SubjectMark subject={meta} size="md" /> : null}
          {en ? meta?.nameEn : meta?.name}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {inventory === null ? inventoryStatus(en) : tr(`即時題庫：${inventory.total} 題 · ${Object.values(inventory.topics).filter((t) => t.total > 0).length} 個有題課題`, `Live bank: ${inventory.total} questions · ${Object.values(inventory.topics).filter((t) => t.total > 0).length} topics with questions`)}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          {studyState === 'ready' ? tr(`${Object.keys(studyByTopic).length} 份可閱讀筆記（與題庫數量分開）`, `${Object.keys(studyByTopic).length} readable notes (separate from bank coverage)`) : tr('筆記內容可獨立閱讀', 'Notes can be read independently')}
        </p>
      </header>

      {/* 課題選擇：手機橫向滑動，唔逼爆一行 */}
      <div className="no-print mb-5 -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {topics.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelected(t.id)
              router.replace(`/notes/${subjectId}/${t.id}`, { scroll: false })
            }}
            className={`min-h-11 shrink-0 touch-manipulation rounded-full px-3 py-2 text-xs transition-colors ${
              selected === t.id
                ? 'bg-surface-sunken text-violet-strong ring-1 ring-violet/40'
                : 'bg-line text-ink-muted'
            }`}
          >
            {en ? (t.en ?? t.zh) : t.zh}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-ink-muted" role="status">
        {selectedInventory === null ? inventoryStatus(en) : tr(`本課題即時題庫：${selectedInventory.total} 題（MC ${selectedInventory.mc} · 短答 ${selectedInventory.text} · 長題 ${selectedInventory.long}）· 補底 ${selectedInventory.easy} / 普通 ${selectedInventory.medium} / 拔尖 ${selectedInventory.hard}`, `Live topic bank: ${selectedInventory.total} questions (MC ${selectedInventory.mc} · short answer ${selectedInventory.text} · long ${selectedInventory.long}) · foundation ${selectedInventory.easy} / standard ${selectedInventory.medium} / stretch ${selectedInventory.hard}`)}
      </p>

      {(study || note) && (
        <article className="print-keep space-y-4" id="study-note-print-root">
          {/* 螢幕工具列 */}
          <div className="no-print flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg bg-accent-strong px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover"
            >
              <Printer size={15} aria-hidden="true" />
              {tr('列印／儲存 PDF', 'Print / Save PDF')}
            </button>
            {canPractice && <Link
              href={practicePath}
              className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:bg-line"
            >
              <Target size={15} aria-hidden="true" />
              {tr('即刻練呢個課題', 'Practise this topic')}
            </Link>}
            {canPractice && <Link
              href={`/paper-warrior?subject=${encodeURIComponent(subjectId)}&topic=${encodeURIComponent(selected)}`}
              className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink hover:bg-line"
            >
              <Download size={15} aria-hidden="true" />
              {tr('印紙筆卷', 'Print paper set')}
            </Link>}
          </div>

          {/* 自學筆記正文 */}
          {study && (
            <section className="rounded-2xl border border-line bg-surface-raised p-4 sm:p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                {tr('自學筆記', 'Self-study notes')}
              </p>
              <h2 className="mt-1 text-xl font-medium text-ink sm:text-2xl">
                {en ? study.titleEn : study.titleZh}
              </h2>

              {explainer ? (
                <div className="mt-4 flex justify-center overflow-hidden rounded-xl bg-surface-sunken p-3">
                  <Image
                    src={explainer}
                    alt={tr(`${study.titleZh}圖解`, `${study.titleEn} diagram`)}
                    width={640}
                    height={360}
                    className="h-auto max-h-64 w-full max-w-lg object-contain"
                    unoptimized
                  />
                </div>
              ) : null}

              <h3 className="mt-4 text-sm font-medium text-ink">{tr('核心概念', 'Core concept')}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                <MathText>{en ? study.conceptEn : study.conceptZh}</MathText>
              </p>

              <h3 className="mt-4 text-sm font-medium text-ink">{tr('必記要點', 'Must-know')}</h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink-soft">
                {(en ? study.mustKnowEn : study.mustKnowZh).map((line) => (
                  <li key={line}>
                    <MathText>{line}</MathText>
                  </li>
                ))}
              </ul>

              <h3 className="mt-4 text-sm font-medium text-ink">{tr('考試技巧', 'Exam tip')}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                <MathText>{en ? study.examTipEn : study.examTipZh}</MathText>
              </p>

              <h3 className="mt-4 text-sm font-medium text-ink">{tr('常見陷阱', 'Common trap')}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                <MathText>{en ? study.commonTrapEn : study.commonTrapZh}</MathText>
              </p>
            </section>
          )}

          {/* 個人化數字（有題庫數據時） */}
          {noteState === 'ready' && note && (
            <section className="rounded-2xl border border-line bg-surface-raised p-4">
              <h3 className="text-sm font-medium text-ink">
                {tr('題庫與你的進度', 'Bank & your progress')}
              </h3>
              <p className="mt-1.5 text-sm text-ink-muted">
                {selectedInventory === null ? inventoryStatus(en) : tr(`即時題庫：${selectedInventory.total} 題 · 補底 ${selectedInventory.easy} / 普通 ${selectedInventory.medium} / 拔尖 ${selectedInventory.hard}`, `Live bank: ${selectedInventory.total} questions · ${selectedInventory.easy} foundation / ${selectedInventory.medium} standard / ${selectedInventory.hard} stretch`)}
              </p>
              <p className="mt-1 text-sm">
                {acc !== null ? (
                  <span className="text-accent-strong">
                    {tr(
                      `你做過 ${note.attempted} 題，命中 ${acc}%`,
                      `You have done ${note.attempted} here — ${acc}% right`,
                    )}
                  </span>
                ) : (
                  <span className="text-ink-muted">
                    {tr('呢個課題你仲未做過。', 'Not practised yet.')}
                  </span>
                )}
              </p>
            </section>
          )}

          {noteState === 'ready' && note && note.yourMistakes.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface-raised p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <Lightbulb size={15} className="text-gold" aria-hidden="true" />
                {tr('你喺呢度跌過嘅位', 'Where you slipped here')}
              </h3>
              <ul className="mt-2.5 space-y-3">
                {note.yourMistakes.map((m) => (
                  <li key={m.questionId} className="border-l-2 border-gold/40 pl-3">
                    <p className="text-sm leading-relaxed text-ink-soft">
                      <MathText>{m.content}</MathText>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      <MathText>{m.explanation}</MathText>
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gold-strong">
                      <CauseMark cause={m.cause} size="sm" />
                      {tr(CAUSE_LABEL[m.cause].zh, CAUSE_LABEL[m.cause].en)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {noteState === 'ready' && note && note.traps.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface-raised p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <BookOpen size={15} className="text-violet" aria-hidden="true" />
                {tr('題庫標註陷阱', 'Bank-flagged pitfalls')}
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {note.traps.map((t) => (
                  <li key={t.questionId} className="border-l-2 border-violet/30 pl-3 text-sm leading-relaxed text-ink-soft">
                    <MathText>{t.text}</MathText>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 列印末頁：QR → 練習 */}
          {canPractice && <footer className="notes-qr-card print-keep print-qr-break mt-6 rounded-2xl border border-line bg-white p-5 text-black">
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              <QRCode value={practiceUrl} size={128} className="shrink-0" />
              <div className="text-center sm:text-left">
                <p className="text-base font-medium">
                  {tr('掃碼即開本課題練習', 'Scan to open this topic’s practice')}
                </p>
                <p className="mt-1 text-sm text-neutral-700">
                  {en ? study?.titleEn : study?.titleZh}
                  {' · '}
                  {en ? meta?.nameEn : meta?.name}
                </p>
                <p className="mt-2 break-all text-xs text-neutral-600">{practiceUrl}</p>
                {/* This print/QR card stays white in both themes; keep its ink dark too. */}
                <p className="mt-3 text-xs text-neutral-700">
                  {tr(
                    '用瀏覽器「列印」→「儲存為 PDF」即可下載。DSE Level Up 免費 · 非考評局。',
                    'Use the browser Print → Save as PDF to download. DSE Level Up is free · not HKEAA.',
                  )}
                </p>
              </div>
            </div>
          </footer>}
        </article>
      )}

      {!study && !note && (
        <p className="rounded-2xl border border-line bg-surface-raised p-8 text-center text-sm text-ink-muted">
          {noteState === 'loading' || studyState === 'loading'
            ? tr('載入筆記中…', 'Loading notes…')
            : noteState === 'error' || studyState === 'error'
              ? tr('暫時未能載入筆記。這不代表筆記或題庫沒有內容。', 'Notes could not be loaded. This does not mean notes or the bank are empty.')
              : tr('呢個課題暫未有可閱讀筆記。', 'No readable notes for this topic yet.')}
        </p>
      )}

      {/* 手機固定操作列 */}
      {selected && (study || note) ? (
        <div className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur supports-[padding:max(0px)]:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden">
          <div className="mx-auto flex max-w-4xl gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-raised text-sm font-medium text-ink"
            >
              <Printer size={15} aria-hidden="true" />
              {tr('列印', 'Print')}
            </button>
            {canPractice && <Link
              href={practicePath}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg bg-accent-strong text-sm font-medium text-on-accent"
            >
              <Target size={15} aria-hidden="true" />
              {tr('練習', 'Practise')}
            </Link>}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function NotesSubjectClient({
  subjectId,
  initialTopic,
}: {
  subjectId: string
  initialTopic?: string
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-8 text-sm text-ink-muted">…</div>}>
      <Inner subjectId={subjectId} initialTopic={initialTopic} />
    </Suspense>
  )
}
