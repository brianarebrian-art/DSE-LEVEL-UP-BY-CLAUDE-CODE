'use client'

import { Languages } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 固定按鈕同時標示「語言」及切換目標，學生毋須靠猜測或進入選單尋找。
export default function LanguageToggle({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const { locale, toggle } = useLocale()
  const label = locale === 'zh' ? 'English' : '中文'
  const controlLabel = locale === 'zh' ? '語言 / Language' : 'Language / 語言'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        locale === 'zh'
          ? '語言 / Language：切換介面至 English（英文）'
          : 'Language / 語言: switch interface to 中文（Chinese）'
      }
      title={controlLabel}
      className={`inline-flex h-11 min-h-11 shrink-0 touch-manipulation select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-surface-raised px-3 text-sm font-medium text-ink shadow-sm hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-surface-sunken ${className}`}
    >
      <Languages aria-hidden="true" className="size-4 shrink-0" />
      {/* compact（頂欄內）：只顯示切換目標，完整名稱保留喺 aria-label／title，
          手機頂欄先至同時擺得落無障礙掣同漢堡選單，唔使浮掣遮住佢哋。 */}
      {!compact && <span>{controlLabel}</span>}
      {!compact && <span aria-hidden="true" className="text-ink-muted">{' · '}</span>}
      <span className="font-semibold">{label}</span>
    </button>
  )
}
