// Track B taxonomy for local form-rendering shells.
// These types do not change the live question-bank schema.

export const TASK_FORMS = [
  'mc',
  'short',
  'structured',
  'data-response',
  'case',
  'source-based',
  'proof',
  'essay',
  'listening',
  'speaking',
  'sba-support',
  'practical',
] as const

export const MATERIAL_TYPES = [
  'none',
  'text',
  'table',
  'data-table',
  'source-extract',
  'case-notes',
  'diagram-description',
] as const

export const PATH_KINDS = ['compulsory', 'elective'] as const

export const COMPONENTS = [
  'paper',
  'section',
  'question-group',
  'item',
] as const

export type TaskForm = (typeof TASK_FORMS)[number]
export type MaterialType = (typeof MATERIAL_TYPES)[number]
export type PathKind = (typeof PATH_KINDS)[number]
export type ComponentKind = (typeof COMPONENTS)[number]

export interface OfficialWeighting {
  paper: string
  section?: string
  weightPct: number | null
  derived: boolean
}

export interface QuestionGroupRelation {
  groupId: string
  itemIndex: number
  itemCount: number
}

export interface FormTaxonomy {
  component: ComponentKind
  taskForm: TaskForm
  materialType: MaterialType
  pathKind: PathKind
  marks: number
  timeMinutes: number
  officialWeighting: OfficialWeighting
  year: number
  group: QuestionGroupRelation | null
}

export const WRITTEN_PREVIEW_FORMS: TaskForm[] = [
  'data-response',
  'case',
  'source-based',
  'structured',
  'proof',
  'essay',
]

export const SHELL_FORMS: TaskForm[] = ['listening', 'speaking', 'sba-support', 'practical']

export function isTaskForm(value: string): value is TaskForm {
  return (TASK_FORMS as readonly string[]).includes(value)
}
