import 'server-only'
import { aggregateCountGroups } from './model'

/** Query a single count-only SQL snapshot, never download question rows. */
export async function readLiveBankCounts() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('bank_counts_unavailable')
  const result = await fetch(`${url.replace(/\/+$/, '')}/rest/v1/rpc/live_bank_count_groups`, {
    method: 'POST', body: '{}', cache: 'no-store', redirect: 'error',
    signal: AbortSignal.timeout(7000),
    headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!result.ok) throw new Error('bank_counts_unavailable')
  return aggregateCountGroups(await result.json())
}
