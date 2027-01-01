'use client'
import { useSyncExternalStore } from 'react'
import type { LiveBankCounts } from './model'

// All count labels on the page share one fetch and one metadata-only subscription.
let current: LiveBankCounts | null = null
let lastSuccessAt = 0
const listeners = new Set<() => void>()
let stop: (() => void) | undefined
function publish(next: LiveBankCounts | null) {
  if (current === next) return
  current = next
  for (const notify of listeners) notify()
}
const snapshot = () => current
const unknown = () => null

// Egress 減量（2026-12-18）：成功攞到題數之後，5 分鐘內唔再重攞——
// focus／visibility／realtime 觸發都只係排隊等夠鐘，唔即刻打接口。
// 首次載入同未成功過嘅重試唔受影響（重試最短間隔 30 秒，唔好狂打）。
const MIN_REFETCH_MS = 300_000
const RETRY_MIN_MS = 30_000

function start() {
  let active = true, generation = 0, fetching = false
  let lastReadAt = 0
  let request: AbortController | undefined
  let removeChannel: (() => void) | undefined
  const visible = () => document.visibilityState !== 'hidden' && navigator.onLine !== false
  async function read() {
    if (!active || fetching || !visible()) return
    const now = Date.now()
    if (current !== null && now - lastSuccessAt < MIN_REFETCH_MS) return
    if (current === null && lastReadAt !== 0 && now - lastReadAt < RETRY_MIN_MS) return
    fetching = true
    lastReadAt = now
    const ticket = generation, ctrl = new AbortController()
    request = ctrl
    // 冷啟動題量聚合可達 ~12 秒；9 秒逾時會令課題列成段空白（中文科實測症狀）。
    const timeout = window.setTimeout(() => ctrl.abort(), 30000)
    try {
      const r = await fetch('/api/bank-counts', { signal: ctrl.signal })
      if (!r.ok) throw new Error('unavailable')
      const data: LiveBankCounts = await r.json()
      if (!Number.isSafeInteger(data.total) || data.total < 0 || !data.subjects || Array.isArray(data.subjects) || typeof data.subjects !== 'object' || typeof data.fetchedAt !== 'string') throw new Error('invalid')
      if (active && ticket === generation && visible()) {
        lastSuccessAt = Date.now()
        publish(data)
      }
    } catch {
      // 重攞失敗唔清走已有題數：清走會令全頁即刻變「題數未知」，
      // 同另一頁啱啱顯示嘅數對唔上。保留上次成功快照，定時器會再試；
      // 由未成功過（current=null）先至維持載入中狀態。
    } finally {
      window.clearTimeout(timeout)
      fetching = false
      if (active && ticket !== generation) {
        // 呢次結果俾新觸發作廢咗，唔好俾重試間隔擋住即刻重攞。
        lastReadAt = 0
        void read()
      }
    }
  }
  function invalidate() {
    if (!active) return
    ++generation
    // 唔好 publish(null)：focus／pageshow／realtime 觸發時將已有題數清走，
    // 課題列會即刻變空白（似「冇課題練習／0 題」），要等重攞先返嚟。
    // 保留舊數顯示，重攞成功先更新；首次載入（current=null）照舊顯示載入中。
    if (visible()) void read()
    else request?.abort()
  }
  document.addEventListener('visibilitychange', invalidate)
  const events = ['focus', 'pageshow', 'online', 'offline'] as const
  for (const name of events) window.addEventListener(name, invalidate)
  // 定時檢查夠唔夠 5 分鐘重攞；未成功過就按重試間隔再試。
  // read() 入面有最短間隔守衛，呢度密啲檢查都唔會狂打接口。
  const timer = window.setInterval(() => { void read() }, 30_000)
  // Reconcile on subscribe (closes the initial read/subscribe race) and on rejoin.
  void import('@/lib/auth/supabase-browser').then(({ getSupabaseBrowser }) => {
    if (!active) return
    const db = getSupabaseBrowser()
    const ch = db.channel('bank-count-signal').on('postgres_changes',
      { schema: 'public', table: 'bank_count_signal', event: 'UPDATE' }, invalidate)
    removeChannel = () => { void db.removeChannel(ch) }
    ch.subscribe(status => {
      if (!active) return
      void status
      invalidate()
    })
  }).catch(() => { /* Anonymous realtime unavailable: read on foreground + fallback timer. */ })
  void read()
  return () => {
    active = false
    request?.abort()
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', invalidate)
    for (const name of events) window.removeEventListener(name, invalidate)
    removeChannel?.()
    // 唔 publish(null)：最後一個訂閱者卸載（例如 /notes 轉去 /subjects）
    // 唔代表題數變未知。保留 module 層上次成功快照，下一頁即刻用同一組數
    // 顯示（兩頁唔會一時一樣），同時 start() 會即刻重攞，成功先更新。
  }
}
function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) stop = start()
  return () => {
    listeners.delete(listener)
    if (!listeners.size) { stop?.(); stop = undefined }
  }
}
export function useLiveBankCounts(): LiveBankCounts | null {
  return useSyncExternalStore(subscribe, snapshot, unknown)
}
