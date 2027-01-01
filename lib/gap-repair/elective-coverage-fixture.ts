// Elective-path coverage fixture. Not a live-bank audit.
// A path with zero coverage stays zero. Unknown stays unknown.
// Does not import HKEAA-derived paper-format files.

export interface ElectivePathCoverage {
  path_id: string
  coverage_count: number | null
  source: string
  verified_at: string
}

const SOURCE = 'fixture-gap-repair-20261230'
const VERIFIED_AT = '2026-12-30'

/** Fixture counts keyed by elective unit id. Missing key = unknown. Zero is stored as zero. */
const COUNTS: Record<string, number | null> = {
  buddhism: 0,
  christianity: 0,
  'astronomy-and-space-science': 0,
  'atomic-world': 0,
  'energy-and-use-of-energy': 0,
  'medical-physics': 0,
}

export function electivePathCoverage(pathId: string): ElectivePathCoverage {
  return {
    path_id: pathId,
    coverage_count: pathId in COUNTS ? COUNTS[pathId] : 0,
    source: SOURCE,
    verified_at: VERIFIED_AT,
  }
}

export function coverageCountLabel(count: number | null, en: boolean): string {
  if (count === null) return en ? 'Coverage: unknown' : '覆蓋：未知'
  if (count === 0) return en ? 'Coverage: 0' : '覆蓋：0'
  return en ? `Coverage: ${count}` : `覆蓋：${count}`
}
