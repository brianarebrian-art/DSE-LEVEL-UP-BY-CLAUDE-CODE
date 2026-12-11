import type { StudyNote } from './types'
import { SHOWCASE_A } from './showcase-a'
import { SHOWCASE_B } from './showcase-b'
import { SHOWCASE_C } from './showcase-c'

/**
 * 知識凝結示範筆記（模板 v2 標準，內容原創）。
 * 每科 1 份示範，其餘 296 份按分批計劃逐批升級入呢度／overrides。
 * 優先級：overrides > showcase > generated。
 */
export const SHOWCASE_NOTES: Record<string, Record<string, StudyNote>> = {
  ...SHOWCASE_A,
  ...SHOWCASE_B,
  ...SHOWCASE_C,
}
