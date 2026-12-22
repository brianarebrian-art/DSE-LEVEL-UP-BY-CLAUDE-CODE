'use client'

// 學科筆記詳情頁（2026-12-14 現代閱讀風大改，模板套全部課題筆記）。
// 同科目頁分開：科目頁繼續用 NotesSubjectClient，呢度只做單一課題閱讀。
// 入頁即見標題同正文；課題導航收埋抽屜；工具列只留一處；
// 手機底部唔加常駐欄（全站 BottomNav 已佔位）；列印只印正文。

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  List,
  Printer,
  Star,
  Target,
} from 'lucide-react'
import QRCode from '@/components/QRCode'
import MathText from '@/components/MathText'
import { useLocale } from '@/lib/i18n'
import { toggleNoteBookmark } from '@/lib/noteBookmarks'
import { markSyncExtraChanged, CLOUD_EXTRA_EVENT } from '@/lib/syncMark'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { topicInventory, livePracticePath, inventoryStatus } from '@/app/subjects/liveInventory'
import { SITE_ORIGIN } from '@/lib/site'
import { getReverseLog } from '@/lib/reverseLog'
import { getTopicStats } from '@/lib/topicStats'
import { accuracy, type TopicNote } from '@/lib/notes/notes'
import type { StudyNote } from '@/lib/notes/studyNotes'
import type { NoteTopicNav } from '@/lib/notes/topicOrder'
import { topicExplainerSrc } from '@/data/notes/explainers'
import { NotesTopicDrawer, NotesToc, type NoteSectionLink } from './NotesTopicChrome'
import { dedupeLines, normalizeMath, splitLongText, stripNumbering } from './noteText'

/** 單一語言科目：內容唔翻譯，介面照跟 locale 並講明。 */
const SINGLE_LANGUAGE: Record<string, 'zh' | 'en'> = {
  chinese: 'zh',
  english: 'en',
  'chinese-history': 'zh',
  'chinese-literature': 'zh',
  'english-literature': 'en',
}

const SECTION_IDS = [
  'note-objectives',
  'note-concept',
  'note-must-know',
  'note-quick-ref',
  'note-example',
  'note-exam-tip',
  'note-trap',
  'note-checklist',
] as const

function RichText({ text, className }: { text: string; className: string }) {
  const blocks = splitLongText(text)
  return (
    <>
      {blocks.map((block, i) =>
        block.kind === 'list' ? (
          <ul key={i} className={`mt-2 list-disc space-y-1.5 pl-5 text-ink-soft ${className}`}>
            {block.items.map((item) => (
              <li key={item}>
                <MathText>{item}</MathText>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className={`mt-2 text-ink-soft ${className}`}>
            <MathText>{block.text}</MathText>
          </p>
        ),
      )}
    </>
  )
}

function SectionHeading({
  id,
  index,
  label,
  chip,
}: {
  id: string
  index: number
  label: string
  chip?: ReactNode
}) {
  return (
    <h2 id={id} className="flex scroll-mt-24 items-center gap-2.5 font-serif text-xl font-bold text-ink sm:text-2xl lg:scroll-mt-8">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-on-accent print:border print:border-black print:bg-white print:text-black">
        {index}
      </span>
      {label}
      {chip}
    </h2>
  )
}

export default function NotesTopicDetailClient({
  subjectId,
  subjectNameZh,
  subjectNameEn,
  note,
  topics,
}: {
  subjectId: string
  subjectNameZh: string
  subjectNameEn: string
  note: StudyNote
  topics: NoteTopicNav[]
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = useCallback((zh: string, e: string) => (en ? e : zh), [en])

  // 內容語言：單一語言科目跟內容，其餘跟介面；欄位缺失時退返另一語言。
  const contentLang = SINGLE_LANGUAGE[subjectId] ?? (en ? 'en' : 'zh')
  const cEn = contentLang === 'en'
  const pick = useCallback(
    (zh: string, e: string) => (cEn ? e || zh : zh || e),
    [cEn],
  )
  const pickList = useCallback(
    (zh?: string[], e?: string[]) => {
      const primary = cEn ? e : zh
      const fallback = cEn ? zh : e
      return dedupeLines(primary?.length ? primary : (fallback ?? []))
    },
    [cEn],
  )

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [fontScale, setFontScale] = useState<0 | 1 | 2>(1)
  const [bookmarked, setBookmarked] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showBackTop, setShowBackTop] = useState(false)
  const [activeSection, setActiveSection] = useState<string>(SECTION_IDS[0])
  const [personal, setPersonal] = useState<TopicNote | null>(null)
  const articleRef = useRef<HTMLElement>(null)

  const counts = useLiveBankCounts()
  const inventory = topicInventory(counts, subjectId, note.topicId)
  const canPractice = inventory !== null && inventory.total > 0
  const practicePath = livePracticePath(subjectId, note.topicId, counts)
  const practiceUrl = `${SITE_ORIGIN}${practicePath}`
  const explainer = topicExplainerSrc(subjectId, note.topicId, note.explainerSrc)

  const topicIndex = topics.findIndex((t) => t.id === note.topicId)
  const prevTopic = topicIndex > 0 ? topics[topicIndex - 1] : null
  const nextTopic = topicIndex >= 0 && topicIndex < topics.length - 1 ? topics[topicIndex + 1] : null

  const title = pick(note.titleZh, note.titleEn)
  const subjectName = en ? subjectNameEn : subjectNameZh
  const bodyText = ['text-[15px] leading-7', 'text-base leading-8', 'text-lg leading-9'][fontScale]

  const mustKnow = pickList(note.mustKnowZh, note.mustKnowEn)
  const objectivesRaw = pickList(note.objectivesZh, note.objectivesEn)
  const checklistRaw = pickList(note.checklistZh, note.checklistEn)
  // 八節齊全：缺欄位時用現有內容補位，唔造新內容。
  const objectives = objectivesRaw.length ? objectivesRaw : checklistRaw.length ? checklistRaw : mustKnow
  const checklist = checklistRaw.length ? checklistRaw : objectivesRaw.length ? objectivesRaw : mustKnow
  const sections = useMemo(
    () => (cEn ? note.sectionsEn : note.sectionsZh) ?? note.sectionsZh ?? note.sectionsEn ?? [],
    [cEn, note],
  )
  const quickRefRaw = (cEn ? note.quickRefEn : note.quickRefZh) ?? note.quickRefZh ?? note.quickRefEn ?? []
  const quickRef = quickRefRaw.length
    ? quickRefRaw
    : mustKnow.map((line, i) => {
        const at = line.search(/[：:]/)
        return at > 0 && at < 40
          ? { term: line.slice(0, at), detail: line.slice(at + 1).trim() }
          : { term: tr(`要點 ${i + 1}`, `Point ${i + 1}`), detail: line }
      })
  const example = (cEn ? note.workedExampleEn : note.workedExampleZh) ?? note.workedExampleZh ?? note.workedExampleEn

  const sectionLinks: NoteSectionLink[] = useMemo(
    () => [
      { id: 'note-objectives', label: tr('學習目標', 'Objectives') },
      { id: 'note-concept', label: tr('核心概念', 'Core concept') },
      { id: 'note-must-know', label: tr('必記要點', 'Must-know') },
      { id: 'note-quick-ref', label: tr('速記表', 'Quick reference') },
      { id: 'note-example', label: tr('例題', 'Worked example') },
      { id: 'note-exam-tip', label: tr('考試技巧', 'Exam technique') },
      { id: 'note-trap', label: tr('常見陷阱', 'Common trap') },
      { id: 'note-checklist', label: tr('小結', 'Checklist') },
    ],
    [tr],
  )

  const readingMinutes = useMemo(() => {
    const chars = [
      pick(note.conceptZh, note.conceptEn),
      ...mustKnow,
      pick(note.examTipZh, note.examTipEn),
      pick(note.commonTrapZh, note.commonTrapEn),
      ...sections.map((s) => s.body),
    ].join('').length
    return Math.max(1, Math.round(chars / (cEn ? 900 : 400)))
  }, [note, mustKnow, sections, pick, cEn])

  useEffect(() => {
    const savedScale = Number(localStorage.getItem('dse-notes-font-scale'))
    if (savedScale === 0 || savedScale === 1 || savedScale === 2) setFontScale(savedScale)
    try {
      const saved = JSON.parse(localStorage.getItem('dse-bookmarked-notes') ?? '[]') as {
        subjectId: string
        topicId: string
      }[]
      setBookmarked(saved.some((s) => s.subjectId === subjectId && s.topicId === note.topicId))
    } catch {
      setBookmarked(false)
    }
    const onCloud = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('dse-bookmarked-notes') ?? '[]') as { subjectId: string; topicId: string }[]
        setBookmarked(saved.some((x) => x.subjectId === subjectId && x.topicId === note.topicId))
        const sc = Number(localStorage.getItem('dse-notes-font-scale'))
        if (sc === 0 || sc === 1 || sc === 2) setFontScale(sc)
      } catch { /* ignore */ }
    }
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [subjectId, note.topicId])

  // 閱讀進度：以正文範圍計，唔係成頁（頁尾唔拉低進度）。
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = articleRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const total = rect.height - window.innerHeight
        const done = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1
        setProgress(done)
        // 捲過一屏先出返頂掣，唔喺開頭阻住閱讀。
        setShowBackTop(window.scrollY > window.innerHeight)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        }
      },
      { rootMargin: '-20% 0px -70% 0px' },
    )
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  // 個人錯題（本機記錄）：正文之後先載入，唔阻閱讀。
  useEffect(() => {
    let alive = true
    const log = getReverseLog()
    const stat = getTopicStats().find((s) => s.subjectId === subjectId && s.topic === note.topicId)
    const mistakes = log
      .filter((e) => e.topicId === note.topicId)
      .slice(0, 40)
      .map((e) => ({ questionId: e.questionId, topic: e.topic, topicId: e.topicId, cause: e.cause, ts: e.ts }))
    fetch('/api/notes/topic', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ subjectId, topicId: note.topicId, mistakes, attempted: stat?.total, wrong: stat?.wrong }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('notes')
        const body = (await res.json()) as { note?: TopicNote }
        if (alive) setPersonal(body.note ?? null)
      })
      .catch(() => {
        if (alive) setPersonal(null)
      })
    return () => {
      alive = false
    }
  }, [subjectId, note.topicId])

  const toggleBookmark = () => {
    try {
      setBookmarked(toggleNoteBookmark({ subjectId, topicId: note.topicId, title: note.titleZh }))
    } catch {
      /* 本機儲存唔可用時唔扮收藏成功 */
    }
  }

  const acc = personal ? accuracy(personal) : null
  const toolBtn =
    'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-3.5 py-2 text-sm font-medium text-ink transition-transform duration-150 hover:border-brand/50 active:scale-[0.97] motion-reduce:transition-none'

  return (
    <div className="mx-auto max-w-6xl px-4 pb-[calc(88px+env(safe-area-inset-bottom,0px))] pt-4 sm:pt-6 md:pb-12">
      {/* 麵包屑＋課題抽屜入口：一行搞掂，唔推正文落去 */}
      <div className="no-print flex items-center justify-between gap-3">
        <nav aria-label={tr('麵包屑', 'Breadcrumb')} className="flex min-w-0 flex-wrap items-center gap-1 text-sm text-ink-muted">
          <Link href="/notes" className="inline-flex min-h-11 shrink-0 items-center hover:text-brand hover:underline">
            {tr('學科筆記', 'Notes')}
          </Link>
          <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
          <Link href={`/notes/${subjectId}`} className="inline-flex min-h-11 min-w-0 items-center break-words hover:text-brand hover:underline">
            {subjectName}
          </Link>
          <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
          <span aria-current="page" className="line-clamp-2 break-words font-medium text-ink">
            {title}
          </span>
        </nav>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-haspopup="dialog"
          className="inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-3.5 py-2 text-sm font-medium text-ink transition-transform duration-150 hover:border-brand/50 active:scale-[0.97] motion-reduce:transition-none"
        >
          <List size={16} aria-hidden="true" />
          {tr('課題', 'Topics')}
          {topicIndex >= 0 ? (
            <span className="tabular-nums text-ink-muted">
              {topicIndex + 1}/{topics.length}
            </span>
          ) : null}
        </button>
      </div>

      <NotesTopicDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        subjectId={subjectId}
        subjectName={subjectName}
        topics={topics}
        currentId={note.topicId}
        en={en}
      />

      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
        <aside className="lg:sticky lg:top-6 lg:self-start lg:pt-6">
          <NotesToc sections={sectionLinks} activeId={activeSection} progress={progress} en={en} />
        </aside>

        <div className="min-w-0">
          {/* 標題區：唔再重複核心概念摘要，正文即刻開始 */}
          <header className="pt-3 lg:pt-6">
            <p className="no-print text-sm font-medium text-brand">
              {subjectName}
              {pick(note.levelZh ?? '', note.levelEn ?? '') ? ` · ${pick(note.levelZh ?? '', note.levelEn ?? '')}` : ''}
              {` · ${tr(`約 ${readingMinutes} 分鐘`, `${readingMinutes} min read`)}`}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-black leading-tight text-ink sm:text-4xl" lang={cEn ? 'en' : 'zh-Hant'}>
              {title}
              <span className="sr-only">{tr('自學筆記', ' revision notes')}</span>
            </h1>
            {SINGLE_LANGUAGE[subjectId] && contentLang !== (en ? 'en' : 'zh') ? (
              <p className="no-print mt-2 text-sm text-ink-muted">
                {tr(
                  '呢科只用英文作答，筆記內容以英文顯示；介面照跟你揀嘅語言。',
                  'This subject is answered in Chinese only, so the note content stays in Chinese. The interface follows your language.',
                )}
              </p>
            ) : null}
          </header>

          {/* 工具列只留一處 */}
          <div className="no-print mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg border border-brand bg-brand px-3.5 py-2 text-sm font-semibold text-on-accent transition-transform duration-150 hover:border-brand active:scale-[0.97] motion-reduce:transition-none">
              <Printer size={15} aria-hidden="true" />
              {tr('列印／儲存 PDF', 'Print / Save PDF')}
            </button>
            <div className="inline-flex shrink-0 overflow-hidden rounded-lg border border-line" role="group" aria-label={tr('字體大小', 'Text size')}>
              {([0, 1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={fontScale === s}
                  aria-label={tr(['細字', '標準字', '大字'][s], ['Small text', 'Standard text', 'Large text'][s])}
                  onClick={() => {
                    setFontScale(s)
                    try {
                      localStorage.setItem('dse-notes-font-scale', String(s)); markSyncExtraChanged('dse-notes-font-scale')
                    } catch {
                      /* ignore */
                    }
                  }}
                  className={`min-h-11 px-3 transition-colors duration-150 motion-reduce:transition-none ${['text-xs', 'text-sm', 'text-base'][s]} ${
                    fontScale === s ? 'bg-brand-soft font-semibold text-brand' : 'bg-surface-raised text-ink-muted'
                  }`}
                >
                  {tr('字', 'A')}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleBookmark}
              aria-pressed={bookmarked}
              className={
                bookmarked
                  ? 'inline-flex min-h-11 shrink-0 touch-manipulation items-center gap-1.5 rounded-lg border border-brand/50 bg-brand-soft px-3.5 py-2 text-sm font-medium text-brand transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none'
                  : toolBtn
              }
            >
              <Bookmark size={15} aria-hidden="true" fill={bookmarked ? 'currentColor' : 'none'} />
              {bookmarked ? tr('已收藏', 'Bookmarked') : tr('收藏', 'Bookmark')}
            </button>
            {canPractice ? (
              <Link href={practicePath} className={toolBtn}>
                <Target size={15} aria-hidden="true" />
                {tr('練呢個課題', 'Practise this topic')}
              </Link>
            ) : null}
            <span className="shrink-0 text-xs text-ink-muted">{tr('列印只印正文', 'Print includes the note only')}</span>
          </div>

          {/* 正文：列印範圍 */}
          <article ref={articleRef} id="study-note-print-root" className="notes-sheet mt-2 max-w-[72ch]" lang={cEn ? 'en' : 'zh-Hant'}>
            <div className="notes-print-header" aria-hidden="true">
              <span>DSE Level Up · {tr('自學筆記', 'Self-study notes')}</span>
              <span>
                {subjectName} · {title}
              </span>
            </div>
            <p className="hidden font-serif text-2xl font-bold text-black print:block">{title}</p>

            {/* 1 學習目標 */}
            <section className="mt-6">
              <SectionHeading id="note-objectives" index={1} label={tr('學習目標', 'Learning objectives')} />
              <ul className={`mt-3 space-y-2 text-ink-soft ${bodyText}`}>
                {objectives.map((line) => (
                  <li key={line} className="flex gap-2.5">
                    <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-brand" />
                    <span>
                      <MathText>{normalizeMath(line)}</MathText>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 2 核心概念 */}
            <section className="mt-10">
              <SectionHeading id="note-concept" index={2} label={tr('核心概念', 'Core concept')} />
              <RichText text={pick(note.conceptZh, note.conceptEn)} className={bodyText} />
              {explainer ? (
                <div className="mt-4 flex justify-center rounded-xl bg-surface-sunken p-3 print:border print:border-line print:bg-white">
                  <Image
                    src={explainer}
                    alt={en ? `${title} diagram` : `${title}圖解`}
                    width={640}
                    height={360}
                    className="h-auto max-h-64 w-full max-w-lg object-contain"
                    unoptimized
                  />
                </div>
              ) : null}
              {sections.map((sec, i) => (
                <div key={`${sec.heading}-${i}`} className="mt-6">
                  <h3 className="font-serif text-lg font-bold text-ink">
                    <span className="mr-2 tabular-nums text-brand">2.{i + 1}</span>
                    <MathText>{normalizeMath(stripNumbering(sec.heading))}</MathText>
                  </h3>
                  <RichText text={sec.body} className={bodyText} />
                </div>
              ))}
            </section>

            {/* 3 必記要點：深綠框 */}
            <section className="notes-keep mt-10 rounded-xl border-2 border-brand/60 bg-brand-soft/50 p-4 sm:p-5 print:bg-white">
              <SectionHeading
                id="note-must-know"
                index={3}
                label={tr('必記要點', 'Must-know')}
                chip={<Star size={18} aria-hidden="true" className="text-brand" fill="currentColor" />}
              />
              <ol className={`mt-3 space-y-2.5 text-ink-soft ${bodyText}`}>
                {mustKnow.map((line, i) => (
                  <li key={line} className="flex gap-2.5">
                    <span aria-hidden="true" className="shrink-0 font-bold tabular-nums text-brand">
                      {i + 1}.
                    </span>
                    <span>
                      <MathText>{normalizeMath(line)}</MathText>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {/* 4 速記表：手機直排，唔逼窄欄 */}
            <section className="mt-10">
              <SectionHeading id="note-quick-ref" index={4} label={tr('速記表', 'Quick reference')} />
              <dl className="mt-3 divide-y divide-line border-y border-line">
                {quickRef.map((row, i) => (
                  <div key={`${row.term}-${i}`} className="grid gap-0.5 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
                    <dt className={`font-semibold text-ink ${bodyText}`}>
                      <MathText>{normalizeMath(stripNumbering(row.term))}</MathText>
                    </dt>
                    <dd className={`text-ink-soft ${bodyText}`}>
                      <MathText>{normalizeMath(row.detail)}</MathText>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* 5 例題：沉底色框，同必記／陷阱分開 */}
            <section className="notes-keep mt-10 rounded-xl border border-line-strong bg-surface-sunken p-4 sm:p-5 print:bg-white">
              <SectionHeading
                id="note-example"
                index={5}
                label={tr('例題示範', 'Worked example')}
                chip={
                  <span className="rounded-full border border-line-strong px-2 py-0.5 text-xs font-medium text-ink-muted">
                    {tr('原創例題，唔係題庫題', 'Original example, not a bank question')}
                  </span>
                }
              />
              {example ? (
                <>
                  <div className={`mt-3 font-medium text-ink ${bodyText}`}>
                    <RichText text={example.question} className={bodyText} />
                  </div>
                  <ol className={`mt-3 space-y-2.5 text-ink-soft ${bodyText}`}>
                    {example.steps.map((step, i) => (
                      <li key={`${step}-${i}`} className="flex gap-2.5">
                        <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-raised text-xs font-bold tabular-nums text-ink print:bg-white">
                          {i + 1}
                        </span>
                        <span>
                          <MathText>{normalizeMath(stripNumbering(step))}</MathText>
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p className={`mt-4 border-t border-line pt-3 font-semibold text-ink ${bodyText}`}>
                    {tr('答案：', 'Answer: ')}
                    <MathText>{normalizeMath(example.answer)}</MathText>
                  </p>
                </>
              ) : (
                <p className={`mt-3 text-ink-soft ${bodyText}`}>
                  {tr('呢份筆記未有例題示範。可以去課題練習睇真題型。', 'This note has no worked example yet. Try the topic practice for real question types.')}
                </p>
              )}
            </section>

            {/* 6 考試技巧 */}
            <section className="mt-10">
              <SectionHeading id="note-exam-tip" index={6} label={tr('考試技巧', 'Exam technique')} />
              <RichText text={pick(note.examTipZh, note.examTipEn)} className={bodyText} />
            </section>

            {/* 7 常見陷阱：陶土色框，全邊框唔用側邊條 */}
            <section className="notes-keep mt-10 rounded-xl border-2 border-gold bg-gold/10 p-4 sm:p-5 print:bg-white">
              <SectionHeading
                id="note-trap"
                index={7}
                label={tr('常見陷阱', 'Common trap')}
                chip={<AlertTriangle size={18} aria-hidden="true" className="text-gold-strong" />}
              />
              <RichText text={pick(note.commonTrapZh, note.commonTrapEn)} className={bodyText} />
            </section>

            {/* 8 小結 */}
            <section className="notes-keep mt-10">
              <SectionHeading id="note-checklist" index={8} label={tr('課題小結', 'Topic checklist')} />
              <p className="mt-1 text-sm text-ink-muted">{tr('逐項自己剔，剔唔到就返去上面嗰節。', 'Tick each item yourself. If you cannot, go back to that section.')}</p>
              <ul className={`mt-3 space-y-2.5 text-ink-soft ${bodyText}`}>
                {checklist.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="mt-1 inline-block h-4 w-4 shrink-0 rounded-[4px] border-2 border-brand/60" />
                    <span>
                      <MathText>{normalizeMath(line)}</MathText>
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <p className="notes-print-footer">
              {tr(
                'DSE Level Up 自學筆記 · 基本功能免費，冇廣告 · 並非香港考試及評核局刊物，內容只供溫習參考。',
                'DSE Level Up self-study notes · Core features free, no ads · Not an HKEAA publication; for revision reference only.',
              )}
            </p>
          </article>

          {/* 練習入口：題庫數字全頁只出現一次，筆記同題庫分開講 */}
          <section className="no-print mt-12 rounded-xl border border-line bg-surface-raised p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-ink">
              <BookOpen size={18} aria-hidden="true" className="text-brand" />
              {tr('讀完，去練', 'Now practise')}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted" role="status">
              {inventory === null
                ? inventoryStatus(en)
                : canPractice
                  ? tr(
                      `本課題即時題庫 ${inventory.total} 題（即時批改選擇 ${inventory.mc} · 自評短答 ${inventory.text} · 自評長題 ${inventory.long}），同上面筆記分開計。`,
                      `Live bank for this topic: ${inventory.total} questions (MC marked instantly ${inventory.mc} · short answer self-assessed ${inventory.text} · long self-assessed ${inventory.long}), counted separately from the notes above.`,
                    )
                  : tr('本課題題庫暫時未有題，筆記照樣可以讀。', 'No bank questions for this topic yet. The notes are still here to read.')}
              {acc !== null && personal
                ? tr(` 你做過 ${personal.attempted} 題，命中 ${acc}%。`, ` You have done ${personal.attempted} here, ${acc}% right.`)
                : ''}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {canPractice ? (
                <>
                  <Link href={practicePath} className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-accent transition-transform duration-150 active:scale-[0.97] motion-reduce:transition-none">
                    <Target size={15} aria-hidden="true" />
                    {tr('即刻練呢個課題', 'Practise this topic')}
                  </Link>
                  <Link
                    href={`/paper-warrior?subject=${encodeURIComponent(subjectId)}&topic=${encodeURIComponent(note.topicId)}`}
                    className={toolBtn}
                  >
                    <Download size={15} aria-hidden="true" />
                    {tr('印紙筆卷', 'Print paper set')}
                  </Link>
                </>
              ) : null}
            </div>
            {canPractice ? (
              <div className="mt-4 hidden items-center gap-4 border-t border-line pt-4 sm:flex">
                <QRCode value={practiceUrl} size={88} className="shrink-0" />
                <p className="text-sm text-ink-muted">
                  {tr('用手機掃碼，開本課題練習。', 'Scan with your phone to open this topic’s practice.')}
                  <span className="mt-0.5 block break-all text-xs">{practiceUrl}</span>
                </p>
              </div>
            ) : null}
          </section>

          {/* 個人錯題：摺埋，唔阻正文 */}
          {personal && (personal.yourMistakes.length > 0 || personal.traps.length > 0) ? (
            <details className="no-print mt-4 rounded-xl border border-line bg-surface-raised p-4 sm:p-5">
              <summary className="flex min-h-11 cursor-pointer touch-manipulation items-center text-sm font-semibold text-ink">
                {tr('你喺呢度跌過嘅位', 'Where you slipped here')}
              </summary>
              <ul className="mt-3 space-y-3">
                {personal.yourMistakes.map((m) => (
                  <li key={m.questionId} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
                    <p className="text-sm leading-relaxed text-ink-soft">
                      <MathText>{normalizeMath(m.content)}</MathText>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      <MathText>{normalizeMath(m.explanation)}</MathText>
                    </p>
                  </li>
                ))}
                {personal.traps.map((t) => (
                  <li key={t.questionId} className="text-sm leading-relaxed text-ink-soft">
                    <MathText>{normalizeMath(t.text)}</MathText>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {/* 上下課題：同抽屜同一份次序 */}
          <nav className="no-print mt-8 flex items-stretch justify-between gap-3" aria-label={tr('上下課題', 'Previous and next topic')}>
            {prevTopic ? (
              <Link
                href={`/notes/${subjectId}/${prevTopic.id}`}
                className="inline-flex min-h-11 flex-1 touch-manipulation items-center gap-2 rounded-lg border border-line bg-surface-raised px-3 py-2.5 text-left text-sm text-ink transition-colors duration-150 hover:border-brand/50 motion-reduce:transition-none"
              >
                <ArrowLeft size={15} className="shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-xs text-ink-muted">{tr('上一課題', 'Previous')}</span>
                  <span className="block font-medium">{en ? prevTopic.en : prevTopic.zh}</span>
                </span>
              </Link>
            ) : (
              <span className="flex-1" />
            )}
            {nextTopic ? (
              <Link
                href={`/notes/${subjectId}/${nextTopic.id}`}
                className="inline-flex min-h-11 flex-1 touch-manipulation items-center justify-end gap-2 rounded-lg border border-line bg-surface-raised px-3 py-2.5 text-right text-sm text-ink transition-colors duration-150 hover:border-brand/50 motion-reduce:transition-none"
              >
                <span>
                  <span className="block text-xs text-ink-muted">{tr('下一課題', 'Next')}</span>
                  <span className="block font-medium">{en ? nextTopic.en : nextTopic.zh}</span>
                </span>
                <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <span className="flex-1" />
            )}
          </nav>
        </div>
      </div>

      {/* 長筆記返頂：捲過一屏先出現，坐喺底欄上方，唔遮底欄同熱線位。 */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => {
            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
          }}
          aria-label={tr('回到頂部', 'Back to top')}
          className="no-print fixed bottom-[calc(72px+env(safe-area-inset-bottom,0px))] right-4 z-40 inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-1 rounded-full border border-line-strong bg-surface-raised px-3 text-sm font-medium text-ink shadow-sm transition-transform duration-150 hover:border-brand/50 active:scale-[0.97] motion-reduce:transition-none md:bottom-6 md:right-6"
        >
          <ArrowUp size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{tr('返頂', 'Top')}</span>
        </button>
      )}
    </div>
  )
}
