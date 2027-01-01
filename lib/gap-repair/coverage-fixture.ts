// Typed coverage fixture for the per-subject card.
// Not a live-bank audit. No invented percentages. Unknown stays unknown.
// Official weighting is null until a verified source is recorded.

export type CoverageLevel = 'available' | 'partial' | 'not_covered' | 'unknown'

export interface CoverageLine {
  id: string
  zh: string
  en: string
  level: CoverageLevel
}

export interface SubjectCoverageFixture {
  subject: string
  source: string
  verified_at: string
  official_weighting: number | null
  can_practise: CoverageLine[]
  partial: CoverageLine[]
  not_covered: CoverageLine[]
}

const SOURCE = 'fixture-gap-repair-20261230'
const VERIFIED_AT = '2026-12-30'

function line(id: string, zh: string, en: string, level: CoverageLevel): CoverageLine {
  return { id, zh, en, level }
}

const WRITTEN_TOPIC = line(
  'written-topic',
  '課題練習：選擇題即時核對，書寫題對照參考答案自評。機器不批改書寫答案。',
  'Topic practice: multiple choice is checked instantly; written answers are self-assessed against a reference. Written work is not machine-marked.',
  'available',
)

const FORM_PARTIAL = line(
  'written-forms',
  '資料回應、個案、結構題、證明、寫作等官方書寫形式：渲染骨架已備，正式題目標示待審核回填。',
  'Official written forms such as data response, case, structured, proof, and writing: rendering shells are ready; live labels wait for audit backfill.',
  'partial',
)

function notCovered(id: string, zh: string, en: string): CoverageLine {
  return line(id, zh, en, 'not_covered')
}

const SUBJECTS = [
  'math',
  'm1',
  'm2',
  'physics',
  'chemistry',
  'biology',
  'english',
  'chinese',
  'bafs',
  'ict',
  'economics',
  'csd',
  'chinese-history',
  'history',
  'geography',
  'chinese-literature',
  'english-literature',
  'ethics-religious',
  'ths',
  'health-management',
  'design-tech',
  'visual-arts',
  'music',
  'pe',
  'technology-living',
] as const

const EXTRA_GAPS: Record<string, CoverageLine[]> = {
  english: [
    notCovered('listening', '聆聽：本卡不提供錄音練習。', 'Listening: this card does not provide recording practice.'),
    notCovered('speaking', '說話：本卡不提供口試評核。', 'Speaking: this card does not provide oral assessment.'),
  ],
  chinese: [
    notCovered('speaking', '說話：本卡不提供口試評核。', 'Speaking: this card does not provide oral assessment.'),
    notCovered('listening', '聆聽：本卡不提供錄音練習。', 'Listening: this card does not provide recording practice.'),
  ],
  music: [
    notCovered('listening', '聆聽：未提供完整聆聽練習，亦不以選擇題代替。', 'Listening: complete listening practice is not offered, and multiple choice is not a substitute.'),
    notCovered('performance', '演奏：未提供表演評核。', 'Performing: performance assessment is not offered.'),
    notCovered('creation', '創作：未提供作曲評核。', 'Creating: composing assessment is not offered.'),
  ],
  'visual-arts': [
    notCovered('artwork', '作品賞析與創作：未提供完整作品賞析或創作評核。', 'Artwork appreciation and making: complete appreciation or making assessment is not offered.'),
  ],
  pe: [
    notCovered('practical', '實習考試：未提供術科評核。', 'Practical examination: physical assessment is not offered.'),
  ],
  geography: [
    notCovered('fieldwork', '實地考察：未提供考察評核。校本要求需另外準備。', 'Fieldwork: fieldwork assessment is not offered. Prepare separately for school requirements.'),
  ],
  physics: [
    notCovered('sba', '校本評核：本站不評核校本習作。', 'School-based assessment: this site does not mark school-based work.'),
  ],
  chemistry: [
    notCovered('sba', '校本評核：本站不評核校本習作。', 'School-based assessment: this site does not mark school-based work.'),
  ],
  biology: [
    notCovered('sba', '校本評核：本站不評核校本習作。', 'School-based assessment: this site does not mark school-based work.'),
  ],
}

export const COVERAGE_FIXTURES: SubjectCoverageFixture[] = SUBJECTS.map((subject) => ({
  subject,
  source: SOURCE,
  verified_at: VERIFIED_AT,
  official_weighting: null,
  can_practise: [WRITTEN_TOPIC],
  partial: [FORM_PARTIAL],
  not_covered: EXTRA_GAPS[subject] ?? [
    notCovered(
      'non-written',
      '非筆試部分如聆聽、說話、表演、創作、作品集、實地考察、專題或實習：尚未在本卡列為可練習。',
      'Non-written parts such as listening, speaking, performance, creation, portfolio, fieldwork, project, or practical work are not listed here as available practice.',
    ),
  ],
}))

export function coverageForSubject(subject: string): SubjectCoverageFixture | null {
  return COVERAGE_FIXTURES.find((item) => item.subject === subject) ?? null
}

export function weightingLabel(value: number | null, en: boolean): string {
  if (value === null) return en ? 'Official weighting: unknown' : '官方比重：未知'
  return en ? `Official weighting: ${value}%` : `官方比重：${value}%`
}
