// 逐題來源標籤單一真相。缺紀錄一律 unknown，永不推測、永不扮教師審定。
export type QuestionReviewStatus = 'machine-checked' | 'pending-fix' | 'machine-recomputed' | 'human-spot-checked'
export interface QuestionProvenanceMeta { syllabusVersion: number | null; lastRevisedAt: string | null; reviewStatus: QuestionReviewStatus }
export const UNKNOWN_PROVENANCE: QuestionProvenanceMeta = { syllabusVersion: null, lastRevisedAt: null, reviewStatus: 'machine-checked' }
const REVIEW_LABEL: Record<QuestionReviewStatus, { zh: string; en: string }> = {
  'machine-checked': { zh: '機器檢查；未經註冊教師逐題審定', en: 'Machine-checked only; not reviewed question by question by a registered teacher' },
  'pending-fix': { zh: '待核：機器已驗出具體問題，未修正；未經註冊教師逐題審定', en: 'Pending fix: our checks found a specific problem, not yet fixed; not reviewed question by question by a registered teacher' },
  'machine-recomputed': { zh: '程式重算，未逐題人手覆核；未經註冊教師逐題審定', en: 'Recomputed by program, not checked item by item; not reviewed question by question by a registered teacher' },
  'human-spot-checked': { zh: '有人手抽查紀錄（抽查不等於逐題審定）；未經註冊教師逐題審定', en: 'Human spot-check on record (spot-checking is not question-by-question review); not reviewed question by question by a registered teacher' },
}
export function provenanceLines(meta: QuestionProvenanceMeta, en: boolean): string[] {
  return [
    en ? `Syllabus version: ${meta.syllabusVersion ?? 'unknown (no per-question record)'}` : `考綱版本：${meta.syllabusVersion ?? '未知（未有逐題紀錄）'}`,
    en ? `Last revised: ${meta.lastRevisedAt ?? 'unknown (no per-question record)'}` : `最後修訂：${meta.lastRevisedAt ?? '未知（未有逐題紀錄）'}`,
    en ? `Review status: ${REVIEW_LABEL[meta.reviewStatus].en}` : `審核狀態：${REVIEW_LABEL[meta.reviewStatus].zh}`,
  ]
}
