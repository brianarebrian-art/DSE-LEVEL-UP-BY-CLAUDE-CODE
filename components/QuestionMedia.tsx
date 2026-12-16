'use client'

import { useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import type { QuestionImage } from '@/data/questions/types'
import { sanitizeQuestionImage } from '@/lib/practice/questionImage'

/**
 * 題目附圖（P0 圖片 2026-12-17）：MC／書寫練習同列印共用。
 *
 * - src 再過白名單先渲染，壞圖唔靜默消失：載入失敗顯示 alt 文字。
 * - 深淺色：原創 SVG 墨線係 currentColor，經 <img> 載入時係黑線；
 *   theme='auto' 喺深色（cyber）主題用 CSS invert+hue-rotate 反相，
 *   黑線變白線、強調色大致保留（見 globals.css .question-media-img）。
 *   theme='light' 固定淺底，唔反相。列印永遠白底黑線、唔反相。
 * - 手機點擊放大：開原生 dialog 全屏睇圖，再撳一下切換 2 倍縮放
 *   （可捲動平移），Esc／關閉掣關閉，焦點由 dialog 還原。
 * - print 模式只出圖，冇按鈕冇 dialog。
 */
export default function QuestionMedia({
  image,
  en = false,
  print = false,
}: {
  image?: QuestionImage | null
  en?: boolean
  print?: boolean
}) {
  const safe = sanitizeQuestionImage(image)
  const [failed, setFailed] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  if (!safe) return null
  const alt = en ? safe.altEn : safe.altZh
  const themeMode = safe.theme ?? 'auto'

  if (print) {
    return (
      <figure className="question-media my-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={safe.src}
          alt={alt}
          width={400}
          height={300}
          data-theme-mode="light"
          className="question-media-img mx-auto block h-auto w-auto max-w-full object-contain print:max-h-[110mm]"
          style={{ maxHeight: '110mm' }}
        />
      </figure>
    )
  }

  return (
    <figure className="question-media mb-4">
      <button
        type="button"
        onClick={() => {
          setZoomed(false)
          dialogRef.current?.showModal()
        }}
        aria-label={en ? `Enlarge figure: ${alt}` : `放大附圖：${alt}`}
        className="print-keep block w-full cursor-zoom-in rounded-xl border border-line bg-[#f6f1e7] p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {failed ? (
          <span className="block px-2 py-6 text-center text-sm text-ink-soft" role="img" aria-label={alt}>
            {alt}
            <span className="mt-1 block text-xs text-ink-muted">
              {en ? 'Figure failed to load — please use the description above.' : '附圖載入唔到，請按上面說明作答。'}
            </span>
          </span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={safe.src}
            alt={alt}
            width={400}
            height={300}
            loading="lazy"
            data-theme-mode={themeMode}
            onError={() => setFailed(true)}
            className="question-media-img mx-auto block h-auto max-h-[46vh] w-auto max-w-full object-contain"
          />
        )}
        <span className="no-print mt-1 flex items-center justify-center gap-1 text-xs text-ink-muted">
          <Expand size={13} aria-hidden />
          {en ? 'Tap to enlarge' : '點擊放大'}
        </span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={alt}
        className="question-media-dialog no-print m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close()
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="min-w-0 text-sm" style={{ color: '#fff' }}>{alt}</p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={en ? 'Close enlarged figure' : '關閉放大附圖'}
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full" style={{ background: 'rgb(255 255 255 / 0.15)', color: '#fff' }}
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-3 pb-6">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label={en ? (zoomed ? 'Zoom out' : 'Zoom in') : zoomed ? '縮小附圖' : '再放大附圖'}
              className={`block rounded-xl bg-[#f6f1e7] p-2 ${zoomed ? 'w-[200%] max-w-none cursor-zoom-out' : 'mx-auto w-full max-w-2xl cursor-zoom-in'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safe.src}
                alt={alt}
                width={400}
                height={300}
                data-theme-mode={themeMode}
                className="question-media-img block h-auto w-full object-contain"
              />
            </button>
            <p className="mt-2 text-center text-xs" style={{ color: 'rgb(255 255 255 / 0.8)' }}>
              {en ? 'Tap the figure to zoom; scroll to pan.' : '再撳一下附圖縮放，捲動平移。'}
            </p>
          </div>
        </div>
      </dialog>
    </figure>
  )
}
