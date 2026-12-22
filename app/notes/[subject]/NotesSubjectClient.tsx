'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Bookmark, Lightbulb, Target, BookOpen, Printer, Download, Check, Star, AlertTriangle } from 'lucide-react'
import SubjectMark from '@/components/marks/SubjectMark'
import { NotesArticleSkeleton } from '@/components/Skeleton'
import CauseMark from '@/components/marks/CauseMark'
import QRCode from '@/components/QRCode'
import { useLocale } from '@/lib/i18n'
import { toggleNoteBookmark } from '@/lib/noteBookmarks'
import { markSyncExtraChanged, CLOUD_EXTRA_EVENT } from '@/lib/syncMark'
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
  const [fontScale, setFontScale] = useState<0 | 1 | 2>(1)
  const [bookmarked, setBookmarked] = useState(false)
  const [readProgress, setReadProgress] = useState(0)
  const topics = useMemo(() => {
    const labels = TOPIC_LABELS[subjectId] ?? []
    const known = new Set(labels.map((t) => t.id))
    const noteLabels = Object.entries(studyByTopic).filter(([id]) => !known.has(id)).map(([id, note]) => ({ id, zh: note.titleZh, en: note.titleEn, framework: '' }))
    return liveTopicLabels([...labels, ...noteLabels], counts, subjectId)
  }, [subjectId, counts, studyByTopic])

  useEffect(() => {
    setLog(getReverseLog())
    setStats(getTopicStats())
    const savedScale = Number(localStorage.getItem('dse-notes-font-scale'))
    if (savedScale === 0 || savedScale === 1 || savedScale === 2) setFontScale(savedScale)
  }, [])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dse-bookmarked-notes') ?? '[]') as { subjectId: string; topicId: string }[]
      setBookmarked(saved.some((s) => s.subjectId === subjectId && s.topicId === selected))
    } catch { setBookmarked(false) }
    const onCloud = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('dse-bookmarked-notes') ?? '[]') as { subjectId: string; topicId: string }[]
        setBookmarked(saved.some((x) => x.subjectId === subjectId && x.topicId === selected))
        const sc = Number(localStorage.getItem('dse-notes-font-scale'))
        if (sc === 0 || sc === 1 || sc === 2) setFontScale(sc)
      } catch { /* ignore */ }
    }
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [subjectId, selected])

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setReadProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [selected])

  const toggleBookmark = () => {
    try {
      setBookmarked(toggleNoteBookmark({ subjectId, topicId: selected, title: study?.titleZh ?? selected }))
    } catch { /* 本機儲存唔可用時唔扮收藏成功 */ }
  }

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
  const bodyText = ['text-sm leading-7', 'text-base leading-8', 'text-lg leading-9'][fontScale]
  const topicIndex = topics.findIndex((x) => x.id === selected)
  const prevTopic = topicIndex > 0 ? topics[topicIndex - 1] : null
  const nextTopic = topicIndex >= 0 && topicIndex < topics.length - 1 ? topics[topicIndex + 1] : null
  const goTopic = (id: string) => { setSelected(id); router.replace(`/notes/${subjectId}/${id}`, { scroll: true }) }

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
    <div className="mx-auto max-w-4xl px-4 py-8 pb-44 md:pb-8">
      <div className="no-print fixed inset-x-0 top-0 z-50 h-1 bg-transparent" aria-hidden="true">
        <div className="h-full bg-brand transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${Math.round(readProgress * 100)}%` }} />
      </div>
      <Link
        href="/notes"
        className="no-print mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm text-accent-strong hover:underline"
      >
        <ArrowLeft size={15} aria-hidden="true" /> {tr('所有科目', 'All subjects')}
      </Link>

      <header className="no-print mb-5">
        <h2 className="flex items-center gap-2 text-2xl font-medium text-ink">
          {meta ? <SubjectMark subject={meta} size="md" /> : null}
          {en ? meta?.nameEn : meta?.name}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {inventory === null ? inventoryStatus(en) : tr(`即時題庫：${inventory.total} 題（即時批改 ${inventory.mc} · 自評書寫 ${inventory.written}）· ${Object.values(inventory.topics).filter((t) => t.total > 0).length} 個有題課題`, `Live bank: ${inventory.total} questions (${inventory.mc} marked instantly · ${inventory.written} written self-assessed) · ${Object.values(inventory.topics).filter((t) => t.total > 0).length} topics with questions`)}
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
            className={`min-h-11 shrink-0 touch-manipulation rounded-lg px-3 py-2 text-sm transition-colors ${
              selected === t.id
                ? 'bg-brand-soft font-medium text-brand ring-1 ring-brand/40'
                : 'bg-line text-ink-muted'
            }`}
          >
            {en ? (t.en ?? t.zh) : t.zh}
          </button>
        ))}
      </div>

      <p className="no-print mb-4 text-sm text-ink-muted" role="status">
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
            <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label={tr('字體大小', 'Text size')}>
              {([0, 1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={fontScale === s}
                  onClick={() => { setFontScale(s); try { localStorage.setItem('dse-notes-font-scale', String(s)); markSyncExtraChanged('dse-notes-font-scale') } catch { /* ignore */ } }}
                  className={`min-h-11 px-3 ${['text-xs', 'text-sm', 'text-base'][s]} ${fontScale === s ? 'bg-brand-soft font-semibold text-brand' : 'bg-surface-raised text-ink-muted'}`}
                >
                  {tr('字', 'A')}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleBookmark}
              aria-pressed={bookmarked}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium ${bookmarked ? 'border-brand/50 bg-brand-soft text-brand' : 'border-line bg-surface-raised text-ink'}`}
            >
              <Bookmark size={15} aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? tr('已收藏', 'Bookmarked') : tr('收藏筆記', 'Bookmark note')}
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

          {/* 自學筆記正文 —— 知識凝結模板 v2（補習社筆記版式慣例，內容原創） */}
          {study && (
            <section className="notes-sheet rounded-2xl border border-line bg-surface-raised p-5 sm:p-8">
              {/* 列印頁眉（螢幕唔顯示） */}
              <div className="notes-print-header" aria-hidden="true">
                <span>DSE Level Up · {tr('自學筆記', 'Self-study notes')}</span>
                <span>{en ? meta?.nameEn : meta?.name} · {en ? study.titleEn : study.titleZh}</span>
              </div>

              {/* 封面式標題區 */}
              <div className="border-b-2 border-brand pb-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-brand">
                  {en ? meta?.nameEn : meta?.name}
                  {(en ? study.levelEn : study.levelZh) ? ` · ${en ? study.levelEn : study.levelZh}` : ''}
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
                  {en ? study.titleEn : study.titleZh}
                </h2>
                <p className="mt-1 text-sm text-ink-muted" lang={en ? 'zh-Hant' : 'en'}>
                  {en ? study.titleZh : study.titleEn}
                </p>
              </div>

              <nav className="no-print mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={tr('本頁目錄', 'On this page')}>
                {[
                  ['note-objectives', tr('學習目標', 'Objectives')],
                  ['note-concept', tr('核心概念', 'Core concept')],
                  ['note-must-know', tr('必記要點', 'Must-know')],
                  ['note-example', tr('例題示範', 'Worked example')],
                  ['note-trap', tr('常見陷阱', 'Common trap')],
                  ['note-checklist', tr('課題小結', 'Checklist')],
                ].map(([id, label]) => (
                  <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center text-brand hover:underline">{label}</a>
                ))}
              </nav>

              {/* 學習目標 */}
              {(en ? study.objectivesEn : study.objectivesZh)?.length ? (
                <div className="notes-keep mt-6 rounded-xl bg-brand-soft/60 p-4">
                  <h3 id="note-objectives" className="scroll-mt-20 font-serif text-lg font-semibold text-ink">
                    {tr('學習目標', 'Learning objectives')}
                  </h3>
                  <ul className={`mt-2 space-y-1.5 text-ink-soft ${bodyText}`}>
                    {(en ? study.objectivesEn! : study.objectivesZh!).map((line) => (
                      <li key={line} className="flex gap-2">
                        <Check aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-brand" />
                        <span><MathText>{line}</MathText></span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {explainer ? (
                <div className="mt-5 flex justify-center overflow-hidden rounded-xl bg-surface-sunken p-3">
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

              {/* 核心概念：有分節用編號分節，冇就用概念段 */}
              <h3 id="note-concept" className="mt-7 scroll-mt-20 font-serif text-xl font-semibold text-ink">
                <span className="mr-2 text-brand">1</span>{tr('核心概念', 'Core concept')}
              </h3>
              <p className={`mt-2 text-ink-soft ${bodyText}`}>
                <MathText>{en ? study.conceptEn : study.conceptZh}</MathText>
              </p>
              {(en ? study.sectionsEn : study.sectionsZh)?.map((sec, i) => (
                <div key={sec.heading} className="mt-4">
                  <h4 className="font-serif text-base font-semibold text-ink">
                    <span className="mr-2 text-brand">1.{i + 1}</span>
                    <MathText>{sec.heading}</MathText>
                  </h4>
                  <p className={`mt-1.5 text-ink-soft ${bodyText}`}>
                    <MathText>{sec.body}</MathText>
                  </p>
                </div>
              ))}

              {/* 必記要點重點框 */}
              <div className="notes-keep mt-7 rounded-xl border-2 border-brand/50 p-4">
                <h3 id="note-must-know" className="scroll-mt-20 font-serif text-xl font-semibold text-ink">
                  <span className="mr-2 text-brand">2</span>{tr('必記要點', 'Must-know')}
                </h3>
                <ul className={`mt-2 space-y-2 text-ink-soft ${bodyText}`}>
                  {(en ? study.mustKnowEn : study.mustKnowZh).map((line) => (
                    <li key={line} className="flex gap-2">
                      <Star aria-hidden="true" size={15} className="mt-0.5 shrink-0 text-brand" fill="currentColor" />
                      <span><MathText>{line}</MathText></span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 公式／定義速記表 */}
              {(en ? study.quickRefEn : study.quickRefZh)?.length ? (
                <div className="notes-keep mt-7">
                  <h3 className="font-serif text-xl font-semibold text-ink">
                    <span className="mr-2 text-brand">3</span>{tr('速記表', 'Quick reference')}
                  </h3>
                  <table className="mt-3 w-full border-collapse text-left">
                    <tbody>
                      {(en ? study.quickRefEn! : study.quickRefZh!).map((row) => (
                        <tr key={row.term} className="border-b border-line align-top">
                          <th scope="row" className={`w-2/5 py-2 pr-3 font-semibold text-ink ${bodyText}`}>
                            <MathText>{row.term}</MathText>
                          </th>
                          <td className={`py-2 text-ink-soft ${bodyText}`}>
                            <MathText>{row.detail}</MathText>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}

              {/* 例題示範（原創，唔係題庫題目） */}
              {(en ? study.workedExampleEn : study.workedExampleZh) ? (
                <div className="notes-keep mt-7 rounded-xl bg-surface-sunken p-4">
                  <h3 id="note-example" className="scroll-mt-20 font-serif text-xl font-semibold text-ink">
                    <span className="mr-2 text-brand">4</span>{tr('例題示範', 'Worked example')}
                  </h3>
                  <p className={`mt-2 font-medium text-ink ${bodyText}`}>
                    <MathText>{(en ? study.workedExampleEn! : study.workedExampleZh!).question}</MathText>
                  </p>
                  <ol className={`mt-3 space-y-2 text-ink-soft ${bodyText}`}>
                    {(en ? study.workedExampleEn! : study.workedExampleZh!).steps.map((step, i) => (
                      <li key={step} className="flex gap-2">
                        <span aria-hidden="true" className="shrink-0 font-semibold text-brand">{i + 1}.</span>
                        <span><MathText>{step}</MathText></span>
                      </li>
                    ))}
                  </ol>
                  <p className={`mt-3 border-t border-line pt-3 font-semibold text-ink ${bodyText}`}>
                    {tr('答案：', 'Answer: ')}
                    <MathText>{(en ? study.workedExampleEn! : study.workedExampleZh!).answer}</MathText>
                  </p>
                </div>
              ) : null}

              {/* 考試技巧 */}
              <h3 id="note-exam-tip" className="mt-7 scroll-mt-20 font-serif text-xl font-semibold text-ink">
                <span className="mr-2 text-brand">5</span>{tr('考試技巧', 'Exam technique')}
              </h3>
              <p className={`mt-2 text-ink-soft ${bodyText}`}>
                <MathText>{en ? study.examTipEn : study.examTipZh}</MathText>
              </p>

              {/* 常見陷阱警告框 */}
              <div className="notes-keep mt-7 rounded-xl border-l-4 border-gold bg-gold/10 p-4">
                <h3 id="note-trap" className="scroll-mt-20 font-serif text-xl font-semibold text-ink">
                  <AlertTriangle aria-hidden="true" size={18} className="mr-2 inline-block align-[-3px] text-gold-strong" />{tr('常見陷阱', 'Common trap')}
                </h3>
                <p className={`mt-2 text-ink-soft ${bodyText}`}>
                  <MathText>{en ? study.commonTrapEn : study.commonTrapZh}</MathText>
                </p>
              </div>

              {/* 課題小結 checklist */}
              {(en ? study.checklistEn : study.checklistZh)?.length ? (
                <div className="notes-keep mt-7">
                  <h3 id="note-checklist" className="scroll-mt-20 font-serif text-xl font-semibold text-ink">
                    <span className="mr-2 text-brand">6</span>{tr('課題小結 — 自己剔', 'Topic checklist — tick yourself')}
                  </h3>
                  <ul className={`mt-3 space-y-2.5 text-ink-soft ${bodyText}`}>
                    {(en ? study.checklistEn! : study.checklistZh!).map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <span aria-hidden="true" className="mt-1 inline-block h-4 w-4 shrink-0 rounded-[4px] border-2 border-brand/60" />
                        <span><MathText>{line}</MathText></span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* 列印頁腳聲明 */}
              <p className="notes-print-footer">
                {tr(
                  'DSE Level Up 自學筆記 · 基本功能免費，冇廣告 · 並非香港考試及評核局刊物，內容只供溫習參考。',
                  'DSE Level Up self-study notes · Core features free, no ads · Not an HKEAA publication; for revision reference only.',
                )}
              </p>
            </section>
          )}

          {/* 個人化數字（有題庫數據時） */}
          {noteState === 'ready' && note && (
            <section className="no-print rounded-2xl border border-line bg-surface-raised p-4">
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
            <section className="no-print rounded-2xl border border-line bg-surface-raised p-4">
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
            <section className="no-print rounded-2xl border border-line bg-surface-raised p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <BookOpen size={15} className="text-brand" aria-hidden="true" />
                {tr('題庫標註陷阱', 'Bank-flagged pitfalls')}
              </h3>
              <ul className="mt-2.5 space-y-1.5">
                {note.traps.map((t) => (
                  <li key={t.questionId} className="border-l-2 border-brand/40 pl-3 text-sm leading-relaxed text-ink-soft">
                    <MathText>{t.text}</MathText>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <nav className="no-print flex items-stretch justify-between gap-3" aria-label={tr('上下課題', 'Previous and next topic')}>
            {prevTopic ? (
              <button type="button" onClick={() => goTopic(prevTopic.id)} className="inline-flex min-h-11 flex-1 items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-3 py-2 text-left text-sm text-ink hover:border-brand/50">
                <ArrowLeft size={15} className="shrink-0" aria-hidden="true" />
                <span>{tr('上一課題', 'Previous')}<span className="block font-medium">{en ? (prevTopic.en ?? prevTopic.zh) : prevTopic.zh}</span></span>
              </button>
            ) : <span className="flex-1" />}
            {nextTopic ? (
              <button type="button" onClick={() => goTopic(nextTopic.id)} className="inline-flex min-h-11 flex-1 items-center justify-end gap-1.5 rounded-lg border border-line bg-surface-raised px-3 py-2 text-right text-sm text-ink hover:border-brand/50">
                <span>{tr('下一課題', 'Next')}<span className="block font-medium">{en ? (nextTopic.en ?? nextTopic.zh) : nextTopic.zh}</span></span>
                <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
              </button>
            ) : <span className="flex-1" />}
          </nav>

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
                    '用瀏覽器「列印」→「儲存為 PDF」即可下載。基本功能免費，冇廣告 · 非考評局試卷。',
                    'Use the browser Print → Save as PDF to download. Core features free, no ads · not an HKEAA paper.',
                  )}
                </p>
              </div>
            </div>
          </footer>}
        </article>
      )}

      {!study && !note && (noteState === 'loading' || studyState === 'loading') && (
        <div aria-busy="true">
          <p role="status" className="sr-only">{tr('載入筆記中…', 'Loading notes…')}</p>
          <NotesArticleSkeleton />
        </div>
      )}

      {!study && !note && noteState !== 'loading' && studyState !== 'loading' && (
        <div className="rounded-2xl border border-line bg-surface-raised p-8 text-center text-sm text-ink-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/mascot-waiting.svg" alt="" aria-hidden="true" width={640} height={533} className="mascot mx-auto mb-4 w-32" />
          <p>
          {noteState === 'error' || studyState === 'error'
              ? tr('暫時未能載入筆記。這不代表筆記或題庫沒有內容。', 'Notes could not be loaded. This does not mean notes or the bank are empty.')
              : tr('呢個課題暫未有可閱讀筆記。', 'No readable notes for this topic yet.')}
          </p>
        </div>
      )}

      {/* 手機固定操作列 */}
      {selected && (study || note) ? (
        <div className="no-print fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom,0px))] z-40 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur md:hidden">
          <div className="mx-auto flex max-w-4xl gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-center gap-1.5 rounded-lg border border-line bg-surface-raised text-sm font-medium text-ink"
            >
              <Printer size={15} aria-hidden="true" />
              {tr('列印', 'Print')}
            </button>
            <div className="inline-flex overflow-hidden rounded-lg border border-line" role="group" aria-label={tr('字體大小', 'Text size')}>
              {([0, 1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={fontScale === s}
                  onClick={() => { setFontScale(s); try { localStorage.setItem('dse-notes-font-scale', String(s)); markSyncExtraChanged('dse-notes-font-scale') } catch { /* ignore */ } }}
                  className={`min-h-11 px-3 ${['text-xs', 'text-sm', 'text-base'][s]} ${fontScale === s ? 'bg-brand-soft font-semibold text-brand' : 'bg-surface-raised text-ink-muted'}`}
                >
                  {tr('字', 'A')}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleBookmark}
              aria-pressed={bookmarked}
              className={`inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium ${bookmarked ? 'border-brand/50 bg-brand-soft text-brand' : 'border-line bg-surface-raised text-ink'}`}
            >
              <Bookmark size={15} aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? tr('已收藏', 'Bookmarked') : tr('收藏筆記', 'Bookmark note')}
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
