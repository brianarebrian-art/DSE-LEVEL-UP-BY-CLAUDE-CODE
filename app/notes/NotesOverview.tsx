'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Gem, ArrowRight } from 'lucide-react'
import SubjectMark from '@/components/marks/SubjectMark'
import { useLocale } from '@/lib/i18n'
import { subjects, getSubject } from '@/data/subjects'
// Public inventory uses the shared live snapshot; readable notes have independent coverage.
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { subjectInventory, inventoryStatus } from '@/app/subjects/liveInventory'
import { getSubjectStudyNotes, STUDY_NOTE_SUBJECT_IDS } from '@/lib/notes/studyNotes'
import { getTopicStats, type TopicStatEntry } from '@/lib/topicStats'

// 知識凝結總覽 —— 每個有題目嘅科目一張卡。全部數字由真題庫／你嘅 localStorage 計，
// 冇做過就顯示「仲未做過」，唔會當 0% 咁寫。

interface Row {
  id: string
  name: string
  nameEn: string
  topics: number | null
  questions: number | null
  notes: number | null
  attempted: number
  wrong: number
}

export default function NotesOverview() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
  const [stats, setStats] = useState<TopicStatEntry[]>([])
  const counts = useLiveBankCounts()
  const [noteCoverage, setNoteCoverage] = useState<Record<string, number>>({})
  useEffect(() => {
    let alive = true
    Promise.all(STUDY_NOTE_SUBJECT_IDS.map(async (id) => [id, Object.keys(await getSubjectStudyNotes(id)).length] as const))
      .then((entries) => { if (alive) setNoteCoverage(Object.fromEntries(entries)) })
      .catch(() => { /* Unknown note coverage never becomes a false zero. */ })
    return () => { alive = false }
  }, [])

  // localStorage 只可以喺 mount 之後讀（避免 hydration 唔一致）
  useEffect(() => {
    setStats(getTopicStats())
  }, [])

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = []
    for (const s of subjects) {
      const sum = subjectInventory(counts, s.id)
      const hasNoteCatalog = STUDY_NOTE_SUBJECT_IDS.some((id) => id === s.id)
      if (!hasNoteCatalog && (sum === null || sum.total === 0)) continue
      const mine = stats.filter((e) => e.subjectId === s.id)
      out.push({
        id: s.id,
        name: s.name,
        nameEn: s.nameEn,
        topics: sum === null ? null : Object.values(sum.topics).filter((t) => t.total > 0).length,
        questions: sum?.total ?? null,
        notes: noteCoverage[s.id] ?? null,
        attempted: mine.reduce((n, e) => n + e.total, 0),
        wrong: mine.reduce((n, e) => n + e.wrong, 0),
      })
    }
    // 做得最多嘅排前（你最落力嗰科最想溫）
    return out.sort((a, b) => b.attempted - a.attempted || (b.questions ?? -1) - (a.questions ?? -1))
  }, [stats, counts, noteCoverage])

  const totalAttempted = rows.reduce((n, r) => n + r.attempted, 0)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6">
        <h2 className="flex items-center gap-2 text-2xl font-medium text-ink">
          <Gem size={22} className="text-violet" />
          {tr('知識凝結', 'Condensed Notes')}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {tr(
            '按課題閱讀現有自學筆記，可列印／儲存 PDF；筆記內容與即時公開題庫分開顯示。',
            'Read available topic notes and print or save them as PDF. Note availability is separate from the live published question inventory.',
          )}
        </p>
      </header>

      {/* AI 參與範圍 —— 2026-08-21 重寫。
          原文寫「冇任何機器改寫」／「Nothing is machine-rewritten」，而首頁同透明度頁
          寫住「DSE 舊生 + AI 協作」。兩句都係真嘅（AI 參與嘅係出題階段，唔係你打開
          筆記嗰刻），但擺埋一齊讀落好似互相矛盾。含糊嘅澄清等於冇澄清，所以呢度直接
          講明 AI 參與到邊一步、唔參與到邊一步。 */}
      <p className="mb-5 rounded-xl border border-line bg-surface-raised p-3 text-xs leading-relaxed text-ink-muted">
        {tr(
          '每篇筆記都係由真實題庫同你自己嘅練習紀錄整理出嚟。AI 有參與題目初稿同分類；呢度顯示嘅係經覆核之後嘅解析原文，唔會喺你打開嗰刻由 AI 即時改寫。',
          'Every note is assembled from the real question bank and your own practice record. AI takes part in drafting and classifying questions; what you see here is the reviewed explanation as written, not something an AI rewrites at the moment you open the page.',
        )}
      </p>

      {totalAttempted === 0 && (
        <p className="mb-5 rounded-xl border border-gold/25 bg-surface-sunken p-3 text-sm text-gold-strong">
          {tr(
            '你仲未做過練習。你可以先閱讀筆記；做過練習後，呢度會顯示你自己嘅紀錄。',
            'You have not practised yet. You can read notes first; your own record will appear after you practise.',
          )}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map((r) => {
          const sub = getSubject(r.id)
          return (
          <Link
            key={r.id}
            href={`/notes/${r.id}`}
            className="group rounded-2xl border border-line bg-surface-raised p-4 transition-colors hover:border-violet/40"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-medium text-ink">
                {sub ? <SubjectMark subject={sub} size="sm" /> : null}
                {en ? r.nameEn : r.name}
              </span>
              <ArrowRight size={16} className="mt-0.5 shrink-0 text-ink-muted transition-colors group-hover:text-violet" />
            </div>
            <p className="mt-1.5 text-xs text-ink-muted">
              {r.questions === null ? inventoryStatus(en) : tr(`即時題庫：${r.topics} 個有題課題 · ${r.questions} 題`, `Live bank: ${r.topics} topics with questions · ${r.questions} questions`)}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {r.notes === null ? tr('筆記內容可獨立閱讀', 'Notes can be read independently') : tr(`${r.notes} 份可閱讀筆記`, `${r.notes} readable notes`)}
            </p>
            <p className="mt-1 text-xs">
              {r.attempted > 0 ? (
                <span className="text-accent-strong">
                  {tr(
                    `你做過 ${r.attempted} 題，錯咗 ${r.wrong} 題`,
                    `You have done ${r.attempted}, missed ${r.wrong}`,
                  )}
                </span>
              ) : (
                <span className="text-ink-muted">{tr('仲未做過', 'Not practised yet')}</span>
              )}
            </p>
          </Link>
          )
        })}
      </div>
    </div>
  )
}
