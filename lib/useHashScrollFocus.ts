'use client'

import { useEffect } from 'react'

// 錨點捲動＋焦點（A1／A14，2026-12-14 覆審修復）。
//
// 根因：/community-safety 由 next.config.ts permanent redirect 去
// /transparency#student-safety。瀏覽器原生 hash 捲動喺 HTML 到達嗰陣
// 就做咗，但呢頁係 client component：hydration、locale 切換同即時
// 題數（useLiveBankCounts）載入都會改變錨點上面內容嘅高度，版面
// 一移位，學生安全段就跌出視口，睇落好似冇跳過。窄手機尤其明顯，
// 因為上面內容排得更高、移位幅度更大。
//
// 修法：mount 後主動捲去 hash 目標，短時間內重試幾次吸收版面移位；
// 目標加 tabIndex=-1 並 focus（preventScroll），鍵盤同讀屏用戶嘅
// 焦點同視覺位置一致，之後 Tab 由該段開始。用戶一有捲動／觸控／
// 按鍵／指標操作就取消重試，唔同用戶搶捲動。hash 之後再變
// （頁內連結）同樣處理。
// scrollIntoView 會尊重目標嘅 scroll-margin-top（scroll-mt-20），
// 標題唔會俾 fixed 頂欄遮住。
export function useHashScrollFocus() {
  useEffect(() => {
    let cancelled = false
    let timers: ReturnType<typeof setTimeout>[] = []

    const goToHashTarget = () => {
      if (cancelled) return
      const raw = window.location.hash.slice(1)
      if (!raw) return
      let id = raw
      try {
        id = decodeURIComponent(raw)
      } catch {
        // hash 唔係合法 URI 編碼就照用原文搵。
      }
      const el = document.getElementById(id)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      if (el instanceof HTMLElement) {
        if (!el.hasAttribute('tabindex')) el.tabIndex = -1
        el.focus({ preventScroll: true })
      }
    }

    const schedule = () => {
      timers.forEach(clearTimeout)
      timers = [0, 120, 450].map((ms) => setTimeout(goToHashTarget, ms))
    }

    const cancel = () => {
      cancelled = true
      timers.forEach(clearTimeout)
      timers = []
    }

    const onHashChange = () => {
      cancelled = false
      schedule()
    }

    schedule()
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('wheel', cancel, { passive: true })
    window.addEventListener('touchstart', cancel, { passive: true })
    window.addEventListener('keydown', cancel)
    window.addEventListener('pointerdown', cancel)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('keydown', cancel)
      window.removeEventListener('pointerdown', cancel)
    }
  }, [])
}
