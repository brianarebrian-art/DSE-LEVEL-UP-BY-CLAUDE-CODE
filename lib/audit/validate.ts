import {
  CHINESE_ONLY_SUBJECTS,
  DECISIONS,
  DOC_TYPES,
  DRIVE_EVIDENCE_FIELDS,
  DRIVE_FIELDS,
  ENGLISH_ONLY_SUBJECTS,
  FINAL_STATES,
  LEDGER_FIELDS,
  RECHECK_RESULTS,
  SEVERITIES,
  TEXT_STATES,
  type DriveDocType,
  type DriveFinalState,
  type DriveTextState,
  type LedgerDecision,
  type LedgerSeverity,
  type RecheckResult,
} from './fields.ts'

export interface LineError {
  line: number
  reason: string
}

export interface DriveInventoryRecord {
  subject: string
  path: string
  filename: string
  size_bytes: number
  year_signal: number | null
  paper_signal: string | null
  doc_type: DriveDocType
  page_count: number | null
  text_state: DriveTextState
  final_state: DriveFinalState
  unverified_reason: string | null
  temp_deleted: boolean
}

export interface DriveEvidence {
  year: number | null
  paper: string | null
  question_number: string | null
}

export interface AuditLedgerRecord {
  subject: string
  question_id: string | null
  locator: string | null
  decision: LedgerDecision
  severity: LedgerSeverity | null
  problem: string | null
  final_stem_zh: string | null
  final_stem_en: string | null
  options_zh: string[]
  options_en: string[]
  answer: string | null
  explanation_zh: string | null
  explanation_en: string | null
  topic_tag: string | null
  level_tag: string | null
  difficulty_tag: string | null
  estimated_minutes: number | null
  change_reason: string | null
  evidence_2027: string | null
  drive_evidence: DriveEvidence | null
  recheck_result: RecheckResult
  single_language: boolean
  replaced: boolean
  replacement_ref: string | null
}

export function driveRecordKey(record: Pick<DriveInventoryRecord, 'path' | 'filename'>): string {
  return `${record.path}\u0000${record.filename}`
}

export function ledgerRecordKey(record: Pick<AuditLedgerRecord, 'question_id' | 'locator'>): string | null {
  if (record.question_id && record.question_id.trim() !== '') return `id:${record.question_id}`
  if (record.locator && record.locator.trim() !== '') return `locator:${record.locator}`
  return null
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unknownKeys(obj: Record<string, unknown>, allowed: readonly string[]): string[] {
  return Object.keys(obj).filter((key) => !allowed.includes(key))
}

function missingKeys(obj: Record<string, unknown>, required: readonly string[]): string[] {
  return required.filter((key) => !(key in obj))
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function isStringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isFinite(value))
}

function isIntegerOrNull(value: unknown): value is number | null {
  return value === null || (typeof value === 'number' && Number.isInteger(value))
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export function parseDriveInventoryObject(
  value: unknown,
  line: number,
): { record?: DriveInventoryRecord; error?: LineError } {
  if (!isPlainObject(value)) {
    return { error: { line, reason: 'line is not a JSON object' } }
  }
  const extra = unknownKeys(value, DRIVE_FIELDS)
  if (extra.length > 0) {
    return { error: { line, reason: `unknown fields: ${extra.join(', ')}` } }
  }
  const missing = missingKeys(value, DRIVE_FIELDS)
  if (missing.length > 0) {
    return { error: { line, reason: `missing fields: ${missing.join(', ')}` } }
  }
  const subject = asNonEmptyString(value.subject)
  const path = asNonEmptyString(value.path)
  const filename = asNonEmptyString(value.filename)
  if (!subject || !path || !filename) {
    return { error: { line, reason: 'subject, path, and filename must be non-empty strings' } }
  }
  if (typeof value.size_bytes !== 'number' || !Number.isFinite(value.size_bytes) || value.size_bytes < 0) {
    return { error: { line, reason: 'size_bytes must be a finite number >= 0' } }
  }
  if (!isIntegerOrNull(value.year_signal)) {
    return { error: { line, reason: 'year_signal must be an integer or null' } }
  }
  if (!isStringOrNull(value.paper_signal)) {
    return { error: { line, reason: 'paper_signal must be a string or null' } }
  }
  if (typeof value.doc_type !== 'string' || !DOC_TYPES.includes(value.doc_type as DriveDocType)) {
    return { error: { line, reason: `doc_type must be one of ${DOC_TYPES.join(', ')}` } }
  }
  if (!isNumberOrNull(value.page_count) || (typeof value.page_count === 'number' && value.page_count < 0)) {
    return { error: { line, reason: 'page_count must be a number >= 0 or null' } }
  }
  if (typeof value.text_state !== 'string' || !TEXT_STATES.includes(value.text_state as DriveTextState)) {
    return { error: { line, reason: `text_state must be one of ${TEXT_STATES.join(', ')}` } }
  }
  if (typeof value.final_state !== 'string' || !FINAL_STATES.includes(value.final_state as DriveFinalState)) {
    return { error: { line, reason: `final_state must be one of ${FINAL_STATES.join(', ')}` } }
  }
  if (!isStringOrNull(value.unverified_reason)) {
    return { error: { line, reason: 'unverified_reason must be a string or null' } }
  }
  if (typeof value.temp_deleted !== 'boolean') {
    return { error: { line, reason: 'temp_deleted must be a boolean' } }
  }
  return {
    record: {
      subject,
      path,
      filename,
      size_bytes: value.size_bytes,
      year_signal: value.year_signal,
      paper_signal: value.paper_signal,
      doc_type: value.doc_type as DriveDocType,
      page_count: value.page_count,
      text_state: value.text_state as DriveTextState,
      final_state: value.final_state as DriveFinalState,
      unverified_reason: value.unverified_reason,
      temp_deleted: value.temp_deleted,
    },
  }
}

function parseDriveEvidence(
  value: unknown,
  line: number,
): { evidence?: DriveEvidence | null; error?: LineError } {
  if (value === null) return { evidence: null }
  if (!isPlainObject(value)) {
    return { error: { line, reason: 'drive_evidence must be an object or null' } }
  }
  const extra = unknownKeys(value, DRIVE_EVIDENCE_FIELDS)
  if (extra.length > 0) {
    return { error: { line, reason: `drive_evidence unknown fields: ${extra.join(', ')}` } }
  }
  const missing = missingKeys(value, DRIVE_EVIDENCE_FIELDS)
  if (missing.length > 0) {
    return { error: { line, reason: `drive_evidence missing fields: ${missing.join(', ')}` } }
  }
  if (!isIntegerOrNull(value.year)) {
    return { error: { line, reason: 'drive_evidence.year must be an integer or null' } }
  }
  if (!isStringOrNull(value.paper) || !isStringOrNull(value.question_number)) {
    return { error: { line, reason: 'drive_evidence.paper and question_number must be strings or null' } }
  }
  return {
    evidence: {
      year: value.year,
      paper: value.paper,
      question_number: value.question_number,
    },
  }
}

function languageComplete(
  stem: string | null,
  options: string[],
  explanation: string | null,
): boolean {
  return Boolean(stem && stem.trim() !== '' && explanation && explanation.trim() !== '' && options.every((item) => item.trim() !== ''))
}

export function parseLedgerObject(
  value: unknown,
  line: number,
): { record?: AuditLedgerRecord; error?: LineError } {
  if (!isPlainObject(value)) {
    return { error: { line, reason: 'record is not a JSON object' } }
  }
  const extra = unknownKeys(value, LEDGER_FIELDS)
  if (extra.length > 0) {
    return { error: { line, reason: `unknown fields: ${extra.join(', ')}` } }
  }
  const missing = missingKeys(value, LEDGER_FIELDS)
  if (missing.length > 0) {
    return { error: { line, reason: `missing fields: ${missing.join(', ')}` } }
  }
  const subject = asNonEmptyString(value.subject)
  if (!subject) return { error: { line, reason: 'subject must be a non-empty string' } }
  if (!isStringOrNull(value.question_id) || !isStringOrNull(value.locator)) {
    return { error: { line, reason: 'question_id and locator must be strings or null' } }
  }
  const questionId = value.question_id && value.question_id.trim() !== '' ? value.question_id : null
  const locator = value.locator && value.locator.trim() !== '' ? value.locator : null
  if (!questionId && !locator) {
    return { error: { line, reason: 'question_id or locator is required; do not invent an id' } }
  }
  if (typeof value.decision !== 'string' || !DECISIONS.includes(value.decision as LedgerDecision)) {
    return { error: { line, reason: `decision must be one of ${DECISIONS.join(', ')}` } }
  }
  const decision = value.decision as LedgerDecision
  if (value.severity !== null && (typeof value.severity !== 'string' || !SEVERITIES.includes(value.severity as LedgerSeverity))) {
    return { error: { line, reason: `severity must be one of ${SEVERITIES.join(', ')} or null` } }
  }
  if (decision === 'retain' && value.severity !== null) {
    return { error: { line, reason: 'retain records must have severity null' } }
  }
  if (decision !== 'retain' && value.severity === null) {
    return { error: { line, reason: 'non-retain records must have a severity' } }
  }
  if (!isStringOrNull(value.problem)) {
    return { error: { line, reason: 'problem must be a string or null' } }
  }
  if (!isStringOrNull(value.final_stem_zh) || !isStringOrNull(value.final_stem_en)) {
    return { error: { line, reason: 'final stems must be strings or null' } }
  }
  if (!isStringArray(value.options_zh) || !isStringArray(value.options_en)) {
    return { error: { line, reason: 'options_zh and options_en must be string arrays' } }
  }
  if (!isStringOrNull(value.answer) || !isStringOrNull(value.explanation_zh) || !isStringOrNull(value.explanation_en)) {
    return { error: { line, reason: 'answer and explanations must be strings or null' } }
  }
  if (!isStringOrNull(value.topic_tag) || !isStringOrNull(value.level_tag) || !isStringOrNull(value.difficulty_tag)) {
    return { error: { line, reason: 'tags must be strings or null' } }
  }
  if (!isNumberOrNull(value.estimated_minutes) || (typeof value.estimated_minutes === 'number' && value.estimated_minutes <= 0)) {
    return { error: { line, reason: 'estimated_minutes must be a number > 0 or null' } }
  }
  if (!isStringOrNull(value.change_reason) || !isStringOrNull(value.evidence_2027)) {
    return { error: { line, reason: 'change_reason and evidence_2027 must be strings or null' } }
  }
  const drive = parseDriveEvidence(value.drive_evidence, line)
  if (drive.error) return { error: drive.error }
  if (typeof value.recheck_result !== 'string' || !RECHECK_RESULTS.includes(value.recheck_result as RecheckResult)) {
    return { error: { line, reason: `recheck_result must be one of ${RECHECK_RESULTS.join(', ')}` } }
  }
  if (typeof value.single_language !== 'boolean' || typeof value.replaced !== 'boolean') {
    return { error: { line, reason: 'single_language and replaced must be booleans' } }
  }
  if (!isStringOrNull(value.replacement_ref)) {
    return { error: { line, reason: 'replacement_ref must be a string or null' } }
  }

  const record: AuditLedgerRecord = {
    subject,
    question_id: questionId,
    locator,
    decision,
    severity: value.severity as LedgerSeverity | null,
    problem: value.problem,
    final_stem_zh: value.final_stem_zh,
    final_stem_en: value.final_stem_en,
    options_zh: value.options_zh,
    options_en: value.options_en,
    answer: value.answer,
    explanation_zh: value.explanation_zh,
    explanation_en: value.explanation_en,
    topic_tag: value.topic_tag,
    level_tag: value.level_tag,
    difficulty_tag: value.difficulty_tag,
    estimated_minutes: value.estimated_minutes,
    change_reason: value.change_reason,
    evidence_2027: value.evidence_2027,
    drive_evidence: drive.evidence ?? null,
    recheck_result: value.recheck_result as RecheckResult,
    single_language: value.single_language,
    replaced: value.replaced,
    replacement_ref: value.replacement_ref && value.replacement_ref.trim() !== '' ? value.replacement_ref : null,
  }

  const completeness = validateDecisionCompleteness(record, line)
  if (completeness) return { error: completeness }
  return { record }
}

export function validateDecisionCompleteness(record: AuditLedgerRecord, line: number): LineError | null {
  if (record.decision === 'replace') {
    if (!record.question_id) {
      return { line, reason: 'replace must keep the original question_id' }
    }
    if (!record.replaced) {
      return { line, reason: 'replace must set replaced to true' }
    }
  } else if (record.replaced) {
    return { line, reason: 'replaced may be true only when decision is replace' }
  }

  if (record.decision !== 'revise' && record.decision !== 'replace') return null

  const tagsOk = Boolean(record.topic_tag && record.level_tag && record.difficulty_tag)
  const minutesOk = typeof record.estimated_minutes === 'number'
  const answerOk = Boolean(record.answer && record.answer.trim() !== '')
  if (!tagsOk || !minutesOk || !answerOk) {
    return { line, reason: 'revise and replace need answer, tags, and estimated_minutes' }
  }

  const zhOk = languageComplete(record.final_stem_zh, record.options_zh, record.explanation_zh)
  const enOk = languageComplete(record.final_stem_en, record.options_en, record.explanation_en)

  if (record.single_language) {
    if (CHINESE_ONLY_SUBJECTS.has(record.subject) && !zhOk) {
      return { line, reason: 'single-language Chinese subject needs complete Chinese stem, options, and explanation' }
    }
    if (ENGLISH_ONLY_SUBJECTS.has(record.subject) && !enOk) {
      return { line, reason: 'single-language English subject needs complete English stem, options, and explanation' }
    }
    if (!CHINESE_ONLY_SUBJECTS.has(record.subject) && !ENGLISH_ONLY_SUBJECTS.has(record.subject) && !zhOk && !enOk) {
      return { line, reason: 'single-language record needs one complete answering language' }
    }
    return null
  }

  if (!zhOk || !enOk) {
    return { line, reason: 'revise and replace need complete bilingual stem, options, and explanation' }
  }
  return null
}

export function parseJsonl(
  text: string,
  parseObject: (value: unknown, line: number) => { error?: LineError },
): LineError[] {
  const errors: LineError[] = []
  const lines = text.split(/\r?\n/)
  lines.forEach((raw, index) => {
    const line = index + 1
    if (raw.trim() === '') return
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      errors.push({ line, reason: 'invalid JSON' })
      return
    }
    const result = parseObject(parsed, line)
    if (result.error) errors.push(result.error)
  })
  return errors
}
