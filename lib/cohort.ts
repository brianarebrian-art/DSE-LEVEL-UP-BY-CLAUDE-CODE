// Cohort 量度純邏輯（方案 B 預覽，2026-12-22）。
//
// 只處理日期、雜湊鍵同聚合率。唔處理答案、成績、電郵、IP 或裝置。
// cohort_key 係 HMAC-SHA256(user_id, server secret)。佢仍然係個人資料：
// server 有 secret 就重算得到，所以刪帳號同保留期刪除照樣要做。
import { createHmac } from 'node:crypto'

export const COHORT_RETENTION_DAYS = 30
export const COHORT_RETURN_WINDOW_DAYS = 7
export const MIN_SAMPLE = 30

/** 香港日界日期，YYYY-MM-DD。 */
export function hongKongDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

/** 加鹽雜湊鍵。secret 未設或太短就回 null，caller 必須 fail-closed 唔寫 cohort。 */
export function cohortKey(userId: string, secret: string | undefined): string | null {
  if (!userId || !secret || secret.length < 32) return null
  return createHmac('sha256', secret).update(`dse-cohort-v1:${userId}`).digest('hex')
}

function dayMs(day: string): number {
  const [y, m, d] = day.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

export function addDays(day: string, days: number): string {
  return new Date(dayMs(day) + days * 86_400_000).toISOString().slice(0, 10)
}

/** 回訪窗口：第 1 至第 7 日，兩端都計；同一日唔計。 */
export function isReturnDay(firstCompletedDay: string, activityDay: string): boolean {
  const diff = Math.round((dayMs(activityDay) - dayMs(firstCompletedDay)) / 86_400_000)
  return diff >= 1 && diff <= COHORT_RETURN_WINDOW_DAYS
}

/** 未滿 7 日觀察期唔入分母。 */
export function cohortMatured(firstCompletedDay: string, today: string): boolean {
  return dayMs(today) >= dayMs(addDays(firstCompletedDay, COHORT_RETURN_WINDOW_DAYS))
}

export interface Rate {
  numerator: number
  denominator: number
  percent: number | null
  sampleEnough: boolean
  label: string
}

export function rate(numerator: number, denominator: number): Rate {
  const percent = denominator > 0 ? Math.round((numerator / denominator) * 1000) / 10 : null
  const sampleEnough = denominator >= MIN_SAMPLE
  return {
    numerator,
    denominator,
    percent,
    sampleEnough,
    label:
      percent === null
        ? `${numerator}/${denominator}（未有分母）`
        : `${numerator}/${denominator} = ${percent}%${sampleEnough ? '' : '（樣本不足，只作參考）'}`,
  }
}

export interface CohortRow {
  first_started_day: string | null
  first_completed_day: string | null
  returned_within_7d: boolean
}

/** 只出聚合。caller 唔可以將原始行印出報告。 */
export function cohortAggregate(rows: CohortRow[], today: string) {
  const startedPeople = rows.filter((r) => r.first_started_day).length
  const completedPeople = rows.filter((r) => r.first_completed_day).length
  const matured = rows.filter(
    (r) => r.first_completed_day && cohortMatured(r.first_completed_day, today),
  )
  const returned = matured.filter((r) => r.returned_within_7d).length
  return {
    startedPeople,
    completedPeople,
    personCompletionRate: rate(completedPeople, startedPeople),
    maturedCohort: matured.length,
    returnedWithin7d: returned,
    returnRate: rate(returned, matured.length),
  }
}
