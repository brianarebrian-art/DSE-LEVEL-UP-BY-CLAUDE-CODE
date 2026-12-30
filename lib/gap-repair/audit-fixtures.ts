// Original audit-record fixtures for validator tests and local preview.
// Named fixture throughout. Not live bank items. Not examination material.
// Findings never contain an answer or a correct option.

import type { AuditRecord } from './audit-record'
import type { MaterialType, Modality, TaskForm } from './taxonomy'
import { MODALITIES, TASK_FORMS } from './taxonomy'

function slice(
  id: string,
  form: TaskForm,
  marks: number,
  material: MaterialType,
  figure: { present: boolean; alt: string | null } | null,
) {
  return { question_id: id, task_form: form, marks, material_type: material, figure }
}

function base(partial: Partial<AuditRecord> & Pick<AuditRecord, 'task_form' | 'modality' | 'material_type'>): AuditRecord {
  const form = partial.task_form
  const marks = partial.marks ?? 4
  const material = partial.material_type
  const figure =
    partial.material_dependency === 'figure_required'
      ? { present: true, alt: 'Original fixture diagram of labelled parts, no conclusion stated.' }
      : null
  return {
    question_id: partial.question_id ?? `fixture-gap-${form}-zh`,
    pair_id: partial.pair_id ?? `fixture-gap-pair-${form}`,
    subject: partial.subject ?? 'fixture-subject',
    topic: partial.topic ?? 'fixture-topic',
    paper: partial.paper ?? 'P1',
    component: partial.component ?? 'written',
    section: partial.section ?? 'A',
    task_form: form,
    material_type: material,
    material_type_note: partial.material_type_note,
    compulsory_optional: partial.compulsory_optional ?? 'compulsory',
    elective_path: partial.elective_path ?? null,
    item_set_id: partial.item_set_id ?? null,
    subpart_count: partial.subpart_count ?? 1,
    marks,
    suggested_time_seconds: partial.suggested_time_seconds ?? 180,
    official_weighting: partial.official_weighting ?? null,
    material_dependency: partial.material_dependency ?? (figure ? 'figure_required' : 'text_sufficient'),
    modality: partial.modality,
    concept_diagnosis_only: partial.concept_diagnosis_only ?? false,
    conclusion: partial.conclusion ?? 'pass',
    findings: partial.findings ?? ['Fixture record for validator coverage. No live-bank claim.'],
    language_pair: partial.language_pair ?? {
      zh: slice(`fixture-gap-${form}-zh`, form, marks, material, figure),
      en: slice(`fixture-gap-${form}-en`, form, marks, material, figure),
    },
  }
}

const FORM_META: Record<TaskForm, { modality: Modality; material: MaterialType; diagnosis?: boolean }> = {
  multiple_choice: { modality: 'written', material: 'none', diagnosis: true },
  short_answer: { modality: 'written', material: 'none' },
  structured: { modality: 'written', material: 'none' },
  data_response: { modality: 'written', material: 'data_table' },
  case: { modality: 'written', material: 'passage' },
  source_analysis: { modality: 'written', material: 'passage' },
  essay: { modality: 'written', material: 'none' },
  writing: { modality: 'written', material: 'none' },
  unseen_text_analysis: { modality: 'written', material: 'passage' },
  proof: { modality: 'written', material: 'none' },
  full_working: { modality: 'written', material: 'none' },
  listening: { modality: 'listening', material: 'audio' },
  speaking: { modality: 'speaking', material: 'none' },
  performance: { modality: 'performance', material: 'none' },
  creation: { modality: 'creation', material: 'none' },
  portfolio: { modality: 'portfolio', material: 'artwork' },
  fieldwork: { modality: 'fieldwork', material: 'map' },
  project: { modality: 'project', material: 'none' },
  practical: { modality: 'practical', material: 'apparatus_diagram' },
}

export const FIXTURE_AUDIT_RECORDS: AuditRecord[] = TASK_FORMS.map((form) => {
  const meta = FORM_META[form]
  const figureRequired = meta.material === 'apparatus_diagram' || meta.material === 'map' || meta.material === 'artwork'
  return base({
    task_form: form,
    modality: meta.modality,
    material_type: meta.material,
    concept_diagnosis_only: meta.diagnosis === true,
    material_dependency: figureRequired ? 'figure_required' : 'text_sufficient',
    component: meta.modality === 'written' ? 'written' : meta.modality,
  })
})

export const FIXTURE_AUDIT_BY_FORM: Record<TaskForm, AuditRecord> = Object.fromEntries(
  FIXTURE_AUDIT_RECORDS.map((record) => [record.task_form, record]),
) as Record<TaskForm, AuditRecord>

export const FIXTURE_MODALITY_RECORDS: AuditRecord[] = MODALITIES.map((modality) => {
  const form: TaskForm =
    modality === 'written'
      ? 'short_answer'
      : modality === 'listening'
        ? 'listening'
        : modality === 'speaking'
          ? 'speaking'
          : modality === 'performance'
            ? 'performance'
            : modality === 'creation'
              ? 'creation'
              : modality === 'portfolio'
                ? 'portfolio'
                : modality === 'fieldwork'
                  ? 'fieldwork'
                  : modality === 'project'
                    ? 'project'
                    : 'practical'
  return FIXTURE_AUDIT_BY_FORM[form]
})

export function cloneFixture(record: AuditRecord): AuditRecord {
  return JSON.parse(JSON.stringify(record)) as AuditRecord
}
