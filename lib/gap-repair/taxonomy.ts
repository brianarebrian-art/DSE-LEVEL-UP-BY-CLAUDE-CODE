// Controlled vocabulary for question blueprints and Muse audit records.
// Unknown values must fail validation. Old questions without these fields
// keep working; missing blueprint is a label state, not a crash.

export const TASK_FORMS = [
  'multiple_choice',
  'short_answer',
  'structured',
  'data_response',
  'case',
  'source_analysis',
  'essay',
  'writing',
  'unseen_text_analysis',
  'proof',
  'full_working',
  'listening',
  'speaking',
  'performance',
  'creation',
  'portfolio',
  'fieldwork',
  'project',
  'practical',
] as const

export type TaskForm = (typeof TASK_FORMS)[number]

export const MATERIAL_TYPES = [
  'none',
  'passage',
  'data_table',
  'graph',
  'map',
  'photo',
  'artwork',
  'score',
  'audio',
  'financial_statement',
  'program_code',
  'apparatus_diagram',
  'other',
] as const

export type MaterialType = (typeof MATERIAL_TYPES)[number]

export const MATERIAL_DEPENDENCIES = [
  'text_sufficient',
  'figure_required',
  'figure_enhancing',
] as const

export type MaterialDependency = (typeof MATERIAL_DEPENDENCIES)[number]

export const MODALITIES = [
  'written',
  'listening',
  'speaking',
  'performance',
  'creation',
  'portfolio',
  'fieldwork',
  'project',
  'practical',
] as const

export type Modality = (typeof MODALITIES)[number]

export const COMPULSORY_OPTIONAL = ['compulsory', 'optional'] as const

export type CompulsoryOptional = (typeof COMPULSORY_OPTIONAL)[number]

export const AUDIT_CONCLUSIONS = [
  'pass',
  'missing_label',
  'wrong_label',
  'true_form_gap',
  'content_repair',
  'immediate_fail',
] as const

export type AuditConclusion = (typeof AUDIT_CONCLUSIONS)[number]

export const WRITTEN_TASK_FORMS: readonly TaskForm[] = [
  'short_answer',
  'structured',
  'data_response',
  'case',
  'source_analysis',
  'essay',
  'writing',
  'unseen_text_analysis',
  'proof',
  'full_working',
]

export const NON_WRITTEN_MODALITIES: readonly Modality[] = [
  'listening',
  'speaking',
  'performance',
  'creation',
  'portfolio',
  'fieldwork',
  'project',
  'practical',
]

export const TASK_FORM_LABELS: Record<TaskForm, { zh: string; en: string }> = {
  multiple_choice: { zh: '多項選擇題', en: 'Multiple choice' },
  short_answer: { zh: '短答題', en: 'Short answer' },
  structured: { zh: '結構題', en: 'Structured question' },
  data_response: { zh: '資料回應題', en: 'Data response' },
  case: { zh: '個案題', en: 'Case question' },
  source_analysis: { zh: '資料／史料分析', en: 'Source analysis' },
  essay: { zh: '論述題', en: 'Essay' },
  writing: { zh: '寫作', en: 'Writing' },
  unseen_text_analysis: { zh: '未經見過文本分析', en: 'Unseen text analysis' },
  proof: { zh: '證明題', en: 'Proof' },
  full_working: { zh: '完整演算', en: 'Full working' },
  listening: { zh: '聆聽', en: 'Listening' },
  speaking: { zh: '說話', en: 'Speaking' },
  performance: { zh: '表演／演奏', en: 'Performance' },
  creation: { zh: '創作', en: 'Creation' },
  portfolio: { zh: '作品集', en: 'Portfolio' },
  fieldwork: { zh: '實地考察', en: 'Fieldwork' },
  project: { zh: '專題研習', en: 'Project' },
  practical: { zh: '實習／實驗探究', en: 'Practical' },
}

export function isTaskForm(value: unknown): value is TaskForm {
  return typeof value === 'string' && (TASK_FORMS as readonly string[]).includes(value)
}

export function isMaterialType(value: unknown): value is MaterialType {
  return typeof value === 'string' && (MATERIAL_TYPES as readonly string[]).includes(value)
}

export function isMaterialDependency(value: unknown): value is MaterialDependency {
  return typeof value === 'string' && (MATERIAL_DEPENDENCIES as readonly string[]).includes(value)
}

export function isModality(value: unknown): value is Modality {
  return typeof value === 'string' && (MODALITIES as readonly string[]).includes(value)
}

export function isCompulsoryOptional(value: unknown): value is CompulsoryOptional {
  return typeof value === 'string' && (COMPULSORY_OPTIONAL as readonly string[]).includes(value)
}

export function isAuditConclusion(value: unknown): value is AuditConclusion {
  return typeof value === 'string' && (AUDIT_CONCLUSIONS as readonly string[]).includes(value)
}

export function taskFormLabel(form: TaskForm, en: boolean): string {
  return en ? TASK_FORM_LABELS[form].en : TASK_FORM_LABELS[form].zh
}
