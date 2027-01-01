'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

/**
 * 次要流程 bottom sheet（P2，2026-12-15）。
 * 適合：篩選、工具、短確認。唔適合：長答、列印設定（維持全頁，防遺失）。
 * 語言切換維持一撳即轉，唔入 sheet，唔加步驟。
 * 可撳遮罩或 Esc 關閉；關閉後焦點返去開啟掣（由呼叫方 DOM 順序處理）。
 */
export default function BottomSheet({
  open,
  onClose,
  title,
  closeLabel,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  closeLabel: string
  children: ReactNode
}) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <>
      <button
        type="button"
        aria-label={closeLabel}
        className="ds-sheet-backdrop"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="ds-bottom-sheet"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-base font-bold text-ink">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="btn-icon shrink-0"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}
