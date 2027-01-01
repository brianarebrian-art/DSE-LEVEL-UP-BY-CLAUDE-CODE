export type CoverageStatus = 'covered' | 'gap' | 'unknown'

export interface CoverageCell {
  form: string
  topic: string
  status: CoverageStatus
  count: number | null
}

export interface SubjectCoverage {
  fixture: true
  subject: string
  cells: CoverageCell[]
}

export function displayCoverageCount(cell: CoverageCell): string {
  if (cell.status === 'unknown' || cell.count === null) return 'unknown'
  return String(cell.count)
}

export function subjectCoverageComplete(card: SubjectCoverage): boolean {
  if (card.cells.length === 0) return false
  return card.cells.every((cell) => cell.status === 'covered')
}

export const COVERAGE_FIXTURES: SubjectCoverage[] = [
  {
    fixture: true,
    subject: 'geography',
    cells: [
      { form: 'mc', topic: 'coasts', status: 'covered', count: 2 },
      { form: 'data-response', topic: 'coasts', status: 'covered', count: 1 },
      { form: 'fieldwork', topic: 'coasts', status: 'gap', count: 0 },
      { form: 'essay', topic: 'sustainable-city', status: 'unknown', count: null },
    ],
  },
  {
    fixture: true,
    subject: 'music',
    cells: [
      { form: 'listening', topic: 'listening', status: 'unknown', count: null },
      { form: 'performing', topic: 'performing', status: 'gap', count: 0 },
      { form: 'creating', topic: 'creating', status: 'gap', count: 0 },
    ],
  },
]
