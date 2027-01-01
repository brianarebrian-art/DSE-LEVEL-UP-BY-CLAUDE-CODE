import type { AuditLanguageSlice, AuditRecord } from './audit-record'
import { AUDIT_RECORD_REQUIRED_FIELDS } from './audit-record'
import { scanMetadataForAnswerLeak } from './answer-leak'
import {
  isAuditConclusion,
  isCompulsoryOptional,
  isMaterialDependency,
  isMaterialType,
  isModality,
  isTaskForm,
} from './taxonomy'

export interface ValidationIssue {
  code: string
  message: string
}

export interface ValidationResult {
  ok: boolean
  issues: ValidationIssue[]
}

function issue(code: string, message: string): ValidationIssue {
  return { code, message }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function sliceIssues(side: 'zh' | 'en', slice: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!slice || typeof slice !== 'object') {
    issues.push(issue('missing_language_slice', `language_pair.${side} is missing`))
    return issues
  }
  const s = slice as Record<string, unknown>
  if (!isNonEmptyString(s.question_id)) {
    issues.push(issue('missing_field', `language_pair.${side}.question_id is required`))
  }
  if (!isTaskForm(s.task_form)) {
    issues.push(issue('unknown_vocabulary', `language_pair.${side}.task_form is unknown or missing`))
  }
  if (typeof s.marks !== 'number' || !(s.marks > 0)) {
    issues.push(issue('missing_field', `language_pair.${side}.marks must be a number greater than 0`))
  }
  if (!isMaterialType(s.material_type)) {
    issues.push(issue('unknown_vocabulary', `language_pair.${side}.material_type is unknown or missing`))
  }
  return issues
}

function figureReady(slice: AuditLanguageSlice | undefined): boolean {
  return Boolean(slice?.figure?.present && typeof slice.figure.alt === 'string' && slice.figure.alt.trim())
}

export function validateAuditRecord(input: unknown): ValidationResult {
  const issues: ValidationIssue[] = []
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, issues: [issue('missing_field', 'record must be an object')] }
  }
  const raw = input as Record<string, unknown>

  for (const field of AUDIT_RECORD_REQUIRED_FIELDS) {
    if (!(field in raw) || raw[field] === undefined) {
      issues.push(issue('missing_field', `${field} is required`))
    }
  }

  const stringFields = ['question_id', 'pair_id', 'subject', 'topic', 'paper', 'component', 'section'] as const
  for (const field of stringFields) {
    if (field in raw && !isNonEmptyString(raw[field])) {
      issues.push(issue('missing_field', `${field} must be a non-empty string`))
    }
  }

  if ('task_form' in raw && !isTaskForm(raw.task_form)) {
    issues.push(issue('unknown_vocabulary', 'task_form is not in the controlled vocabulary'))
  }
  if ('material_type' in raw && !isMaterialType(raw.material_type)) {
    issues.push(issue('unknown_vocabulary', 'material_type is not in the controlled vocabulary'))
  }
  if (raw.material_type === 'other' && !isNonEmptyString(raw.material_type_note)) {
    issues.push(issue('missing_field', 'material_type_note is required when material_type is other'))
  }
  if ('compulsory_optional' in raw && !isCompulsoryOptional(raw.compulsory_optional)) {
    issues.push(issue('unknown_vocabulary', 'compulsory_optional is not in the controlled vocabulary'))
  }
  if ('material_dependency' in raw && !isMaterialDependency(raw.material_dependency)) {
    issues.push(issue('unknown_vocabulary', 'material_dependency is not in the controlled vocabulary'))
  }
  if ('modality' in raw && !isModality(raw.modality)) {
    issues.push(issue('unknown_vocabulary', 'modality is not in the controlled vocabulary'))
  }
  if ('conclusion' in raw && !isAuditConclusion(raw.conclusion)) {
    issues.push(issue('unknown_vocabulary', 'conclusion is not in the controlled vocabulary'))
  }

  if ('elective_path' in raw && raw.elective_path !== null && !isNonEmptyString(raw.elective_path)) {
    issues.push(issue('missing_field', 'elective_path must be a string or null'))
  }
  if ('item_set_id' in raw && raw.item_set_id !== null && !isNonEmptyString(raw.item_set_id)) {
    issues.push(issue('missing_field', 'item_set_id must be a string or null'))
  }
  if ('subpart_count' in raw && (typeof raw.subpart_count !== 'number' || !Number.isInteger(raw.subpart_count) || raw.subpart_count < 1)) {
    issues.push(issue('missing_field', 'subpart_count must be an integer of at least 1'))
  }
  if ('marks' in raw && (typeof raw.marks !== 'number' || !(raw.marks > 0))) {
    issues.push(issue('missing_field', 'marks must be a number greater than 0'))
  }
  if (
    'suggested_time_seconds' in raw &&
    raw.suggested_time_seconds !== null &&
    (typeof raw.suggested_time_seconds !== 'number' || raw.suggested_time_seconds < 0)
  ) {
    issues.push(issue('missing_field', 'suggested_time_seconds must be a number >= 0 or null'))
  }
  if (
    'official_weighting' in raw &&
    raw.official_weighting !== null &&
    (typeof raw.official_weighting !== 'number' || raw.official_weighting < 0)
  ) {
    issues.push(issue('missing_field', 'official_weighting must be a number >= 0 or null'))
  }
  if ('concept_diagnosis_only' in raw && typeof raw.concept_diagnosis_only !== 'boolean') {
    issues.push(issue('missing_field', 'concept_diagnosis_only must be a boolean'))
  }
  if ('findings' in raw) {
    if (!Array.isArray(raw.findings) || raw.findings.some((item) => typeof item !== 'string')) {
      issues.push(issue('missing_field', 'findings must be a list of strings'))
    }
  }

  const pair = raw.language_pair
  if (pair && typeof pair === 'object' && !Array.isArray(pair)) {
    const p = pair as Record<string, unknown>
    issues.push(...sliceIssues('zh', p.zh))
    issues.push(...sliceIssues('en', p.en))
    const zh = p.zh as AuditLanguageSlice | undefined
    const en = p.en as AuditLanguageSlice | undefined
    if (zh && en && isTaskForm(zh.task_form) && isTaskForm(en.task_form) && zh.task_form !== en.task_form) {
      issues.push(issue('pair_mismatch', 'bilingual pair task_form does not match'))
    }
    if (zh && en && typeof zh.marks === 'number' && typeof en.marks === 'number' && zh.marks !== en.marks) {
      issues.push(issue('pair_mismatch', 'bilingual pair marks do not match'))
    }
    if (isTaskForm(raw.task_form) && zh && isTaskForm(zh.task_form) && zh.task_form !== raw.task_form) {
      issues.push(issue('pair_mismatch', 'record task_form does not match the Chinese version'))
    }
    if (typeof raw.marks === 'number' && zh && typeof zh.marks === 'number' && zh.marks !== raw.marks) {
      issues.push(issue('pair_mismatch', 'record marks do not match the Chinese version'))
    }
  } else if ('language_pair' in raw) {
    issues.push(issue('missing_field', 'language_pair must cover Chinese and English versions'))
  }

  const leakFields: Record<string, unknown> = {
    findings: raw.findings,
    topic: raw.topic,
    paper: raw.paper,
    component: raw.component,
    section: raw.section,
    material_type_note: raw.material_type_note,
  }
  const leaks = scanMetadataForAnswerLeak(leakFields)
  for (const leak of leaks) {
    issues.push(issue('answer_token', `answer token in metadata field ${leak.field}`))
  }

  if (raw.material_dependency === 'figure_required') {
    const p = raw.language_pair as { zh?: AuditLanguageSlice; en?: AuditLanguageSlice } | undefined
    if (!figureReady(p?.zh) || !figureReady(p?.en)) {
      issues.push(issue('figure_required', 'figure-required items need a figure and alt text in both languages'))
    }
  }

  return { ok: issues.length === 0, issues }
}

export function assertValidAuditRecord(input: unknown): asserts input is AuditRecord {
  const result = validateAuditRecord(input)
  if (!result.ok) {
    throw new Error(result.issues.map((item) => `${item.code}: ${item.message}`).join('; '))
  }
}
