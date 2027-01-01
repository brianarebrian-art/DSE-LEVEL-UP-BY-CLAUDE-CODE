// Extra time for timers. Function language only. Local preference, not a cloud key.

export const EXTRA_TIME_KEY = 'dse_extra_time_factor'

export const EXTRA_TIME_FACTORS = [1, 1.25, 1.5, 2] as const

export type ExtraTimeFactor = (typeof EXTRA_TIME_FACTORS)[number]

export function parseExtraTimeFactor(raw: string | null | undefined): ExtraTimeFactor {
  const n = Number(raw)
  return (EXTRA_TIME_FACTORS as readonly number[]).includes(n) ? (n as ExtraTimeFactor) : 1
}

export function readExtraTimeFactor(): ExtraTimeFactor {
  try {
    return parseExtraTimeFactor(localStorage.getItem(EXTRA_TIME_KEY))
  } catch {
    return 1
  }
}

export function writeExtraTimeFactor(factor: ExtraTimeFactor): void {
  try {
    localStorage.setItem(EXTRA_TIME_KEY, String(factor))
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
}

export function applyExtraTime(seconds: number, factor: ExtraTimeFactor = 1): number {
  if (!Number.isFinite(seconds) || seconds < 0) return 0
  return Math.round(seconds * factor)
}

export function extraTimeLabel(factor: ExtraTimeFactor, en: boolean): string {
  if (factor === 1) return en ? 'Standard time' : '標準時間'
  const pct = Math.round((factor - 1) * 100)
  return en ? `Extra time ${pct}%` : `額外時間 ${pct}%`
}
