'use client'

import { useEffect, useState } from 'react'
import SensoryMenu, { DEFAULT_PREF, loadSensoryPref, saveSensoryPref, type SensoryPref } from './components/SensoryMenu'
import RelaxLanding from './components/RelaxLanding'

// /relax — 🫁 呼吸空間主頁：首次進入先過感官菜單（Emma），之後直入主選擇。
// SSR 直接 render RelaxLanding 預設設定（連 H1），mount 後先讀儲存偏好
// 同開感官菜單；舊 ready 閘令 SSR 得空 div、冇 H1（2026-12-22 SEO smoke）。
// 熱線橫幅喺 layout RelaxChrome，唔受呢度影響。
export default function RelaxPageClient() {
  const [pref, setPref] = useState<SensoryPref>(DEFAULT_PREF)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const saved = loadSensoryPref()
    if (saved) {
      setPref(saved)
      setMenuOpen(false)
    } else {
      setMenuOpen(true) // 第一次入場：先揀感官偏好
    }
  }, [])

 return (
 <>
      {menuOpen && (
        <SensoryMenu
          pref={pref}
          onChange={setPref}
          onDone={() => {
            saveSensoryPref(pref)
            setMenuOpen(false)
          }}
        />
 )}
 <RelaxLanding pref={pref} onReopenMenu={() => setMenuOpen(true)} />
 </>
  )
}
