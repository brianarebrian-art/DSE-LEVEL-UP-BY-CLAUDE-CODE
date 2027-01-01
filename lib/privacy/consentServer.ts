// Server 端同意核實，/api/progress 用。
//
// Client 同意閘（SyncProvider）只係唔主動同步；改過嘅 client 可以繞過佢
// 直接打 /api/progress。所以 server 每次讀寫進度之前，要自己查一次
// privacy_consents，確認呢個 user 同意咗現行 POLICY_VERSION。
//
// 沿用 /api/privacy/consent 嘅儲存同查詢方式：同一張表、同一 user_id key
// （getSyncUserId）、select policy_version、eq user_id、maybeSingle。
// 只查本人一行，唔全表掃。
//
// Fail-closed：冇紀錄、版本舊、查詢出錯，一律唔當同意。查詢出錯會 throw，
// 由 caller 轉成 403。唔可以 fail-open，資料庫一撻著唔可以變成
// 全部人靜靜哋當簽咗。

import type { SupabaseClient } from '@supabase/supabase-js'
import { POLICY_VERSION } from './consent'

export async function hasCurrentPolicyConsent(
  supabase: Pick<SupabaseClient, 'from'>,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('privacy_consents')
    .select('policy_version')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return data?.policy_version === POLICY_VERSION
}
