// 引流歸因（2026-12-16）：只保留白名單 UTM，唔存個人資料、唔加 cookie。
// Vercel Web Analytics 會喺 pageview 同 custom event 帶 utm_* 維度（Pro），
// 所以 CTA 要將入站 UTM 帶去練習頁，先分得到邊個渠道真係帶到練習開始。
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const

export function cleanUtm(value: string | null): string | null {
  if (!value) return null
  const cleaned = value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 64)
  return cleaned || null
}

export function attributionParams(search: string): URLSearchParams {
  const incoming = new URLSearchParams(search)
  const out = new URLSearchParams()
  for (const key of UTM_KEYS) {
    const value = cleanUtm(incoming.get(key))
    if (value) out.set(key, value)
  }
  return out
}

/** 將入站 UTM 附加到站內連結；已有同名參數唔覆寫，外部連結唔郁。 */
export function withAttribution(href: string, search: string): string {
  if (!href.startsWith('/')) return href
  const params = attributionParams(search)
  if ([...params.keys()].length === 0) return href
  const url = new URL(href, 'https://www.dselevelup.com')
  for (const [key, value] of params) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value)
  }
  return `${url.pathname}${url.search}${url.hash}`
}

export function currentSearch(): string {
  return typeof window === 'undefined' ? '' : window.location.search
}

type VaFn = (command: string, payload?: Record<string, unknown>) => void

/** 總數事件：只送事件名同白名單分類，唔送帳戶、電郵或題目內容。 */
export function trackAggregateEvent(name: string, data: Record<string, string> = {}): void {
  if (typeof window === 'undefined') return
  const w = window as typeof window & { va?: VaFn; vaq?: unknown[] }
  if (typeof w.va !== 'function') {
    w.va = (...args: unknown[]) => { (w.vaq = w.vaq || []).push(args) }
  }
  const safe: Record<string, string> = {}
  for (const [key, value] of Object.entries(data)) {
    const cleaned = cleanUtm(value)
    if (cleaned) safe[key] = cleaned
  }
  w.va('event', { name, data: safe })
}

export const BIO_LINKS = {
  threads: 'https://www.dselevelup.com/start?utm_source=threads&utm_medium=bio&utm_campaign=free_practice',
  instagram: 'https://www.dselevelup.com/start?utm_source=instagram&utm_medium=bio&utm_campaign=free_practice',
  share: 'https://www.dselevelup.com/start?utm_source=share&utm_medium=referral&utm_campaign=free_practice',
} as const
