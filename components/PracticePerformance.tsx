'use client'

import PracticeEstimateWarning from '@/components/PracticeEstimateWarning'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Leaf } from 'lucide-react'
import MasteryEstimate from '@/components/MasteryEstimate'
import { useLocale } from '@/lib/i18n'
import { loadAttempts, computeStats, type ProgressStats } from '@/lib/progress'
import { getReverseLog } from '@/lib/reverseLog'
import { weeklyAccuracy, causeShares, type WeekBucket, type CauseShares } from '@/lib/scoreStory'
import { DIMENSIONS } from '@/lib/discovery/dimensions'
import { dimensionShort } from '@/lib/discovery/copy'
import { getSubject } from '@/data/subjects'

// 練習表現估算（原 /predictor，2026-12-11 階段 3 合併入 /dashboard）。
//
// 呢段只係將學生自己喺本站嘅練習紀錄整理出嚟：逐週正確率、錯因分佈、
// 各科估算、下一步建議。佢唔係成績預測，亦唔會俾一個「你會攞邊級」嘅
// 單點答案 —— 各科估算沿用 MasteryEstimate 嘅範圍講法（預設收起、未夠
// 題數唔出數），段尾免責聲明講明唔係考評局成績預測。
//
// 同原 /predictor 頁嘅分別，逐項有原因：
// ① 總正確率大卡唔搬 —— /dashboard 統計卡已經有正確率同題數，搬埋就係
//    同一批數字出兩次。
// ② 空狀態唔搬 —— /dashboard 冇練習紀錄時有自己嘅空狀態分支，呢段只喺
//    有數據嗰個分支 render；totalQuestions === 0 時回傳 null 做保險。
// ③ 錯因分佈係摘要，完整版就喺本頁下面嘅 #error-dna，連結改頁內錨點；
//    「下一步」重溫連結同樣改指本頁 #review。
// ④ 「呢個數點計出嚟」直指 /about#practice-figures（原 /prediction-method
//    已喺階段 3 redirect 去嗰度），唔經多一跳。
//
// 所有數字喺 useEffect 入面讀 localStorage —— 伺服器端冇呢啲數據，
// 喺 render 期間讀會令 SSR 同水合出嚟嘅嘢唔一樣。refreshKey 由
// DashboardPageClient 傳入 useSync 嘅 version：雲端 pull/merge 之後
// 重新讀，同頁面其他數字同步（原 /predictor 冇呢步，係合併時補嘅）。

const fmt = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '')

const DAY = 86_400_000

interface Data {
  stats: ProgressStats
  weeks: WeekBucket[]
  causes: CauseShares
}

// 錯因色跟設計稿：概念 = 乾玫瑰、審題 = 霧藍、步驟出錯 = 陶土。全部係主題 token。
const CAUSE_BAR: Record<'A' | 'B' | 'C', string> = {
  A: 'bg-rose',
  B: 'bg-violet',
  C: 'bg-gold',
}

export default function PracticePerformance({ refreshKey = 0 }: { refreshKey?: number }) {
  const { t, locale } = useLocale()
  const p = t.predictor
  const en = locale === 'en'
  const [data, setData] = useState<Data | null>(null)

  useEffect(() => {
    const attempts = loadAttempts()
    const now = Date.now()
    setData({
      stats: computeStats(attempts),
      weeks: weeklyAccuracy(attempts, now),
      causes: causeShares(getReverseLog(), now - 30 * DAY),
    })
  }, [refreshKey])

  if (data === null || data.stats.totalQuestions === 0) return null

  return (
    <section id="practice-performance" className="mb-10 scroll-mt-20">
      <h2 className="font-serif text-2xl text-ink">{p.title}</h2>
      <p className="mt-1 text-sm text-ink-muted">{p.lead}</p>

      <div className="mt-4">
        <Body data={data} p={p} en={en} />
      </div>

      <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
        {p.disclaimer}{' '}
        <Link href="/about#practice-figures" className="text-accent underline underline-offset-2">
          {p.method}
        </Link>
      </p>
    </section>
  )
}

type P = ReturnType<typeof useLocale>['t']['predictor']

// 標題層級：本段標題係 h2，下面各小節同樣用 h2（同 /dashboard 其他段
// 一致嘅扁平層級），咁 MasteryEstimate 張卡嘅 h3 先至啱啱好喺「各科估算」
// 之下 —— 嗰個組件只支援 h2/h3，唔為咗呢次合併改佢嘅 API。
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 font-serif text-xl text-ink">
      <Leaf size={16} strokeWidth={1.2} aria-hidden className="shrink-0 text-gold" />
      {children}
    </h2>
  )
}

function Body({ data, p, en }: { data: Data; p: P; en: boolean }) {
  const { stats, weeks, causes } = data
  // 題數多嘅科排先 —— 佢哋嘅估算最可信，應該最先見到。
  const subjects = [...stats.subjects].sort((a, b) => b.questions - a.questions)

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface-raised p-5 sm:p-6">
          <SectionTitle>{p.storyTitle}</SectionTitle>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{p.storyLead}</p>
          <WeeklyChart weeks={weeks} p={p} />
        </section>

        <section className="rounded-2xl border border-line bg-surface-raised p-5 sm:p-6">
          <SectionTitle>{p.causesTitle}</SectionTitle>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{p.causesLead}</p>
          {causes.total === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">{p.causesEmpty}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {DIMENSIONS.map((d) => {
                const n = causes.counts[d.id]
                const share = Math.round((n / causes.total) * 100)
                return (
                  <li key={d.id} className="flex items-center gap-3 text-sm">
                    <span className="w-24 shrink-0 text-ink-soft sm:w-28">{dimensionShort(d.id, en)}</span>
                    <span className="h-3 flex-1 overflow-hidden rounded-full bg-line-strong" role="presentation">
                      <span className={`block h-full rounded-full ${CAUSE_BAR[d.id]}`} style={{ width: `${share}%` }} />
                    </span>
                    <span className="w-10 shrink-0 text-right tabular-nums text-ink">{share}%</span>
                  </li>
                )
              })}
            </ul>
          )}
          <Link
            href="#error-dna"
            className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {p.causesMore}
            <ArrowRight size={14} aria-hidden />
          </Link>
        </section>
      </div>

      <section className="mt-8">
        <SectionTitle>{p.subjectsTitle}</SectionTitle>
        <p className="mt-1 max-w-prose text-sm text-ink-muted">{p.subjectsLead}</p>
        <div className="mt-2"><PracticeEstimateWarning /></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {subjects.map((s) => {
            const meta = getSubject(s.subjectId)
            const name = meta ? (en ? meta.nameEn : meta.name) : s.subjectName
            return (
              <MasteryEstimate key={s.subjectId} subjectId={s.subjectId} heading={name} headingLevel="h3" lengthBiasNote />
            )
          })}
        </div>
      </section>

      {/* 下一步。有錯題紀錄先講重溫，冇就叫佢再做一節；兩句都係做得到嘅事，
          唔會指去一個空嘅重溫列表。 */}
      <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-line bg-surface-raised p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex-1">
          <h2 className="font-serif text-xl text-gold-strong">{p.nextTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">
            {causes.total > 0 ? p.nextReview : p.nextStart}
          </p>
        </div>
        <Link
          href={causes.total > 0 ? '#review' : '/subjects'}
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {causes.total > 0 ? p.nextReviewCta : p.nextStartCta}
          <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
    </>
  )
}

// ── 逐週正確率 ────────────────────────────────────────────────────────────
// 純 SVG（憲章 §3：禁圖表庫）。冇練習嗰週唔畫點、條線喺嗰度斷開 ——
// 用 0 填補會將「冇做」畫成「全錯」。
const W = 320
const H = 168
const PAD = { l: 34, r: 14, t: 16, b: 26 }

function WeeklyChart({ weeks, p }: { weeks: WeekBucket[]; p: P }) {
  const filled = weeks.filter((w) => w.accuracy !== null)
  if (filled.length < 2) return <p className="mt-4 text-sm text-ink-muted">{p.storyEmpty}</p>

  const n = weeks.length
  const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / (n - 1)
  const y = (v: number) => PAD.t + (1 - v) * (H - PAD.t - PAD.b)
  const label = (w: WeekBucket) => (w.weeksAgo === 0 ? p.thisWeek : fmt(p.weeksAgo, { n: String(w.weeksAgo) }))

  // 連續有值嘅點先連成一段
  const segments: string[] = []
  let cur: string[] = []
  weeks.forEach((w, i) => {
    if (w.accuracy === null) {
      if (cur.length > 1) segments.push(cur.join(' '))
      cur = []
    } else cur.push(`${x(i)},${y(w.accuracy)}`)
  })
  if (cur.length > 1) segments.push(cur.join(' '))

  const lastIdx = weeks.map((w) => w.accuracy !== null).lastIndexOf(true)
  const summary = weeks
    .filter((w) => w.accuracy !== null)
    .map((w) => `${label(w)} ${Math.round(w.accuracy! * 100)}%`)
    .join(', ')

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 block h-auto w-full" role="img" aria-label={`${p.storyTitle}: ${summary}`}>
      {[0, 0.5, 1].map((v) => (
        <g key={v}>
          <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} className="stroke-line-strong" strokeDasharray="3 4" />
          <text x={PAD.l - 6} y={y(v) + 3} textAnchor="end" className="fill-ink-muted text-[10px] tabular-nums">
            {Math.round(v * 100)}%
          </text>
        </g>
      ))}
      {segments.map((pts) => (
        <polyline key={pts} points={pts} fill="none" className="stroke-accent" strokeWidth={2} strokeLinejoin="round" />
      ))}
      {weeks.map((w, i) =>
        w.accuracy === null ? null : (
          <circle key={i} cx={x(i)} cy={y(w.accuracy)} r={i === lastIdx ? 4.5 : 3} className="fill-accent" />
        ),
      )}
      {lastIdx >= 0 && (
        <text
          x={x(lastIdx)}
          y={y(weeks[lastIdx].accuracy!) - 9}
          textAnchor={lastIdx === n - 1 ? 'end' : 'middle'}
          className="fill-ink text-[11px] font-medium tabular-nums"
        >
          {Math.round(weeks[lastIdx].accuracy! * 100)}%
        </text>
      )}
      {/* 只標頭同尾 —— 八個標籤喺手機闊度會撞埋一齊 */}
      {[0, n - 1].map((i) => (
        <text
          key={i}
          x={x(i)}
          y={H - 6}
          textAnchor={i === 0 ? 'start' : 'end'}
          className="fill-ink-muted text-[10px]"
        >
          {label(weeks[i])}
        </text>
      ))}
    </svg>
  )
}
