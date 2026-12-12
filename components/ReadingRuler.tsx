'use client'

import { useCallback, useEffect, useState } from 'react'
import { Ruler } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 2026-07-30 對比度修正：呢兩粒掣係【浮喺頁面之上】，所以底色會同主題底疊合，
// 唔可以寫死深色系。原本開啟態 text-amber-300 落 amber-500/15 淡底，喺淺色主題
// 合成米黃 #FBECD3，只有 1.24:1 —— 即係開咗閱讀尺之後，粒掣自己反而睇唔到。
// 兩態一律改用主題 token。（清晰帶本身嘅遮罩同幼邊框係裝飾層，維持原值。）
//
// 防跳行閱讀尺（Leo/前端 + Emma/UDL — SEN 支援）。開啟後，一條半透明清晰帶
// 跟隨滑鼠/觸控移動，帶外上下輕微調暗，幫助讀寫障礙／專注力弱嘅同學逐行閱讀。
// 高度三段可調；設定存 localStorage。純 overlay（pointer-events-none），不影響作答。

const HEIGHTS = [56, 88, 128]
const KEY = 'dse_reading_ruler'

export default function ReadingRuler() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [on, setOn] = useState(false)
  const [hIdx, setHIdx] = useState(0)
  const [y, setY] = useState(0)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (saved) {
        setOn(!!saved.on)
        setHIdx(Number(saved.hIdx) % HEIGHTS.length || 0)
      }
    } catch { /* ignore */ }
  }, [])

  const persist = useCallback((nextOn: boolean, nextH: number) => {
    try { localStorage.setItem(KEY, JSON.stringify({ on: nextOn, hIdx: nextH })) } catch { /* ignore */ }
    // 廣播畀 A11yPanel（一鍵舒適模式）同步顯示最新開關狀態
    window.dispatchEvent(new Event('dse-a11y'))
  }, [])

  // A11yPanel 嘅「一鍵舒適模式」會直接寫同一個 KEY 再廣播 dse-a11y；
  // 收到就重讀 storage，令呢把尺即時開／關，唔使學生再撳多次
  useEffect(() => {
    const sync = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
        setOn(!!saved?.on)
        if (saved) setHIdx(Number(saved.hIdx) % HEIGHTS.length || 0)
      } catch { /* ignore */ }
    }
    window.addEventListener('dse-a11y', sync)
    return () => window.removeEventListener('dse-a11y', sync)
  }, [])

  useEffect(() => {
    if (!on) return
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setY(e.clientY))
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [on])

  const h = HEIGHTS[hIdx]
  const top = Math.max(0, y - h / 2)

  return (
    <>
      {on && (
        <div className="no-print fixed inset-0 z-40 pointer-events-none" aria-hidden>
          {/* 帶外上下輕微調暗，中間清晰帶以幼邊框標示 */}
          <div className="absolute left-0 right-0 top-0 bg-slate-950/35" style={{ height: top }} />
          <div
            className="absolute left-0 right-0 border-y border-amber-400/40"
            style={{ top, height: h }}
          />
          <div className="absolute left-0 right-0 bottom-0 bg-slate-950/35" style={{ top: top + h }} />
        </div>
      )}

      {/* FIX: [B8] safe-area — iPhone Home Indicator 唔遮擋
          2026-09-30（UX 循環 LOOP 3）：只在閱讀尺開着時顯示，用來調高度或即時關掉。
          關着時不再常駐浮在左下角（375×812 實測會遮住首頁連結及練習頁回饋），
          開關改在無障礙面板（components/A11yPanel.tsx），一鍵舒適模式亦會開。 */}
      {on && (
      <div data-reading-ruler-fab className="fixed floating-bottom floating-left-2 z-50 no-print flex items-center gap-2">
        <button
          onClick={() => { setOn(!on); persist(!on, hIdx) }}
          aria-pressed={on}
          title={en ? 'Reading ruler (focus aid)' : '閱讀尺（防跳行輔助）'}
          className={`flex min-h-12 items-center gap-1.5 text-xs px-3 py-2 rounded-full border transition-colors ${
            on
              ? 'bg-surface-sunken border-gold/50 text-gold'
              : 'bg-surface-raised border-line-strong text-ink-muted hover:text-accent'
          }`}
        >
          <Ruler size={13} /> {en ? 'Ruler' : '閱讀尺'}
        </button>
        {on && (
          <button
            onClick={() => { const n = (hIdx + 1) % HEIGHTS.length; setHIdx(n); persist(on, n) }}
            className="min-h-12 min-w-12 text-xs px-2.5 py-2 rounded-full border bg-surface-raised border-line-strong text-ink-muted hover:text-accent transition-all"
            title={en ? 'Band height' : '調整高度'}
          >
            {['S', 'M', 'L'][hIdx]}
          </button>
        )}
      </div>
      )}
    </>
  )
}
