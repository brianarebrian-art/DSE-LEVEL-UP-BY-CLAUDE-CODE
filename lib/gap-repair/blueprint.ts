import type {
  CompulsoryOptional,
  MaterialDependency,
  MaterialType,
  Modality,
  TaskForm,
} from './taxonomy'
import {
  isCompulsoryOptional,
  isMaterialDependency,
  isMaterialType,
  isModality,
  isTaskForm,
} from './taxonomy'

/**
 * Optional blueprint labels on a bank question.
 * Absent on today's live questions. Missing blueprint is a label, not a crash.
 * Audit findings and conclusions never belong on the student payload.
 */
export interface QuestionBlueprint {
  pair_id?: string
  paper?: string
  component?: string
  section?: string
  task_form: TaskForm
  material_type: MaterialType
  material_type_note?: string
  compulsory_optional: CompulsoryOptional
  elective_path?: string | null
  item_set_id?: string | null
  subpart_count?: number
  suggested_time_seconds?: number | null
  official_weighting?: number | null
  material_dependency: MaterialDependency
  modality: Modality
  concept_diagnosis_only?: boolean
}

/** Student-safe subset. No findings, no conclusion, no answer keys. */
export interface PublicBlueprint {
  task_form: TaskForm
  material_type: MaterialType
  material_dependency: MaterialDependency
  modality: Modality
  concept_diagnosis_only: boolean
  subpart_count: number
  suggested_time_seconds: number | null
  paper?: string
  section?: string
  compulsory_optional?: CompulsoryOptional
}

export type BlueprintState = 'complete' | 'missing' | 'incomplete'

export function readBlueprint(question: { blueprint?: unknown } | null | undefined): QuestionBlueprint | null {
  if (!question || typeof question !== 'object') return null
  const raw = question.blueprint
  if (!raw || typeof raw !== 'object') return null
  const b = raw as Record<string, unknown>
  if (!isTaskForm(b.task_form)) return null
  if (!isMaterialType(b.material_type)) return null
  if (!isMaterialDependency(b.material_dependency)) return null
  if (!isModality(b.modality)) return null
  if (!isCompulsoryOptional(b.compulsory_optional)) return null
  return {
    pair_id: typeof b.pair_id === 'string' ? b.pair_id : undefined,
    paper: typeof b.paper === 'string' ? b.paper : undefined,
    component: typeof b.component === 'string' ? b.component : undefined,
    section: typeof b.section === 'string' ? b.section : undefined,
    task_form: b.task_form,
    material_type: b.material_type,
    material_type_note: typeof b.material_type_note === 'string' ? b.material_type_note : undefined,
    compulsory_optional: b.compulsory_optional,
    elective_path: typeof b.elective_path === 'string' || b.elective_path === null ? b.elective_path : undefined,
    item_set_id: typeof b.item_set_id === 'string' || b.item_set_id === null ? b.item_set_id : undefined,
    subpart_count: typeof b.subpart_count === 'number' ? b.subpart_count : undefined,
    suggested_time_seconds:
      typeof b.suggested_time_seconds === 'number' || b.suggested_time_seconds === null
        ? b.suggested_time_seconds
        : undefined,
    official_weighting:
      typeof b.official_weighting === 'number' || b.official_weighting === null ? b.official_weighting : undefined,
    material_dependency: b.material_dependency,
    modality: b.modality,
    concept_diagnosis_only: b.concept_diagnosis_only === true,
  }
}

export function blueprintState(question: { blueprint?: unknown } | null | undefined): BlueprintState {
  if (!question || question.blueprint == null) return 'missing'
  return readBlueprint(question) ? 'complete' : 'incomplete'
}

export function blueprintStatusLabel(state: BlueprintState, en: boolean): string {
  if (state === 'complete') return en ? 'Blueprint labelled' : '已標示題目藍圖'
  if (state === 'incomplete') return en ? 'Blueprint incomplete' : '題目藍圖未完整'
  return en ? 'Blueprint not labelled yet' : '尚未標示題目藍圖'
}

export function toPublicBlueprint(question: { blueprint?: unknown } | null | undefined): PublicBlueprint | null {
  const blueprint = readBlueprint(question)
  if (!blueprint) return null
  return {
    task_form: blueprint.task_form,
    material_type: blueprint.material_type,
    material_dependency: blueprint.material_dependency,
    modality: blueprint.modality,
    concept_diagnosis_only: blueprint.concept_diagnosis_only === true,
    subpart_count: blueprint.subpart_count && blueprint.subpart_count >= 1 ? blueprint.subpart_count : 1,
    suggested_time_seconds:
      typeof blueprint.suggested_time_seconds === 'number' ? blueprint.suggested_time_seconds : null,
    paper: blueprint.paper,
    section: blueprint.section,
    compulsory_optional: blueprint.compulsory_optional,
  }
}

export const BLUEPRINT_REQUIRED_FIELDS = [
  'task_form',
  'material_type',
  'compulsory_optional',
  'material_dependency',
  'modality',
  'paper',
  'component',
  'section',
  'marks',
] as const

export function missingBlueprintFields(input: Record<string, unknown> | null | undefined): string[] {
  if (!input) return [...BLUEPRINT_REQUIRED_FIELDS]
  const missing: string[] = []
  for (const field of BLUEPRINT_REQUIRED_FIELDS) {
    const value = input[field]
    if (value === undefined || value === null || value === '') missing.push(field)
  }
  if (input.material_type === 'other' && !(typeof input.material_type_note === 'string' && input.material_type_note.trim())) {
    missing.push('material_type_note')
  }
  return missing
}

export function isCompleteBlueprintInput(input: Record<string, unknown> | null | undefined): boolean {
  if (!input) return false
  if (missingBlueprintFields(input).length > 0) return false
  if (!isTaskForm(input.task_form)) return false
  if (!isMaterialType(input.material_type)) return false
  if (!isMaterialDependency(input.material_dependency)) return false
  if (!isModality(input.modality)) return false
  if (!isCompulsoryOptional(input.compulsory_optional)) return false
  if (typeof input.marks !== 'number' || !(input.marks > 0)) return false
  return true
}
