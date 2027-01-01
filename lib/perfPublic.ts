// D14 效能公開數據（2026-12-16）：實驗室量度 p75，唔係真實用戶 field data。
// 量度方法同 scripts/perf-p75.mjs 一致：手機視口 390x844、冷快取、
// 網絡節流 4Mbps/40ms、CPU 4 倍節流、首頁重新載入 8 次取 p75。
// 真實用戶 Web Vitals 由 Vercel Speed Insights 收集（只喺正式部署），
// 但嗰邊嘅 p75 冇公開接口，唔可以喺度扮 field data。
// 更新數字必須重跑 scripts/perf-p75.mjs 並同步改 measuredOn。
import { SITE_ORIGIN } from './site'

export const PERF_PUBLIC = {
  measuredOn: '2026-12-16',
  page: `${SITE_ORIGIN}/`,
  runs: 8,
  lcpMs: 3308,
  fcpMs: 3308,
  ttfbMs: 564,
  cls: 0.592,
  transferBytes: 3442856,
  requests: 71,
  // 目標（Core Web Vitals 良好門檻，p75）：LCP ≤2.5s、CLS ≤0.1。
  // INP 要真互動先量到，實驗室唔扮有數。
  targets: { lcpMs: 2500, cls: 0.1 },
} as const
