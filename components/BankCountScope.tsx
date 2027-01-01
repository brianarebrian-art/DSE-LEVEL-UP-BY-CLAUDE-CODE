'use client'
import { useLocale } from '@/lib/i18n'
import type { LiveBankCounts } from '@/lib/counts/model'
export default function BankCountScope({ counts }: { counts: LiveBankCounts }) {
  const { locale } = useLocale(); const en = locale === 'en'
  const topics = Object.values(counts.subjects).reduce((n, s) => n + Object.values(s.topics).filter((t) => t.total > 0).length, 0)
  const when = new Intl.DateTimeFormat(en ? 'en-HK' : 'zh-HK', { timeZone: 'Asia/Hong_Kong', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(counts.fetchedAt))
  return <p className="text-xs leading-relaxed text-ink-muted">{en
    ? `Counted ${when} (Hong Kong time)${counts.stale ? '; latest refresh failed, showing the last successful snapshot' : ''}. Published A-grade questions only, across ${topics} topics with questions: ${counts.total.toLocaleString()} in total = ${counts.mc.toLocaleString()} multiple-choice marked instantly + ${counts.written.toLocaleString()} written self-assessed against a reference answer (never machine-marked). Chinese/English pairs count as one question. Withdrawn, hidden, pending and unpublished questions are not counted.`
    : `統計時間：${when}（香港時間）${counts.stale ? '；最新一次更新失敗，以下為上次成功快照' : ''}。只計已上線 A 級題目，涵蓋 ${topics} 個有題課題：共 ${counts.total.toLocaleString()} 條＝即時批改選擇題 ${counts.mc.toLocaleString()} 條＋對照參考答案自評書寫題 ${counts.written.toLocaleString()} 條（機器永不批改）。中英配對計一題；已收起、隱藏、待核、未上線題目不計入。`}</p>
}
