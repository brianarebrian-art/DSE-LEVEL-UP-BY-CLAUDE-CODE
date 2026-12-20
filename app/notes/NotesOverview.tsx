'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Bookmark, Search } from 'lucide-react'
import SubjectMark from '@/components/marks/SubjectMark'
import { useLocale } from '@/lib/i18n'
import { subjects, getSubject } from '@/data/subjects'
// Public inventory uses the shared live snapshot; readable notes have independent coverage.
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { formatCount } from '@/lib/formatCount'
import { subjectInventory } from '@/app/subjects/liveInventory'
import { getSubjectStudyNotes, STUDY_NOTE_SUBJECT_IDS } from '@/lib/notes/studyNotes'
import { getTopicStats, type TopicStatEntry } from '@/lib/topicStats'

// 學科筆記列表（2026-12-14 大改）：科目行先，手機第一版見到科目。
// 查概念移到科目之後（見 app/notes/page.tsx）；呢度只做搜尋、
// 分類篩選同科目索引。卡片資訊以筆記為主，題庫題數同個人紀錄次要。
//
// 分類按科目真實屬性分：必修（category=core）同數學延伸
// （category=extended）跟 data/subjects.ts；選修科按學科領域分組，
// 經濟歸「商科與經濟」、健社同旅遊歸「商科與服務」係保守分組，
// 唔係考評局官方分類，介面唔會咁宣稱。
// 排序固定：分類次序 → subjects.ts 內原有次序，唔再按做題量浮動，
// 學生每次入嚟都喺同一位置搵到同一科。

type GroupId = 'core' | 'maths' | 'science' | 'humanities' | 'language' | 'business' | 'technology' | 'arts'

const GROUPS: { id: GroupId; zh: string; en: string; subjectIds: string[] }[] = [
  { id: 'core', zh: '必修', en: 'Core', subjectIds: ['chinese', 'english', 'math', 'csd'] },
  { id: 'maths', zh: '數學延伸', en: 'Maths extended', subjectIds: ['m1', 'm2'] },
  { id: 'science', zh: '理科', en: 'Science', subjectIds: ['physics', 'chemistry', 'biology'] },
  { id: 'humanities', zh: '人文與社會', en: 'Humanities', subjectIds: ['chinese-history', 'history', 'geography', 'ethics-religious'] },
  { id: 'language', zh: '語文與文學', en: 'Language & literature', subjectIds: ['chinese-literature', 'english-literature'] },
  { id: 'business', zh: '商科與服務', en: 'Business & services', subjectIds: ['bafs', 'economics', 'ths', 'health-management'] },
  { id: 'technology', zh: '科技與應用', en: 'Technology', subjectIds: ['ict', 'design-tech', 'technology-living'] },
  { id: 'arts', zh: '藝術與體育', en: 'Arts & PE', subjectIds: ['visual-arts', 'music', 'pe'] },
]

const GROUP_OF = new Map<string, GroupId>()
const ORDER_OF = new Map<string, number>()
GROUPS.forEach((g, gi) => g.subjectIds.forEach((id, i) => {
  GROUP_OF.set(id, g.id)
  ORDER_OF.set(id, gi * 100 + i)
}))

interface Row {
  id: string
  name: string
  nameEn: string
  group: GroupId | null
  topics: number | null
  questions: number | null
  notes: number | null
  sampleZh: string[]
  sampleEn: string[]
  attempted: number
  wrong: number
}

const hasCjk = (s: string) => /[\u3400-\u9fff]/.test(s)

export default function NotesOverview() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
  const [stats, setStats] = useState<TopicStatEntry[]>([])
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<GroupId | 'all'>('all')
  const [saved, setSaved] = useState<{ subjectId: string; topicId: string; title: string }[]>([])
  const counts = useLiveBankCounts()
  const [noteInfo, setNoteInfo] = useState<Record<string, { count: number; sampleZh: string[]; sampleEn: string[] }> | null>(null)
  const [noteError, setNoteError] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.all(STUDY_NOTE_SUBJECT_IDS.map(async (id) => {
      const notes = Object.values(await getSubjectStudyNotes(id))
      return [id, {
        count: notes.length,
        sampleZh: notes.slice(0, 3).map((n) => n.titleZh),
        sampleEn: notes.slice(0, 3).map((n) => n.titleEn).filter((t) => t && !hasCjk(t)),
      }] as const
    }))
      .then((entries) => { if (alive) setNoteInfo(Object.fromEntries(entries)) })
      .catch(() => { if (alive) setNoteError(true) })
    return () => { alive = false }
  }, [])

  // localStorage 只可以喺 mount 之後讀（避免 hydration 唔一致）
  useEffect(() => {
    setStats(getTopicStats())
    const read = () => { try { setSaved(JSON.parse(localStorage.getItem('dse-bookmarked-notes') ?? '[]')) } catch { setSaved([]) } }
    read()
    window.addEventListener('dse:cloud-extra', read)
    return () => window.removeEventListener('dse:cloud-extra', read)
  }, [])

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = []
    for (const s of subjects) {
      const sum = subjectInventory(counts, s.id)
      const hasNoteCatalog = STUDY_NOTE_SUBJECT_IDS.some((id) => id === s.id)
      // 載入中（counts=null）先列晒全部科目，唔好等題數到先逐張彈出嚟；
      // 載入完成先篩走冇筆記又冇題嘅科目。
      if (counts !== null && !hasNoteCatalog && (sum === null || sum.total === 0)) continue
      const mine = stats.filter((e) => e.subjectId === s.id)
      const info = noteInfo?.[s.id]
      out.push({
        id: s.id,
        name: s.name,
        nameEn: s.nameEn,
        group: GROUP_OF.get(s.id) ?? null,
        topics: sum === null ? null : Object.values(sum.topics).filter((t) => t.total > 0).length,
        questions: sum?.total ?? null,
        notes: info?.count ?? null,
        sampleZh: info?.sampleZh ?? [],
        sampleEn: info?.sampleEn ?? [],
        attempted: mine.reduce((n, e) => n + e.total, 0),
        wrong: mine.reduce((n, e) => n + e.wrong, 0),
      })
    }
    return out.sort((a, b) => (ORDER_OF.get(a.id) ?? 999) - (ORDER_OF.get(b.id) ?? 999))
  }, [stats, counts, noteInfo])

  const q = query.trim().toLowerCase()
  const visibleRows = rows.filter((r) =>
    (group === 'all' || r.group === group) &&
    (!q || `${r.name} ${r.nameEn}`.toLowerCase().includes(q)),
  )
  const presentGroups = GROUPS.filter((g) => rows.some((r) => r.group === g.id))

  return (
    <div className="mx-auto max-w-4xl px-4 pb-4 pt-5">
      <label className="no-print flex min-h-[48px] items-center gap-2 rounded-[10px] border border-line bg-surface-raised px-3 focus-within:border-brand">
        <Search size={16} className="shrink-0 text-ink-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr('搜尋科目…', 'Search subjects…')}
          aria-label={tr('搜尋科目', 'Search subjects')}
          className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
        />
      </label>

      <div className="no-print mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]" role="group" aria-label={tr('按分類篩選', 'Filter by group')}>
        {[{ id: 'all' as const, zh: '全部', en: 'All' }, ...presentGroups].map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={group === g.id}
            onClick={() => setGroup(g.id)}
            className={`min-h-11 shrink-0 touch-manipulation rounded-full px-3.5 text-sm transition-colors duration-150 motion-reduce:transition-none active:scale-[0.97] ${
              group === g.id
                ? 'bg-brand font-medium text-on-accent'
                : 'border border-line bg-surface-raised text-ink-muted hover:text-ink'
            }`}
          >
            {en ? g.en : g.zh}
          </button>
        ))}
      </div>

      <p className="mt-2 text-xs text-ink-muted" role="status">
        {tr(
          `顯示 ${visibleRows.length} 科，按必修、延伸、選修分類排列。`,
          `Showing ${visibleRows.length} subjects, ordered core first, then extended and elective groups.`,
        )}
      </p>

      <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-8">
        {visibleRows.map((r) => {
          const sub = getSubject(r.id)
          const sample = en ? r.sampleEn : r.sampleZh
          return (
            <li key={r.id} className="border-b border-line">
              <Link
                href={`/notes/${r.id}`}
                className="group flex min-h-[72px] items-center gap-3 py-3.5 transition-colors duration-150 motion-reduce:transition-none active:bg-surface-sunken"
              >
                {sub ? <SubjectMark subject={sub} size="sm" /> : null}
                <span className="min-w-0 flex-1">
                  <span className="block line-clamp-2 break-words text-base font-semibold text-ink group-hover:text-brand">
                    {en ? r.nameEn : r.name}
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-muted">
                    {r.notes !== null
                      ? tr(`${r.notes} 份課題筆記`, `${r.notes} topic notes`)
                      : noteError
                        ? tr('筆記份數暫時未能確認', 'Note count unavailable right now')
                        : tr('正在載入筆記份數…', 'Loading note counts…')}
                    {sample.length > 0 && (
                      <span className="text-ink-muted"> · {sample.join(en ? ' · ' : '、')}</span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {r.questions === null
                      ? tr('即時題數載入中／暫時未能確認', 'Live question count loading or unavailable')
                      : tr(`題庫 ${formatCount(r.questions)} 題 · ${r.topics} 個有題課題`, `Bank: ${formatCount(r.questions)} questions · ${r.topics} topics`)}
                    {r.attempted > 0 && tr(` · 你做過 ${r.attempted} 題，錯 ${r.wrong} 題`, ` · You did ${r.attempted}, missed ${r.wrong}`)}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none" aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ul>
      {visibleRows.length === 0 && (
        <p className="py-10 text-center text-sm text-ink-muted">
          {tr('搵唔到呢科，試吓其他字或分類。', 'No subject matches that search or group.')}
        </p>
      )}

      {saved.length > 0 && (
        <section className="mt-8" aria-label={tr('收藏咗嘅筆記', 'Bookmarked notes')}>
          <h2 className="flex items-center gap-1.5 text-base font-semibold text-ink">
            <Bookmark size={15} className="text-brand" aria-hidden="true" /> {tr('收藏咗嘅筆記', 'Bookmarked notes')}
          </h2>
          <ul className="mt-1 divide-y divide-line border-y border-line">
            {saved.map((s) => {
              const sub = getSubject(s.subjectId)
              // 收藏標題係收藏當刻存落嘅中文；英文介面唔顯示中文殘留，
              // 改顯示英文科目名加課題 id 嘅可讀寫法。
              const label = en
                ? `${sub?.nameEn ?? s.subjectId} · ${s.topicId.replace(/_/g, ' ')}`
                : s.title
              return (
                <li key={`${s.subjectId}/${s.topicId}`}>
                  <Link href={`/notes/${s.subjectId}/${s.topicId}`} className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm text-ink transition-colors duration-150 hover:text-brand motion-reduce:transition-none">
                    <span className="min-w-0 line-clamp-2 break-words" title={label}>{label}</span>
                    {!en && <span className="shrink-0 text-xs text-ink-muted">{sub?.name ?? s.subjectId}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* AI 參與範圍同列印講法放科目之後，唔擋揀科。 */}
      <p className="mt-8 max-w-2xl text-xs leading-relaxed text-ink-muted">
        {tr(
          '每篇筆記都係由真實題庫同你自己嘅練習紀錄整理出嚟。AI 有參與題目初稿同分類；呢度顯示嘅係經覆核之後嘅解析原文，唔會喺你打開嗰刻由 AI 即時改寫。打開課題後可列印／儲存 PDF，只印筆記正文。',
          'Every note is assembled from the real question bank and your own practice record. AI takes part in drafting and classifying questions; what you see is the reviewed explanation as written, not rewritten by AI when you open the page. Open a topic to print or save it as PDF; only the note body prints.',
        )}
      </p>
    </div>
  )
}
