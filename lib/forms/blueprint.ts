export const BLUEPRINT_FIELDS = [
  'component',
  'taskForm',
  'materialType',
  'pathKind',
  'marks',
  'timeMinutes',
  'year',
  'subject',
  'stemZh',
  'stemEn',
] as const

export type BlueprintField = (typeof BLUEPRINT_FIELDS)[number]

export interface BlueprintDraft {
  id: string
  component?: string | null
  taskForm?: string | null
  materialType?: string | null
  pathKind?: string | null
  marks?: number | null
  timeMinutes?: number | null
  year?: number | null
  subject?: string | null
  stemZh?: string | null
  stemEn?: string | null
}

export function missingBlueprintFields(draft: BlueprintDraft): BlueprintField[] {
  return BLUEPRINT_FIELDS.filter((field) => {
    const value = draft[field]
    if (value === undefined || value === null) return true
    if (typeof value === 'string' && value.trim() === '') return true
    if (typeof value === 'number' && !(value > 0) && field !== 'year') return true
    if (field === 'year' && (typeof value !== 'number' || value < 2027)) return true
    return false
  })
}

export function canRenderToStudentPreview(draft: BlueprintDraft): boolean {
  return missingBlueprintFields(draft).length === 0
}

export const BLUEPRINT_OK: BlueprintDraft = {
  id: 'FIX-BLUEPRINT-OK',
  component: 'item',
  taskForm: 'structured',
  materialType: 'text',
  pathKind: 'compulsory',
  marks: 6,
  timeMinutes: 8,
  year: 2027,
  subject: 'economics',
  stemZh: 'FIXTURE 完整藍圖題幹',
  stemEn: 'FIXTURE complete blueprint stem',
}

export const BLUEPRINT_MISSING: BlueprintDraft = {
  id: 'FIX-BLUEPRINT-MISSING',
  component: 'item',
  taskForm: 'essay',
  materialType: null,
  pathKind: 'compulsory',
  marks: 10,
  timeMinutes: null,
  year: 2027,
  subject: 'history',
  stemZh: 'FIXTURE 缺欄題幹',
  stemEn: '',
}
