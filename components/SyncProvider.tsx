'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useAuthSession } from '@/lib/auth/session'
import {
  snapshotLocal,
  applyLocal,
  markTopicBase,
  mergeSnapshots,
  emptySnapshot,
  getSyncOwner,
  setSyncOwner,
  PROGRESS_EVENT,
  type CloudData,
} from '@/lib/sync'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline'

interface SyncContextValue {
  status: SyncStatus
  /** Bumps on every local change AND after a cloud pull → consumers re-read. */
  version: number
  /** Nielsen H1／H3／H9：同步失敗或離線時，畀用戶主動再試（唔使等 online 事件）。 */
  retry: () => void
  /** 上次成功同步時間（epoch ms）；未同步過係 null。「我的」同步卡顯示。 */
  lastSyncedAt: number | null
  /** 已登入但未同意現行私隱政策版本：同步未開，卡上要講明唔係失敗。 */
  consentPending: boolean
}

const SyncContext = createContext<SyncContextValue>({
  status: 'idle',
  version: 0,
  retry: () => {},
  lastSyncedAt: null,
  consentPending: false,
})

export function useSync(): SyncContextValue {
  return useContext(SyncContext)
}

const AUTH_ENABLED = process.env.NEXT_PUBLIC_AUTH_ENABLED === 'true'
/** 本機記住「今日已經 ping 過」—— 純本機，唔上雲。 */
const SESSION_PING_KEY = 'dse_session_pinged'
const DEBOUNCE_MS = 2500 // 防線 D: cap cloud writes to ~one per burst of activity
const FOREGROUND_PULL_MS = 10_000 // v3.0 F1: min gap between foreground refresh pulls

// Drives cross-device sync for the whole app. Mounted inside SessionProvider so
// useSession() is available. Reads the Auth.js login state; when authenticated it
// pulls + smart-merges the cloud row, then debounce-pushes local changes up.
export default function SyncProvider({ children }: { children: React.ReactNode }) {
  const { user, status: authStatus } = useAuthSession()
  const userId = user?.id ?? null
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null)
  useEffect(() => {
    try {
      const raw = Number(localStorage.getItem('dse_synced_at'))
      if (Number.isFinite(raw) && raw > 0) setLastSyncedAt(raw)
    } catch { /* ignore */ }
  }, [])

  // ── 私隱同意閘（2026-09-09，Phase 2 選項 B）────────────────────────────
  //
  // 同步【只喺用戶同意咗現行政策版本】先至行。唔同意 → 呢個 provider 咩都唔做，
  // 而 localStorage 一個字都冇郁：練習、雷達圖、錯因自診、SEN 設定全部照用。
  // 呢個就係「唔同意唔等於用唔到網站」喺代碼上面嘅落點。
  //
  // 預設 `false` 而唔係 `true` —— 查唔到、網絡差、route 死咗，一律當【未同意】。
  // fail-open 嘅話，一次故障就會令全部人喺冇同意之下上雲，而且冇聲。
  const [consentOk, setConsentOk] = useState(false)

  useEffect(() => {
    if (!AUTH_ENABLED) return
    if (authStatus !== 'authenticated') {
      setConsentOk(false)
      return
    }
    let alive = true
    const check = () => {
      fetch('/api/privacy/consent')
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((j: { consented?: boolean }) => alive && setConsentOk(Boolean(j.consented)))
        .catch(() => alive && setConsentOk(false))
    }
    check()
    // 用戶喺 modal 撳完「同意」即刻開始同步，唔使等下次 reload。
    window.addEventListener('dse:consent-changed', check)
    return () => {
      alive = false
      window.removeEventListener('dse:consent-changed', check)
    }
  }, [authStatus])

  /** 同步嘅唯一前置條件：登入咗 ＋ 同意咗。 */
  const maySync = authStatus === 'authenticated' && consentOk
  const [version, setVersion] = useState(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastPullRef = useRef(0) // throttles the foreground refresh below

  const bump = useCallback(() => setVersion((v) => v + 1), [])

  // Upload the current local snapshot (防線 D/F).
  const push = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('offline')
      return
    }
    setStatus('syncing')
    try {
      // ⚠️ 要把【送出去嗰一份】捉住，唔可以喺 fetch 入面叫 snapshotLocal()
      //    然後成功之後再叫多次 —— 兩次之間學生可能已經做多咗一題，
      //    咁蓋落去嘅基準就會包含一段雲端未收到嘅增量，下次合併會靜靜哋食走佢。
      const sent = snapshotLocal()
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: sent }),
      })
      if (!res.ok) throw new Error(`push ${res.status}`)
      // push 成功＝雲端而家等於 `sent`。基準必須跟住郁，否則下次合併算出嚟嘅
      // 增量會包含雲端【已經有】嘅部分，即係雙計（見 lib/sync.ts markTopicBase）。
      markTopicBase(sent.dse_topic_stats)
      const now = Date.now()
      try { localStorage.setItem('dse_synced_at', String(now)) } catch { /* ignore */ }
      setLastSyncedAt(now)
      setStatus('synced')
    } catch {
      // 防線 F: keep working on local; retry fires on the next 'online' event.
      setStatus('error')
    }
  }, [])

  // Pull cloud → smart-merge → write winner local + push it back (防線 E).
  const pullMerge = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('offline')
      return
    }
    setStatus('syncing')
    try {
      const res = await fetch('/api/progress')
      if (!res.ok) throw new Error(`pull ${res.status}`)
      const cloud = (await res.json()) as CloudData

      // Anti-contamination (防線: 多用戶切換): if this device's local data belongs
      // to a DIFFERENT user, the new user's cloud is the only truth — never let the
      // previous user's leftover local data win the merge or push up to this account.
      const owner = getSyncOwner()
      const foreignLocal = Boolean(owner && userId && owner !== userId)
      const winner = foreignLocal
        ? (cloud.progress ?? emptySnapshot())
        : mergeSnapshots(snapshotLocal(), cloud)

      applyLocal(winner) // write the merged result to localStorage
      if (userId) setSyncOwner(userId) // this device now belongs to the current user
      bump() // 防線 A.2: UI re-renders from the merged data, no manual refresh
      // Converge: push the winner up so both ends match.
      await push()
    } catch {
      setStatus('error')
    }
  }, [bump, push, userId])

  // Debounced push scheduler.
  const schedulePush = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      void push()
    }, DEBOUNCE_MS)
  }, [push])

  // On login: initial pull + merge. On logout: back to idle (local data untouched).
  useEffect(() => {
    if (!AUTH_ENABLED) return
    if (maySync) void pullMerge()
    else if (authStatus === 'unauthenticated') setStatus('idle')
  }, [maySync, authStatus, pullMerge])

  // ── 「今日開過 app」一日一次 ────────────────────────────────────────────
  //
  // 量度目標：【開咗 app 但一題都冇做】嗰批人。佢哋喺 dse_progress 入面
  // 冇任何一節，所以由練習紀錄推唔到 —— 呢個就係「未做題即流失」黑洞。
  //
  // 三件刻意嘅事：
  //  ① 本機先擋一重（SESSION_PING_KEY 記住今日已 ping），所以一日只會出一個
  //     請求。冇呢一重，一個開開閂閂十次嘅學生就會打十次 —— 而個 upsert
  //     本身已經冪等，多打只係白費 Edge Request（憲章 §5 成本死鎖）。
  //  ② `void` ＋ `.catch(() => {})`：呢個係分析，唔係功能。失敗就算，
  //     絕對唔可以令做題流程見到錯誤或者卡住。
  //  ③ 擋完先寫本機標記 —— 寫咗標記先發請求嘅話，請求失敗就等到聽日先再試；
  //     而家係成功先記低，失敗嘅話下次 mount 會再試。
  useEffect(() => {
    if (!AUTH_ENABLED || !maySync) return
    const today = new Date().toISOString().slice(0, 10)
    try {
      if (localStorage.getItem(SESSION_PING_KEY) === today) return
    } catch {
      /* 私密模式讀唔到 —— 照 ping，最多一日多幾個請求 */
    }
    void fetch('/api/sync/session', { method: 'POST', keepalive: true })
      .then(() => {
        try {
          localStorage.setItem(SESSION_PING_KEY, today)
        } catch {
          /* ignore */
        }
      })
      .catch(() => {
        /* 分析用途，失敗唔影響做題 */
      })
  }, [maySync])

  // Local changes → reactive bump + (when logged in) debounced push.
  useEffect(() => {
    if (!AUTH_ENABLED) return
    const onChange = () => {
      bump()
      if (maySync) schedulePush()
    }
    window.addEventListener(PROGRESS_EVENT, onChange)
    // 收藏本機改動（detail.local）同樣排程上傳；雲端合併寫入派普通事件，唔入呢度。
    const onBookmarks = (e: Event) => {
      if ((e as CustomEvent<{ local?: boolean }>).detail?.local) onChange()
    }
    window.addEventListener('dse-bookmarks', onBookmarks)
    return () => {
      window.removeEventListener(PROGRESS_EVENT, onChange)
      window.removeEventListener('dse-bookmarks', onBookmarks)
    }
  }, [maySync, schedulePush, bump])

  // Auto-recover when the network returns (防線 F): re-run a full pull+merge so we
  // BOTH catch up on any cloud changes we missed while offline AND flush local
  // changes that failed to push. (Fixes the earlier gap where reconnect only pushed.)
  useEffect(() => {
    if (!AUTH_ENABLED) return
    const onOnline = () => {
      if (maySync) void pullMerge()
    }
    const onOffline = () => setStatus('offline')
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [maySync, pullMerge])

  // v3.0 F1「多裝置」: refresh when this tab comes back to the foreground, so picking up
  // another device shows its in-progress run without a manual reload. Throttled so a
  // user flicking between tabs can't hammer the route. This replaces the spec's
  // client-side Supabase Realtime, which would need an anon key in the browser + RLS —
  // impossible on Auth.js v5 (no `auth.uid()`) and against the charter's server-only rule.
  useEffect(() => {
    if (!AUTH_ENABLED) return
    const onForeground = () => {
      if (!maySync) return
      if (document.visibilityState !== 'visible') return
      const now = Date.now()
      if (now - lastPullRef.current < FOREGROUND_PULL_MS) return
      lastPullRef.current = now
      void pullMerge()
    }
    document.addEventListener('visibilitychange', onForeground)
    window.addEventListener('focus', onForeground)
    return () => {
      document.removeEventListener('visibilitychange', onForeground)
      window.removeEventListener('focus', onForeground)
    }
  }, [maySync, pullMerge])

  // Clear any pending debounced push on unmount (no dangling setTimeout → no
  // setState-after-unmount). debounceRef is also cleared on every reschedule.
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  // Manual retry for SyncStatus (and any future UI). Same path as reconnect / foreground.
  const retry = useCallback(() => {
    if (!maySync) return
    void pullMerge()
  }, [maySync, pullMerge])

  return (
    <SyncContext.Provider value={{
      status, version, retry, lastSyncedAt,
      consentPending: authStatus === 'authenticated' && !consentOk,
    }}>{children}</SyncContext.Provider>
  )
}
