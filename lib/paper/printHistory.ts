import 'server-only'
import { createHash } from 'node:crypto'
import { getServiceSupabase } from '@/utils/supabase/server'
import { hasCurrentPolicyConsent } from '@/lib/privacy/consentServer'
import type { PaperSpec } from './paper'

// 我的列印卷真歷史（2026-12-30 批准）：存完整快照，唔靠 seed 重建，
// 題庫改版後仍搵返同一份。寫入前必須同意現行私隱政策；未同意唔寫，
// 生成照常。讀取只限本人 active 紀錄；他人卷號同不存在一律同一錯誤。

export interface PaperSnapshot {
  items: unknown[]
  itemsKey: unknown[]
  writtenItems: unknown[]
  writtenItemsKey: unknown[]
}

export function snapshotHash(snapshot: PaperSnapshot): string {
  return createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')
}

export function chargeKeyFor(userId: string, specFingerprint: string): string {
  return `build:${userId}:${createHash('sha256').update(specFingerprint).digest('hex')}`
}

/** 扣額前存 pending 快照；扣額成功先 activate。回傳 saved 與否。 */
export async function savePendingHistory(args: {
  userId: string
  code: string
  spec: PaperSpec
  snapshot: PaperSnapshot
  chargeKey: string
  questionIds: string[]
  optionOrders: number[][]
}): Promise<{ saved: boolean; reason?: 'consent' | 'error' }> {
  const supabase = getServiceSupabase()
  let consented = false
  try {
    consented = await hasCurrentPolicyConsent(supabase, args.userId)
  } catch {
    return { saved: false, reason: 'error' }
  }
  if (!consented) return { saved: false, reason: 'consent' }
  const { error } = await supabase.from('print_paper_history').upsert(
    {
      user_id: args.userId,
      paper_code: args.code,
      spec: args.spec,
      snapshot: args.snapshot,
      question_ids: args.questionIds,
      option_orders: args.optionOrders,
      content_hash: snapshotHash(args.snapshot),
      charge_key: args.chargeKey,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,charge_key', ignoreDuplicates: true },
  )
  if (error) return { saved: false, reason: 'error' }
  return { saved: true }
}

export async function activateHistory(userId: string, chargeKey: string): Promise<boolean> {
  const { error } = await getServiceSupabase()
    .from('print_paper_history')
    .update({ status: 'active', updated_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('charge_key', chargeKey)
    .in('status', ['pending', 'active'])
  return !error
}

export interface HistoryEntry {
  code: string
  spec: PaperSpec
  createdAt: string
}

export async function listHistory(userId: string): Promise<HistoryEntry[]> {
  const { data, error } = await getServiceSupabase()
    .from('print_paper_history')
    .select('paper_code,spec,created_at')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(`print_history_list:${error.code ?? 'unknown'}`)
  return (data ?? []).map((r) => ({
    code: r.paper_code as string,
    spec: r.spec as PaperSpec,
    createdAt: r.created_at as string,
  }))
}

/** 本人 active 快照；唔係本人／已刪／不存在一律 null，唔洩漏存在與否。 */
export async function getHistorySnapshot(
  userId: string,
  code: string,
): Promise<{ spec: PaperSpec; snapshot: PaperSnapshot; optionOrders: unknown } | null> {
  const { data, error } = await getServiceSupabase()
    .from('print_paper_history')
    .select('spec,snapshot,option_orders')
    .eq('user_id', userId)
    .eq('paper_code', code)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`print_history_get:${error.code ?? 'unknown'}`)
  if (!data) return null
  return {
    spec: data.spec as PaperSpec,
    snapshot: data.snapshot as PaperSnapshot,
    // 舊快照解析字母係儲存次序，讀取時靠 option_orders 補重寫。
    optionOrders: data.option_orders as unknown,
  }
}

export async function deleteHistory(userId: string, code: string): Promise<boolean> {
  const { data, error } = await getServiceSupabase()
    .from('print_paper_history')
    .update({ status: 'deleted', deleted_at: new Date().toISOString(), snapshot: { items: [], itemsKey: [], writtenItems: [], writtenItemsKey: [] } })
    .eq('user_id', userId)
    .eq('paper_code', code)
    .eq('status', 'active')
    .select('id')
  if (error) throw new Error(`print_history_delete:${error.code ?? 'unknown'}`)
  return (data?.length ?? 0) > 0
}
