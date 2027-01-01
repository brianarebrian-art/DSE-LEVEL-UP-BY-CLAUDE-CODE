// 雲端同步（2026-12-20 三批）嘅本機記帳：邊個 key 幾時喺呢部機改過。
//
// 點解獨立一個細檔：寫入端（主題、語言、考試日、草稿……）只需要「蓋個時間戳
// ＋通知 SyncProvider」，唔應該 import 成個 lib/sync.ts（會同 i18n／progress
// 撞循環 import）。呢度零 import，任何 client 檔都入得。
//
// `dse_sync_extra_ts` 純本機記帳，永不上雲（時間戳會隨快照入面每個 key 嘅
// wrapper 一齊上，見 lib/sync.ts）。冇時間戳＝呢部機未改過／舊資料，
// 合併時當最舊，唔會洗走雲端較新嗰份。

export const SYNC_EXTRA_TS_KEY = 'dse_sync_extra_ts'
/** 雲端合併寫入本機之後派呢個事件，各頁重讀自己嗰份。 */
export const CLOUD_EXTRA_EVENT = 'dse:cloud-extra'

export function readSyncExtraTs(): Record<string, number> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(SYNC_EXTRA_TS_KEY)
    if (!raw) return {}
    const o = JSON.parse(raw) as Record<string, unknown>
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

/**
 * 本機改咗一個會同步嘅 key 之後叫：蓋時間戳（合併跟較新嘅依據），
 * 再派 progress-changed 令 SyncProvider debounce 上傳。
 * 唔登入／未同意嗰陣派事件都冇事：SyncProvider 唔會上傳。
 */
export function markSyncExtraChanged(key: string): void {
  if (typeof window === 'undefined') return
  try {
    const ts = readSyncExtraTs()
    ts[key] = Date.now()
    localStorage.setItem(SYNC_EXTRA_TS_KEY, JSON.stringify(ts))
    localStorage.setItem('dse_updated_at', String(Date.now()))
    window.dispatchEvent(new Event('dse:progress-changed'))
  } catch {
    /* 私隱模式寫唔入：本機功能照行，同步下次再算 */
  }
}
