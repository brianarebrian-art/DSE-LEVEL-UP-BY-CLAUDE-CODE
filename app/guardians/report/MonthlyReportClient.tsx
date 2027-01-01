'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { loadAttempts, type AttemptRecord } from '@/lib/progress'
import { buildMonthlyReport, hkMonthKey, reportMonths } from '@/lib/monthlyReport'
import { useSync } from '@/components/SyncProvider'
import { SITE_HOST } from '@/lib/site'

// 家長月度報告（D16）：學生喺自己裝置開，列印／存 PDF 畀家長睇。
// 數據只嚟自既有練習紀錄（本機＋已同步），唔加追蹤、唔上傳、
// 唔同其他學生比較、唔預測成績。冇紀錄就照實講冇，唔作數。

const pct = (x: number) => `${Math.round(x * 100)}%`

function monthLabel(key: string, en: boolean): string {
  const [y, m] = key.split('-').map(Number)
  if (en) return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-HK', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return `${y} 年 ${m} 月`
}

export default function MonthlyReportClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const { version } = useSync()
  const [attempts, setAttempts] = useState<AttemptRecord[] | null>(null)
  const [currentMonth] = useState<string>(() => hkMonthKey(Date.now()))
  const [month, setMonth] = useState<string>(currentMonth)

  useEffect(() => {
    const list = loadAttempts()
    setAttempts(list)
    const months = reportMonths(list)
    // 今個月未有紀錄但之前有：預設開最近有紀錄嗰個月，唔好一入嚟就空白嚇親人。
    setMonth((cur) => (months.includes(cur) || months.length === 0 ? cur : months[0]))
  }, [version])

  const months = useMemo(() => {
    const fromData = attempts ? reportMonths(attempts) : []
    return fromData.includes(currentMonth) ? fromData : [currentMonth, ...fromData]
  }, [attempts, currentMonth])

  const report = useMemo(
    () => (attempts ? buildMonthlyReport(attempts, month) : null),
    [attempts, month],
  )

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium text-ink">
            {en ? 'Monthly report for parents' : '家長月度報告'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {en
              ? 'Print or save as PDF from this device. Nothing is uploaded.'
              : '喺呢部裝置列印或者存做 PDF，唔會上傳任何嘢。'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-ink-soft">
            <span className="sr-only">{en ? 'Month' : '月份'}</span>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="min-h-[52px] rounded-lg border border-line bg-surface px-3 text-base text-ink"
            >
              {months.map((m) => (
                <option key={m} value={m}>{monthLabel(m, en)}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary pressable text-base"
          >
            {en ? 'Print / PDF' : '列印／存 PDF'}
          </button>
        </div>
      </div>

      {report === null ? (
        <p className="text-sm text-ink-muted">{en ? 'Loading…' : '載入緊…'}</p>
      ) : (
        <article aria-label={en ? 'Monthly practice report' : '每月練習報告'}>
          <header className="border-b border-line pb-4">
            <p className="text-sm text-ink-muted">DSE Level Up</p>
            <h2 className="mt-1 text-xl font-medium text-ink">
              {en ? `Practice in ${monthLabel(month, en)}` : `${monthLabel(month, en)}練習概覽`}
            </h2>
          </header>

          {report.sessions === 0 ? (
            <p className="py-8 text-sm leading-relaxed text-ink-soft">
              {en
                ? 'No practice records for this month on this device. If practice happened on another device, sign in there and here so records sync, then open this page again.'
                : '呢個月喺呢部裝置冇練習紀錄。如果喺另一部裝置練過，兩邊都登入等紀錄同步，再開返呢頁。'}
            </p>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
                {[
                  { label: en ? 'Practice days' : '練習日數', value: String(report.activeDays) },
                  { label: en ? 'Sessions' : '練習節數', value: String(report.sessions) },
                  { label: en ? 'Questions done' : '完成題數', value: report.questions.toLocaleString('en-HK') },
                  { label: en ? 'Correct' : '揀中比例', value: pct(report.accuracy) },
                ].map((s) => (
                  <div key={s.label}>
                    <dt className="text-xs text-ink-muted">{s.label}</dt>
                    <dd className="mt-1 text-2xl font-medium tabular-nums text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
              {report.minutes > 0 && (
                <p className="pb-2 text-sm text-ink-soft">
                  {en
                    ? `Recorded practice time: about ${report.minutes} minutes.`
                    : `紀錄到嘅練習時間：約 ${report.minutes} 分鐘。`}
                </p>
              )}

              <section aria-labelledby="mr-subjects" className="border-t border-line py-6">
                <h3 id="mr-subjects" className="mb-3 text-base font-medium text-ink">
                  {en ? 'By subject' : '按科目'}
                </h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-ink-muted">
                      <th scope="col" className="py-2 pr-2 font-medium">{en ? 'Subject' : '科目'}</th>
                      <th scope="col" className="py-2 pr-2 text-right font-medium">{en ? 'Sessions' : '節數'}</th>
                      <th scope="col" className="py-2 pr-2 text-right font-medium">{en ? 'Questions' : '題數'}</th>
                      <th scope="col" className="py-2 text-right font-medium">{en ? 'Correct' : '揀中'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.subjects.map((s) => (
                      <tr key={s.subjectId} className="border-b border-line">
                        <th scope="row" className="py-2 pr-2 text-left font-normal text-ink">{s.subjectName}</th>
                        <td className="py-2 pr-2 text-right tabular-nums text-ink-soft">{s.sessions}</td>
                        <td className="py-2 pr-2 text-right tabular-nums text-ink-soft">{s.questions.toLocaleString('en-HK')}</td>
                        <td className="py-2 text-right tabular-nums text-ink-soft">{pct(s.accuracy)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              {(report.steadyTopics.length > 0 || report.revisitTopics.length > 0) && (
                <section aria-labelledby="mr-topics" className="border-t border-line py-6">
                  <h3 id="mr-topics" className="mb-3 text-base font-medium text-ink">
                    {en ? 'Topics' : '課題'}
                  </h3>
                  {report.steadyTopics.length > 0 && (
                    <>
                      <h4 className="text-sm font-medium text-ink-soft">{en ? 'Steady so far' : '暫時較穩'}</h4>
                      <ul className="mb-4 mt-1 space-y-1 text-sm text-ink-soft">
                        {report.steadyTopics.map((t) => (
                          <li key={t.topic}>{t.topic} · {t.correct}/{t.total}（{pct(t.accuracy)}）</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {report.revisitTopics.length > 0 && (
                    <>
                      <h4 className="text-sm font-medium text-ink-soft">{en ? 'Worth revisiting' : '值得再練'}</h4>
                      <ul className="mt-1 space-y-1 text-sm text-ink-soft">
                        {report.revisitTopics.map((t) => (
                          <li key={t.topic}>{t.topic} · {t.correct}/{t.total}（{pct(t.accuracy)}）</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                    {en
                      ? 'Topics need at least 5 questions in the month to appear here. Small numbers move a lot; treat this as a conversation starter, not a verdict.'
                      : '課題要喺嗰個月做夠最少 5 題先會出現。題數少時比例郁得好勁，呢度只係傾偈嘅起點，唔係結論。'}
                  </p>
                </section>
              )}
            </>
          )}

          {/* Peak-End：報告結尾講一句人話，唔用假進度、唔同人比較。 */}
          {report.sessions > 0 && (
            <p className="border-t border-line py-5 text-sm leading-relaxed text-ink-soft">
              {en
                ? 'That is this month, as it was. Every session above really happened, and the next one starts from here.'
                : '呢個月就係咁，照實記錄。上面每一節都真係發生過，下一節由呢度開始。'}
            </p>
          )}
          <footer className="border-t border-line pt-4 text-xs leading-relaxed text-ink-muted">
            <p>
              {en
                ? 'This report covers practice records on this device and records synced to the signed-in account. It is not a grade prediction, and it never compares your child with other students. Questions are original practice items, not HKEAA papers. '
                : '呢份報告只涵蓋呢部裝置同已同步到登入帳戶嘅練習紀錄。佢唔係成績預測，亦永遠唔會同其他學生比較。題目係原創練習題，唔係考評局試卷。'}
              <Link href="/guardians" className="font-medium text-accent-strong underline underline-offset-2">
                {en ? 'Parents and guardians guide' : '家長指南'}
              </Link>
              {` · ${SITE_HOST}`}
            </p>
          </footer>
        </article>
      )}
    </div>
  )
}
