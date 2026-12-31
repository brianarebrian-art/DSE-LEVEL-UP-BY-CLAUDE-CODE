// Allowed field lists for local audit tooling. Unknown keys are rejected.

export const DRIVE_FIELDS = [
  'subject',
  'path',
  'filename',
  'size_bytes',
  'year_signal',
  'paper_signal',
  'doc_type',
  'page_count',
  'text_state',
  'final_state',
  'unverified_reason',
  'temp_deleted',
] as const

export const DOC_TYPES = ['P', 'MS', 'CP', 'sample', 'practice', 'material', 'audio', 'unknown'] as const
export const TEXT_STATES = ['text_layer', 'ocr', 'unreadable'] as const
export const FINAL_STATES = ['clear', 'partial', 'unverified'] as const

export const LEDGER_FIELDS = [
  'subject',
  'question_id',
  'locator',
  'decision',
  'severity',
  'problem',
  'final_stem_zh',
  'final_stem_en',
  'options_zh',
  'options_en',
  'answer',
  'explanation_zh',
  'explanation_en',
  'topic_tag',
  'level_tag',
  'difficulty_tag',
  'estimated_minutes',
  'change_reason',
  'evidence_2027',
  'drive_evidence',
  'recheck_result',
  'single_language',
  'replaced',
  'replacement_ref',
] as const

export const DECISIONS = ['retain', 'revise', 'replace', 'remove'] as const
export const SEVERITIES = ['P0', 'P1', 'P2', 'unverified'] as const
export const RECHECK_RESULTS = ['pass', 'fail', 'not_run'] as const

export const DRIVE_EVIDENCE_FIELDS = ['year', 'paper', 'question_number'] as const

export const CHINESE_ONLY_SUBJECTS = new Set(['chinese', 'chinese-history', 'chinese-literature'])
export const ENGLISH_ONLY_SUBJECTS = new Set(['english', 'english-literature'])

export type DriveDocType = (typeof DOC_TYPES)[number]
export type DriveTextState = (typeof TEXT_STATES)[number]
export type DriveFinalState = (typeof FINAL_STATES)[number]
export type LedgerDecision = (typeof DECISIONS)[number]
export type LedgerSeverity = (typeof SEVERITIES)[number]
export type RecheckResult = (typeof RECHECK_RESULTS)[number]
