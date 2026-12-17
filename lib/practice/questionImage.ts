import type { QuestionImage } from '@/data/questions/types'

/**
 * 題目附圖白名單（生成圖片 2026-12-17）。
 *
 * Ho 指示不可以使用 SVG，圖片必須用生成圖片方法製作。326 張生成圖
 * 存喺 Supabase Storage 公開唯讀 bucket `question-images`，只接受
 * 該 bucket 嘅 WebP 公開 URL 一種形狀（slug 包底線）；站內舊路徑、
 * 其他 host、SVG、query／hash、編碼同空白全部拒絕，防載入未審核圖片。
 * alt 中英必填，但只描述圖種，唔寫答案結論，唔好經 alt 洩答案。
 * 回傳物件只保留 src／altZh／altEn／theme 四欄，其餘 metadata 全部丟棄。
 */
const SAFE_SRC = /^https:\/\/aegekxapxgcfdrkzisis\.supabase\.co\/storage\/v1\/object\/public\/question-images\/[a-z0-9][a-z0-9_-]*\.webp$/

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
