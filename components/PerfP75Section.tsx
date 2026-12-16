'use client'

import { useLocale } from '@/lib/i18n'
import { PERF_PUBLIC } from '@/lib/perfPublic'

// D14（2026-12-16）：公開效能 p75。實驗室數據照實標明，唔扮真實用戶數據；
// 目標同量度方法一齊出，學生／家長查得到、重跑得到（scripts/perf-p75.mjs）。
export default function PerfP75Section() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const p = PERF_PUBLIC
  const sec = (ms: number) => `${(ms / 1000).toFixed(2)}s`
  const kb = (b: number) => `${Math.round(b / 1024).toLocaleString('en-HK')} KB`
  const rows = [
    { label: en ? 'Largest contentful paint (LCP), p75' : '最大內容繪製（LCP），p75', value: sec(p.lcpMs), target: `≤ ${sec(p.targets.lcpMs)}`, ok: p.lcpMs <= p.targets.lcpMs },
    { label: en ? 'First contentful paint (FCP), p75' : '首次內容繪製（FCP），p75', value: sec(p.fcpMs), target: '—', ok: true },
    { label: en ? 'Time to first byte (TTFB), p75' : '首字節時間（TTFB），p75', value: sec(p.ttfbMs), target: '—', ok: true },
    { label: en ? 'Cumulative layout shift (CLS), p75' : '累積版面位移（CLS），p75', value: p.cls.toFixed(3), target: `≤ ${p.targets.cls}`, ok: p.cls <= p.targets.cls },
    { label: en ? 'Transferred on first load, p75' : '首次載入傳輸量，p75', value: kb(p.transferBytes), target: '—', ok: true },
    { label: en ? 'Requests on first load, p75' : '首次載入請求數，p75', value: String(p.requests), target: '—', ok: true },
  ]
  return (
    <section aria-labelledby="performance" className="border-t border-line pt-8 mt-12">
      <h2 id="performance" className="text-xl font-medium text-ink mb-3">
        {en ? 'Performance, published' : '效能，公開數字'}
      </h2>
      <p className="text-sm text-ink-soft leading-relaxed mb-4">
        {en
          ? `Measured ${p.measuredOn} on the homepage: ${p.runs} cold loads in a phone-sized browser (390×844), network throttled to 4 Mbps / 40 ms, CPU throttled 4×. Figures are the 75th percentile (p75) of those runs. This is lab data, not real-user field data: real-user Web Vitals are collected by Vercel Speed Insights in production, but that p75 has no public feed, so we publish the reproducible lab numbers instead of inventing field figures. Interaction delay (INP) needs real taps, so no lab number is shown for it.`
          : `${p.measuredOn} 量度首頁：手機尺寸瀏覽器（390×844）冷快取載入 ${p.runs} 次，網絡節流 4 Mbps／40 ms，CPU 節流 4 倍。數字係嗰 ${p.runs} 次嘅第 75 百分位（p75）。呢啲係實驗室數據，唔係真實用戶數據：真實用戶 Web Vitals 由正式部署嘅 Vercel Speed Insights 收集，但嗰個 p75 冇公開接口，所以我哋公開可以重跑核實嘅實驗室數字，唔作 field 數字。互動延遲（INP）要真人撳先量到，實驗室唔出數。`}
      </p>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-ink-muted">
            <th scope="col" className="py-2 pr-2 font-medium">{en ? 'Metric' : '指標'}</th>
            <th scope="col" className="py-2 pr-2 text-right font-medium">p75</th>
            <th scope="col" className="py-2 text-right font-medium">{en ? 'Target' : '目標'}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-b border-line">
              <th scope="row" className="py-2 pr-2 text-left font-normal text-ink-soft">{r.label}</th>
              <td className="py-2 pr-2 text-right tabular-nums text-ink">{r.value}</td>
              <td className="py-2 text-right tabular-nums text-ink-muted">
                {r.target}
                {r.target !== '—' && (
                  <span className="sr-only">{r.ok ? (en ? ' (met)' : '（達標）') : (en ? ' (not met yet)' : '（未達標）')}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-ink-muted leading-relaxed mt-3">
        {en
          ? 'Targets are the Core Web Vitals “good” thresholds at p75. If a figure misses its target, it stays published as measured until a re-measurement replaces it.'
          : '目標係 Core Web Vitals「良好」門檻（p75）。邊個數字未達標，就照量度結果公開，直到重跑量度取代為止。'}
      </p>
    </section>
  )
}
