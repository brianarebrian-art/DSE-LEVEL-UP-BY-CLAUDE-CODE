'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { loadAttempts, computeStats } from '@/lib/progress'
import { getTopicStats, winRate, topicLabel, type TopicStatEntry } from '@/lib/topicStats'
import { buildActiveDays } from '@/lib/logicLog'
import { hkDayString } from '@/lib/hkTime'
import { useLocale } from '@/lib/i18n'

// 真實進度系統（2026-12-11 六項大改⑤）：全部由本機真實作答紀錄導出。
// 呢度係「記錄」，唔係個人化溫習計劃 —— 唔排程、唔派功課、唔預測等級。
// 努力（做過幾多）同掌握（答得穩唔穩）分開顯示，唔合成一個分數。
// 日數用累積制：休息一日唔會歸零，冇連續打卡壓力（跟 logicLog 既有裁決）。

type Band = 'started' | 'steadying' | 'steady'

function bandOf(e: TopicStatEntry): Band {
  const r = winRate(e)
  if (e.total >= 8 && r >= 0.8) return 'steady'
  if (e.total >= 4 && r >= 0.5) return 'steadying'
  return 'started'
}

export default function ProgressMap() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [ready, setReady] = useState(false)
  const [topics, setTopics] = useState<TopicStatEntry[]>([])
  const [heat, setHeat] = useState<{ day: string; q: number }[]>([])
  const [effort, setEffort] = useState({ questions: 0, sessions: 0, days: 0, monthDays: 0 })
  const [lastSubject, setLastSubject] = useState<string | null>(null)

  useEffect(() => {
    const attempts = loadAttempts()
    const stats = computeStats(attempts)
    const days = buildActiveDays()
    setTopics(getTopicStats())
    setEffort({
      questions: stats.totalQuestions,
      sessions: stats.totalAttempts,
      days: days.total,
      monthDays: days.monthly,
    })
    setLastSubject(stats.recent[0]?.subjectId ?? null)
    // 練習熱力圖：最近 84 日，每格一日，色深按當日題數。冇做嘅日子就係空格，唔標示、唔懲罰。
    const byDay = new Map<string, number>()
    for (const a of attempts) {
      const d = hkDayString(a.timestamp)
      byDay.set(d, (byDay.get(d) ?? 0) + Math.max(0, a.total || 0))
    }
    const cells: { day: string; q: number }[] = []
    const now = Date.now()
    for (let i = 83; i >= 0; i--) {
      const d = hkDayString(now - i * 86400000)
      cells.push({ day: d, q: byDay.get(d) ?? 0 })
    }
    setHeat(cells)
    setReady(true)
  }, [])

  if (!ready || effort.questions === 0) return null

  const bands: { key: Band; title: string; def: string; items: TopicStatEntry[] }[] = [
    {
      key: 'steady',
      title: en ? 'Steady' : '熟練',
      def: en ? '8+ questions, at least 80% chosen correctly' : '做過 8 題或以上，揀中八成或以上',
      items: topics.filter((e) => bandOf(e) === 'steady'),
    },
    {
      key: 'steadying',
      title: en ? 'Getting steady' : '開始穩定',
      def: en ? '4+ questions, at least half chosen correctly' : '做過 4 題或以上，揀中一半或以上',
      items: topics.filter((e) => bandOf(e) === 'steadying'),
    },
    {
      key: 'started',
      title: en ? 'Started' : '做過',
      def: en ? 'Practised, still building a record' : '做過，紀錄仲累積緊',
      items: topics.filter((e) => bandOf(e) === 'started'),
    },
  ]

  return (
    <section aria-labelledby="progress-map" className="mb-10 rounded-2xl bg-brand-soft/50 px-5 py-6">
      {/* 足跡摘要帶：吉祥物＋真實總結＋繼續掣 */}
      <div className="flex flex-wrap items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/illustrations/mascot-celebrate.svg" alt="" aria-hidden width={640} height={515} loading="lazy" className="mascot w-20 shrink-0 rounded-xl object-cover sm:w-28" />
        {/* basis-48：文字欄最少約 12rem，唔夠位就成粒「繼續練習」掣換落下一行，
            唔好夾到中文逐字斷行（真機實測）。 */}
        <div className="min-w-0 flex-1 basis-48">
          <h2 id="progress-map" className="font-serif text-xl font-bold text-ink">
            {en ? 'Your footprints so far' : '你行過嘅路'}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {en
              ? `${effort.questions} questions across ${effort.sessions} sessions, on ${effort.days} days in total (${effort.monthDays} this month). Rest days never take any of it away.`
              : `一共做過 ${effort.questions} 題、${effort.sessions} 節，累積 ${effort.days} 日有嚟過（今個月 ${effort.monthDays} 日）。休息一日，之前行過嘅路唔會冇咗。`}
          </p>
        </div>
        <Link
          href={lastSubject ? `/practice?subject=${encodeURIComponent(lastSubject)}` : '/subjects'}
          className="inline-flex min-h-12 w-full items-center justify-center whitespace-nowrap rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent transition-colors duration-200 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-auto"
        >
          {en ? 'Continue practising' : '繼續練習'}
        </Link>
      </div>

      {/* 努力與掌握分開 */}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold text-brand">{en ? 'Effort — what you have done' : '努力 — 你做過啲乜'}</h3>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft" style={{ fontVariantNumeric: 'tabular-nums' }}>
            <li>{en ? `Questions: ${effort.questions}` : `題數：${effort.questions}`}</li>
            <li>{en ? `Sessions: ${effort.sessions}` : `節數：${effort.sessions}`}</li>
            <li>{en ? `Days you showed up: ${effort.days}` : `嚟過嘅日子：${effort.days} 日`}</li>
            <li>{en ? `Topics touched: ${topics.length}` : `接觸過嘅課題：${topics.length} 個`}</li>
          </ul>
          {/* 熱力圖 */}
          <div className="mt-4" role="img" aria-label={en ? 'Practice over the last 84 days; darker squares mean more questions that day' : '最近 84 日練習熱力圖，顏色越深代表嗰日做得越多題'}>
            <div className="grid grid-flow-col grid-rows-7 gap-1" aria-hidden>
              {heat.map((c) => (
                <span
                  key={c.day}
                  title={`${c.day}: ${c.q}`}
                  className={`size-2.5 rounded-[3px] ${c.q === 0 ? 'bg-surface-sunken' : c.q < 5 ? 'bg-brand/30' : c.q < 10 ? 'bg-brand/60' : 'bg-brand'}`}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-muted">{en ? 'Last 84 days. Blank squares are just rest — nothing is lost.' : '最近 84 日。空格只係休息，冇嘢會冇咗。'}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-brand">{en ? 'Mastery — how steady it looks' : '掌握 — 睇落穩唔穩'}</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {en
              ? 'Grouped from your own answers only. Topics you have not started yet are not listed — there is no wall of unfinished work here.'
              : '只按你自己嘅作答分組。未開始嘅課題唔會列出嚟 —— 呢度冇一牆「未完成」。'}
          </p>
          <div className="mt-3 space-y-4">
            {bands.map((b) => (
              <div key={b.key}>
                <p className="text-sm font-medium text-ink">
                  {b.title}
                  <span className="ml-2 text-xs font-normal text-ink-muted">{b.def}</span>
                </p>
                {b.items.length === 0 ? (
                  <p className="mt-1 text-sm text-ink-muted">{en ? 'None yet — that is fine.' : '暫時未有，唔緊要。'}</p>
                ) : (
                  <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
                    {b.items.slice(0, 12).map((e) => (
                      <li key={e.key}>
                        {topicLabel(e, en)}
                        <span className="ml-1 text-xs text-ink-muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {e.total - e.wrong}/{e.total}
                        </span>
                      </li>
                    ))}
                    {b.items.length > 12 && (
                      <li className="text-xs text-ink-muted">{en ? `and ${b.items.length - 12} more` : `仲有 ${b.items.length - 12} 個`}</li>
                    )}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
