'use client'

import Image from 'next/image'
import { useLocale } from '@/lib/i18n'

// D14 效能（2026-12-16）：閱讀設定掣拆做輕模組。之前 Navbar 由
// A11yPanel.tsx import 呢粒掣，成個 32KB 面板跟住入每一頁嘅初始 JS；
// 而家掣只派 event，面板經 LazyA11yChrome 閒置／撳掣時先載入。
/** 開啟閱讀設定面板的 window event。頁尾連結及頁頂按鈕都用它。 */
export const OPEN_A11Y_EVENT = 'dse-open-a11y'

export function A11yButton({ className = '' }: { className?: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <button
      type="button"
      data-a11y-trigger
      onClick={() => window.dispatchEvent(new Event(OPEN_A11Y_EVENT))}
      aria-haspopup="dialog"
      aria-label={en ? 'Open reading settings' : '開啟閱讀設定'}
      title={en ? 'Reading settings · text size, easy-read font, reading ruler' : '閱讀設定 · 字級、易讀字體、閱讀尺'}
      className={`btn-secondary !min-h-[44px] shrink-0 whitespace-nowrap text-xs sm:text-sm ${className}`}
    >
      <Image src="/icons/accessibility.svg" alt="" aria-hidden width={20} height={20} className="shrink-0 object-contain" unoptimized />
      <span className="hidden whitespace-nowrap lg:inline">{en ? 'Reading settings' : '閱讀設定'}</span>
    </button>
  )
}
