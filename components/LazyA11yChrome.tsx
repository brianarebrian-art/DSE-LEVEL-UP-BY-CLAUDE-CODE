'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { OPEN_A11Y_EVENT } from '@/components/A11yButton'

// D14 效能（2026-12-16）：閱讀設定面板（~32KB 源碼）同閱讀尺唔入初始 JS。
// 載入時機：瀏覽器閒置時預載（浮動掣照常出現），或者學生撳「閱讀設定」
// 即刻載入並補派一次開啟 event，唔會撳咗冇反應。閱讀尺已開啟嘅學生
// 一入頁就載入，唔等閒置。
const A11yPanel = dynamic(() => import('@/components/A11yPanel'), { ssr: false })
const ReadingRuler = dynamic(() => import('@/components/ReadingRuler'), { ssr: false })

export default function LazyA11yChrome() {
  const [ready, setReady] = useState(false)
  const [openOnReady, setOpenOnReady] = useState(false)

  useEffect(() => {
    let rulerOn = false
    try {
      rulerOn = JSON.parse(localStorage.getItem('dse_reading_ruler') ?? 'null')?.on === true
    } catch { /* ignore */ }
    if (rulerOn) {
      setReady(true)
      return
    }
    const onOpen = () => {
      setOpenOnReady(true)
      setReady(true)
    }
    window.addEventListener(OPEN_A11Y_EVENT, onOpen)
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
    let timer: ReturnType<typeof setTimeout> | undefined
    if (idle) idle(() => setReady(true), { timeout: 3000 })
    else timer = setTimeout(() => setReady(true), 1500)
    return () => {
      window.removeEventListener(OPEN_A11Y_EVENT, onOpen)
      if (timer) clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    if (!ready || !openOnReady) return
    // 面板 chunk 載入需時；補派開啟 event 直到面板接手（佢 mount 後會聽）。
    let tries = 0
    const iv = setInterval(() => {
      if (document.querySelector('[role="dialog"]')) {
        clearInterval(iv)
        return
      }
      window.dispatchEvent(new Event(OPEN_A11Y_EVENT))
      if (++tries >= 20) clearInterval(iv)
    }, 150)
    return () => clearInterval(iv)
  }, [ready, openOnReady])

  if (!ready) return null
  return (
    <>
      <A11yPanel />
      <ReadingRuler />
    </>
  )
}
