// cohort-weekly.mts —— 每週 cohort 聚合報告（預覽，唯讀）
// 用法：npm run analytics:cohort -- --start 2026-12-23 --end 2026-12-29
// 只叫 cohort_weekly_aggregate RPC，唔拉個人行，唔印 cohort_key。
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { hongKongDay, rate } from '../../lib/cohort.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const args = process.argv.slice(2)
const arg = (name: string) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const today = hongKongDay(new Date())
const end = arg('--end') ?? today
const start = arg('--start') ?? end

const envFile = join(ROOT, '.env.local')
const fileEnv = existsSync(envFile)
  ? Object.fromEntries(
      readFileSync(envFile, 'utf8')
        .split('\n')
        .filter((l) => l.includes('=') && !l.trim().startsWith('#'))
        .map((l) => {
          const i = l.indexOf('=')
          return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, '')]
        }),
    )
  : {}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? fileEnv.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? fileEnv.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('缺 NEXT_PUBLIC_SUPABASE_URL 或 SUPABASE_SERVICE_ROLE_KEY，唔執行。')
  process.exit(1)
}

const res = await fetch(`${url}/rest/v1/rpc/cohort_weekly_aggregate`, {
  method: 'POST',
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'content-type': 'application/json',
  },
  body: JSON.stringify({ p_week_start: start, p_week_end: end, p_today: today }),
})
if (!res.ok) {
  console.error(`聚合查詢失敗：HTTP ${res.status}（migration 未套用時會係咁，唔好當零）`)
  process.exit(1)
}
const a = (await res.json()) as Record<string, number>
console.log(`Cohort 每週聚合 ${start} 至 ${end}（香港日期，今日 ${today}）`)
console.log(`完整練習 session 完成率：${rate(a.full_completed_sessions, a.full_started_sessions).label}`)
console.log(`只做 1 題：開始 ${a.just_one_started_sessions}，完成 ${a.just_one_completed_sessions}（唔入完整完成率）`)
console.log(`人數版完成率：${rate(a.completed_people, a.started_people).label}`)
console.log(`首次完成後 7 日回訪率：${rate(a.returned_within_7d, a.matured_cohort).label}（未滿 7 日唔入分母）`)
