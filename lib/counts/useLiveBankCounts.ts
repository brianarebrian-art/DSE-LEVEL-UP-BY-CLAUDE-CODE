'use client'
import { useSyncExternalStore } from 'react'
import type { LiveBankCounts } from './model'

// All count labels on the page share one fetch and one metadata-only subscription.
let current: LiveBankCounts | null = null
const listeners = new Set<() => void>()
let stop: (() => void) | undefined
function publish(next: LiveBankCounts | null) {
  if (current === next) return
  current = next
  for (const notify of listeners) notify()
}
const snapshot = () => current
const unknown = () => null

function start() {
  let active = true, generation = 0, fetching = false, connected = false
  let lastReadAt = 0
  let request: AbortController | undefined
  let removeChannel: (() => void) | undefined
  const visible = () => document.visibilityState !== 'hidden' && navigator.onLine !== false
  async function read() {
    if (!active || fetching || !visible()) return
    fetching = true
    lastReadAt = Date.now()
    const ticket = generation, ctrl = new AbortController()
    request = ctrl
    // 冷啟動題量聚合可達 ~12 秒；9 秒逾時會令課題列成段空白（中文科實測症狀）。
    const timeout = window.setTimeout(() => ctrl.abort(), 30000)
    try {
      const r = await fetch('/api/bank-counts', { cache: 'no-store', signal: ctrl.signal })
      if (!r.ok) throw new Error('unavailable')
      const data: LiveBankCounts = await r.json()
      if (!Number.isSafeInteger(data.total) || data.total < 0 || !data.subjects || Array.isArray(data.subjects) || typeof data.subjects !== 'object') throw new Error('invalid')
      if (active && ticket === generation && visible()) publish(data)
    } catch {
      if (active && ticket === generation) publish(null)
    } finally {
      window.clearTimeout(timeout)
      fetching = false
      if (active && ticket !== generation) void read()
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
  // Lost notifications need not disconnect the socket. Recheck even when subscribed;
  // unavailable readings and disconnected clients retry at the faster cadence.
  const timer = window.setInterval(() => {
    if (!connected || current === null || Date.now() - lastReadAt >= 60_000) void read()
  }, 10_000)
  // Reconcile on subscribe (closes the initial read/subscribe race) and on rejoin.
  void import('@/lib/auth/supabase-browser').then(({ getSupabaseBrowser }) => {
    if (!active) return
    const db = getSupabaseBrowser()
    const ch = db.channel('bank-count-signal').on('postgres_changes',
      { schema: 'public', table: 'bank_count_signal', event: 'UPDATE' }, invalidate)
    removeChannel = () => { void db.removeChannel(ch) }
    ch.subscribe(status => {
      if (!active) return
      connected = status === 'SUBSCRIBED'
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
    publish(null)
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
