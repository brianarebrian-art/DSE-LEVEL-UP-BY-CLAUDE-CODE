'use client'

import { useEffect } from 'react'
import { CLOUD_EXTRA_EVENT } from '@/lib/syncMark'

// 全站無障礙開機層（root layout 掛載）：
// 開機套用：將 localStorage `dse_font_size`（12–24px）套落 <html> font-size，
// 並套用易讀字體 class `font-easy` —— Tailwind 文字全部 rem 基準，一改全站生效。
// （可見開關喺 A11yPanel；閱讀尺喺 ReadingRuler。）
//
// 情緒支援唔再用全站右下浮掣：浮掣碌動時遮題幹同解析（2026-12-11 審計）。
// 入口改由底部導覽「呼吸」格（手機）、側欄「呼吸空間」（桌面）、頁腳連結同
// /relax 頁內常駐熱線橫幅承載；危機熱線喺 /relax 頂部清晰可見、唔被遮。

export const FONT_KEY = 'dse_font_size'
export const LINE_HEIGHT_KEY = 'dse_line_height'
export const LETTER_SPACING_KEY = 'dse_letter_spacing'
/** Focus 專注燈光模式。2026-12-20 起登入＋同意後經 lib/syncExtra.ts 同步。 */
export const FOCUS_LIGHT_KEY = 'dse_focus_light'
/** Increase Contrast（data-contrast=more）。2026-12-20 起同步（lib/syncExtra.ts）。 */
export const CONTRAST_MORE_KEY = 'dse_contrast_more'

export function applyContrastMore(on: boolean) {
  const root = document.documentElement
  if (on) root.setAttribute('data-contrast', 'more')
  else root.removeAttribute('data-contrast')
  try {
    localStorage.setItem(CONTRAST_MORE_KEY, on ? '1' : '0')
  } catch {
    /* ignore */
  }
}

export function applyFontSize(px: number) {
  const v = Math.min(24, Math.max(12, px))
  document.documentElement.style.fontSize = `${v}px`
  try { localStorage.setItem(FONT_KEY, String(v)) } catch { /* ignore */ }
  return v
}

export type LetterSpacing = 'normal' | 'wide' | 'extra-wide'

/** 預設＝現行排版；停留喺呢組值時唔會掛 class，全站渲染同今日一模一樣。 */
export const DEFAULT_LINE_HEIGHT = 1.6
const LETTER_SPACING_EM: Record<LetterSpacing, string> = {
  normal: 'normal',
  wide: '0.05em',
  'extra-wide': '0.1em',
}

/**
 * B1（Emma/UDL 2026-07-22）：行距／字間距獨立可調。BDA 對讀寫障礙嘅核心建議之一，
 * 但刻意同「易讀字體」分開 —— 好多學生只想鬆行距，唔想連字體都換。
 * 只有偏離預設先至加 `a11y-spacing` class，所以未調校過嘅用戶零影響、零視覺回歸。
 */
export function applyTextSpacing(lineHeight: number, letterSpacing: LetterSpacing) {
  const lh = Math.min(2, Math.max(1.2, Number(lineHeight) || DEFAULT_LINE_HEIGHT))
  const root = document.documentElement
  root.style.setProperty('--dse-line-height', String(lh))
  root.style.setProperty('--dse-letter-spacing', LETTER_SPACING_EM[letterSpacing])
  root.classList.toggle('a11y-spacing', !(lh === DEFAULT_LINE_HEIGHT && letterSpacing === 'normal'))
  try {
    localStorage.setItem(LINE_HEIGHT_KEY, String(lh))
    localStorage.setItem(LETTER_SPACING_KEY, letterSpacing)
  } catch { /* ignore */ }
  return { lineHeight: lh, letterSpacing }
}

export default function GlobalA11y() {
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_KEY))
      if (saved >= 12 && saved <= 24 && saved !== 16) document.documentElement.style.fontSize = `${saved}px`
      if (localStorage.getItem('dse_easy_font') === '1') document.documentElement.classList.add('font-easy')
      // 手動減少動態。同 font-easy 一樣要喺 mount 即刻套用 —— 遲一格畫面，
      // 前庭敏感／光敏感用戶就已經見到咗一次動畫，防唔到佢想防嗰樣嘢。
      if (localStorage.getItem('dse_no_motion') === '1') document.documentElement.classList.add('no-motion')
      // Focus 專注燈光模式（ADHD／UDL）。同上面兩個一樣要喺 mount 即刻套用：
      // 遲一格畫面，學生就會見到成版嘢全亮咗一閃再淡落去 —— 對一個【正正因為
      // 周邊太嘈先開呢個模式】嘅人嚟講，嗰一閃就係佢想避開嗰樣嘢。
      if (localStorage.getItem(FOCUS_LIGHT_KEY) === '1') document.documentElement.classList.add('focus-light')
      // Increase Contrast：開機即套用，避免首幀用咗普通對比再跳。
      if (localStorage.getItem(CONTRAST_MORE_KEY) === '1') {
        document.documentElement.setAttribute('data-contrast', 'more')
      }
      // B1: 開機套用已存嘅行距／字間距（同字級一樣，只喺有偏好時先郁）
      const lh = Number(localStorage.getItem(LINE_HEIGHT_KEY))
      const ls = localStorage.getItem(LETTER_SPACING_KEY) as LetterSpacing | null
      if ((lh >= 1.2 && lh <= 2) || ls) {
        applyTextSpacing(lh >= 1.2 && lh <= 2 ? lh : DEFAULT_LINE_HEIGHT, ls ?? 'normal')
      }
    } catch { /* ignore */ }
    // 雲端合併寫入新偏好（另一部機改咗）即時套用，唔使 reload。
    const onCloud = () => {
      try {
        document.documentElement.classList.toggle('no-motion', localStorage.getItem('dse_no_motion') === '1')
        document.documentElement.classList.toggle('focus-light', localStorage.getItem(FOCUS_LIGHT_KEY) === '1')
        if (localStorage.getItem(CONTRAST_MORE_KEY) === '1') document.documentElement.setAttribute('data-contrast', 'more')
        else document.documentElement.removeAttribute('data-contrast')
      } catch { /* ignore */ }
    }
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [])

  // 純開機套用，唔 render 任何浮掣／浮層。
  return null
}
