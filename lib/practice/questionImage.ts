import type { QuestionImage } from '@/data/questions/types'

/**
 * 題目附圖白名單（P0 圖片 2026-12-17）。
 *
 * 只接受站內 `/question-images/<slug>.<ext>` 一種形狀：拒絕 `//host`、
 * `https://…`、反斜線、`..`、query／hash、百分號編碼同空白，防偽站內
 * 路徑把學生帶去外部站或者載入未審核圖片。alt 中英必填（無障礙），
 * 但入庫時 alt 只描述圖種，唔寫答案結論，唔好經 alt 洩答案。
 * 回傳物件只保留 src／altZh／altEn／theme 四欄，其餘 metadata 全部丟棄。
 */
const SAFE_SRC = /^\/question-images\/[a-z0-9][a-z0-9-]*\.(svg|png|jpg|jpeg|webp)$/

export function isSafeQuestionImageSrc(src: unknown): src is string {
  return typeof src === 'string' && SAFE_SRC.test(src)
}

export function sanitizeQuestionImage(raw: unknown): QuestionImage | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const r = raw as Record<string, unknown>
  if (!isSafeQuestionImageSrc(r.src)) return undefined
  const altZh = typeof r.altZh === 'string' ? r.altZh.trim() : ''
  const altEn = typeof r.altEn === 'string' ? r.altEn.trim() : ''
  if (!altZh || !altEn || altZh.length > 300 || altEn.length > 300) return undefined
  return {
    src: r.src,
    altZh,
    altEn,
    theme: r.theme === 'light' ? 'light' : 'auto',
  }
}
