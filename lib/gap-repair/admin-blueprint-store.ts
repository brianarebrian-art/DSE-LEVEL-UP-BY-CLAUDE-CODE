// Local-only admin blueprint drafts. Never writes to the production database.
// Existing live questions stay read-only for blueprint fields until audit backfill.

import { isCompleteBlueprintInput, missingBlueprintFields } from './blueprint'
import { scanMetadataForAnswerLeak } from './answer-leak'

export const ADMIN_BLUEPRINT_DRAFT_KEY = 'dse_gap_repair_admin_blueprint_drafts'

export interface AdminBlueprintDraft {
  id: string
  mode: 'new' | 'existing'
  subject: string
  topic: string
  stem: string
  marks: number | ''
  blueprint: Record<string, unknown>
  savedAt: string
}

export interface SaveBlueprintResult {
  ok: boolean
  message: string
  missing: string[]
  leaks: { field: string; token: string }[]
}

export function gateNewQuestionSave(input: {
  stem: string
  marks: number | ''
  blueprint: Record<string, unknown>
}): SaveBlueprintResult {
  const missing = missingBlueprintFields({ ...input.blueprint, marks: input.marks })
  const leaks = scanMetadataForAnswerLeak(input.blueprint)
  if (!input.stem.trim()) {
    return { ok: false, message: '題幹未填，未能儲存。', missing, leaks }
  }
  if (missing.length > 0 || !isCompleteBlueprintInput({ ...input.blueprint, marks: input.marks })) {
    return {
      ok: false,
      message: `新題必須填妥藍圖欄位先可以儲存：${missing.join('、') || '詞彙或分數未通過檢查'}。`,
      missing,
      leaks,
    }
  }
  return {
    ok: true,
    message: leaks.length
      ? '藍圖已齊。metadata 可能洩漏答案，請改寫後再用於正式入庫。本機草稿可以暫存。'
      : '藍圖已齊。此為本機草稿，未寫入正式題庫。',
    missing: [],
    leaks,
  }
}

export function existingQuestionBlueprintLocked(): { readOnly: true; message: string } {
  return {
    readOnly: true,
    message: '現有題目的藍圖欄位暫時只讀，等候審核回填。未完成回填前不可在此改寫。',
  }
}
