// 2027 overlay for the local elective matrix. Does not change live PAPER_STRUCTURE
// or student elective storage.

export interface ElectiveUnit2027 {
  id: string
  zh: string
  en: string
  languageNoteZh?: string
  languageNoteEn?: string
}

export interface ElectiveSubject2027 {
  subject: string
  choose: number
  units: ElectiveUnit2027[]
  noteZh: string
  noteEn: string
}

export const GEOGRAPHY_FIELDWORK_2027: ElectiveUnit2027[] = [
  { id: 'managing-coastal-environments', zh: '管理海岸環境', en: 'Managing Coastal Environments' },
  { id: 'building-a-sustainable-city', zh: '建設可持續城市', en: 'Building a Sustainable City' },
]

export const ELECTIVE_MATRIX_2027: ElectiveSubject2027[] = [
  {
    subject: 'geography',
    choose: 2,
    units: GEOGRAPHY_FIELDWORK_2027,
    noteZh: '2027 地理卷一乙部實地考察只得兩個單元。Transforming Industrial Location 已刪。',
    noteEn: 'In 2027, Geography Paper 1 Section B fieldwork has only two units. Transforming Industrial Location is removed.',
  },
  {
    subject: 'music',
    choose: 0,
    units: [],
    noteZh: '2027 音樂只有聆聽、演奏、創作三卷。選修專題卷已刪。',
    noteEn: 'In 2027, Music has only Listening, Performing, and Creating. The elective project paper is removed.',
  },
  {
    subject: 'ethics-religious',
    choose: 1,
    units: [
      {
        id: 'buddhism',
        zh: '佛教',
        en: 'Buddhism',
        languageNoteZh: '2027 年卷二單元一佛教只設中文版。',
        languageNoteEn: 'In 2027, Paper 2 Unit 1 Buddhism is offered in Chinese only.',
      },
      { id: 'christianity', zh: '基督宗教', en: 'Christianity' },
    ],
    noteZh: '倫理與宗教卷二兩個單元選一。',
    noteEn: 'Ethics and Religious Studies Paper 2 chooses one of two units.',
  },
]

export function geographyFieldworkIds(): string[] {
  return GEOGRAPHY_FIELDWORK_2027.map((unit) => unit.id)
}

export function musicHasElectiveProject(): boolean {
  return ELECTIVE_MATRIX_2027.find((row) => row.subject === 'music')?.units.some((unit) => unit.id === 'project') ?? false
}
