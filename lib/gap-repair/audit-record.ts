import type {
  AuditConclusion,
  CompulsoryOptional,
  MaterialDependency,
  MaterialType,
  Modality,
  TaskForm,
} from './taxonomy'

/** Figure metadata on one language version. Alt text describes the figure kind, never the answer. */
export interface AuditFigure {
  present: boolean
  alt: string | null
}

/** One language version inside a paired audit record. */
export interface AuditLanguageSlice {
  question_id: string
  task_form: TaskForm
  marks: number
  material_type: MaterialType
  figure: AuditFigure | null
}

/**
 * One audit record per paired question.
 * Chinese and English versions are both covered on `language_pair`.
 * Findings use neutral wording and must never contain the answer or correct option.
 */
export interface AuditRecord {
  question_id: string
  pair_id: string
  subject: string
  topic: string
  paper: string
  component: string
  section: string
  task_form: TaskForm
  material_type: MaterialType
  material_type_note?: string
  compulsory_optional: CompulsoryOptional
  elective_path: string | null
  item_set_id: string | null
  subpart_count: number
  marks: number
  suggested_time_seconds: number | null
  official_weighting: number | null
  material_dependency: MaterialDependency
  modality: Modality
  concept_diagnosis_only: boolean
  conclusion: AuditConclusion
  findings: string[]
  language_pair: {
    zh: AuditLanguageSlice
    en: AuditLanguageSlice
  }
}

export const AUDIT_RECORD_REQUIRED_FIELDS = [
  'question_id',
  'pair_id',
  'subject',
  'topic',
  'paper',
  'component',
  'section',
  'task_form',
  'material_type',
  'compulsory_optional',
  'elective_path',
  'item_set_id',
  'subpart_count',
  'marks',
  'suggested_time_seconds',
  'official_weighting',
  'material_dependency',
  'modality',
  'concept_diagnosis_only',
  'conclusion',
  'findings',
  'language_pair',
] as const
