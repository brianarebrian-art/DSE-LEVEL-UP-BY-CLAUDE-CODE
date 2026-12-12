'use client'

import { usePathname } from 'next/navigation'
import EmergencyBanner from './EmergencyBanner'
import ExitBar from './ExitBar'

// 呼吸空間頂欄＋緊急熱線橫幅（relax layout 用）。
//
// /relax/breathing 係實色全屏覆蓋層（BreathingExercise，fixed inset-0
// z-[70]）：layout 呢份頂欄／橫幅 render 喺層底下會俾完全蓋住 —— 睇唔到、
// 捲唔返去、撳唔到，鍵盤／螢幕閱讀器仲會行到隱形連結（2026-12-12 真機
// 重測「頂部裁走」根因）。嗰頁改由覆蓋層自己 render ExitBar＋標題，熱線
// 亦有層內 sticky bottom 常駐版，所以 layout 呢份喺嗰頁唔 render；
// 其他 relax 頁照舊，熱線橫幅第一屏見到嘅保證不變。
export default function RelaxChrome() {
  const pathname = usePathname()
  if (pathname === '/relax/breathing') return null
  return (
    <>
      {/* 一鍵離開（SEN 要求：任何頁面一 click 返 Dashboard） */}
      <ExitBar />

      {/* 緊急熱線橫幅 — /relax/** 每一頁都必須出現，而且要喺內容之前、
          第一屏見到，唔俾任何卡片／圖案遮住（2026-12-11 審計）。
          /relax/breathing 由覆蓋層內 sticky 熱線列履行同一保證。 */}
      <EmergencyBanner />
    </>
  )
}
