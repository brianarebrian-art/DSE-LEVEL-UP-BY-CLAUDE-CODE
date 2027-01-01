'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { WifiOff, RefreshCw, X } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 站內離線提示（2026-12-12 audit-fix worker C）。
// 背景：public/sw.js 嘅離線頁只喺「未快取頁面 + 離線層已開」先出現；
// 已經開住嘅頁面中途斷網，之前冇任何站內提示，學生只會見到載入失敗。
// 呢個 banner 聽 online／offline 事件：斷網即出中文（跟介面語言）提示＋
// 「再試一次」；網絡返嚟自動收起並短暫講返已連線。
// 唔掂 SW 登記／快取，唔改 NEXT_PUBLIC_SW_OFFLINE 開關 —— PWA 行為不變。
// 位置：頂部置中（唔貼底，避免遮練習頁 sticky「下一題」同底部導航）。
export default function OfflineBanner() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [offline, setOffline] = useState(false)
  const [backOnline, setBackOnline] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const goOffline = () => {
      setOffline(true)
      setBackOnline(false)
      setDismissed(false)
    }
    const goOnline = () => {
      setOffline(false)
      setBackOnline(true)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setBackOnline(false), 4000)
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) goOffline()
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const retry = useCallback(() => {
    // 仲係離線就唔好 reload（reload 只會再失敗一次）；等 online 事件。
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return
    window.location.reload()
  }, [])

  if (backOnline && !offline) {
    return (
      <div
        role="status"
        className="no-print fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] mx-auto max-w-md rounded-2xl border border-line-strong bg-surface-raised px-4 py-3 text-sm text-ink shadow-lg"
      >
        {en ? 'Back online.' : '網絡返嚟喇，可以繼續。'}
      </div>
    )
  }
  if (!offline || dismissed) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[60] mx-auto max-w-md rounded-2xl border border-line-strong bg-surface-raised px-4 py-3 shadow-lg"
    >
      <div className="flex items-start gap-3">
        <WifiOff size={18} aria-hidden className="mt-0.5 shrink-0 text-gold" />
        <div className="reading-pretty min-w-0 flex-1 text-sm leading-relaxed text-ink-soft">
          <p className="font-medium text-ink">{en ? 'You are offline.' : '你而家冇網絡。'}</p>
          <p>
            {en
              ? 'Pages and subjects you opened before may still work. New questions need a connection — your progress on this device is kept.'
              : '之前開過嘅頁面同科目可能仲用到；新題目要等有網絡先載入到。你喺呢部機嘅進度會保留。'}
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-2 inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-accent/40 bg-surface-sunken px-3 text-sm font-medium text-accent focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RefreshCw size={14} aria-hidden />
            {en ? 'Retry' : '再試一次'}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={en ? 'Dismiss offline notice' : '收起離線提示'}
          className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-xl text-ink-muted focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <X size={16} aria-hidden />
        </button>
      </div>
    </div>
  )
}
