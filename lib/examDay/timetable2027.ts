// 2027 HKDSE official timetable (HKEAA circular DSE/CR 3/2026, 22 May 2026,
// and HKEAA Important Dates, checked 2026-12-16).
// Written exams start 6 Apr 2027; core 8-10 and 12-13 Apr; results
// tentatively 14 Jul 2027. Literature in English, Technology and Living,
// PE and Music dates were to be finalised after registration closed
// (early Nov 2026); no revised circular was found on 2026-12-16, so those
// stay marked tentative with every reserved slot listed. Always confirm
// against the admission form.

export interface ExamEntry {
  subjectId: string
  /** ISO dates (Hong Kong). More than one = reserved slots / split papers. */
  dates: string[]
  tentative?: boolean
  noteZh?: string
  noteEn?: string
}

export const WRITTEN_START = '2027-04-06'
export const RESULTS_DATE = '2027-07-14'
export const OFFICIAL_SOURCE_ZH =
  'https://www.hkeaa.edu.hk/tc/hkdse/event_timetable/'
export const OFFICIAL_SOURCE_EN =
  'https://www.hkeaa.edu.hk/en/hkdse/event_timetable/'

const note2Zh = '日期待考評局落實，以准考證為準'
const note2En = 'Date to be finalised by HKEAA; check your admission form'

export const TIMETABLE_2027: ExamEntry[] = [
  { subjectId: 'visual-arts', dates: ['2027-04-06'] },
  { subjectId: 'chinese-literature', dates: ['2027-04-07'] },
  { subjectId: 'technology-living', dates: ['2027-04-07', '2027-04-29', '2027-05-03'], tentative: true, noteZh: note2Zh, noteEn: note2En },
  { subjectId: 'chinese', dates: ['2027-04-08'] },
  { subjectId: 'english', dates: ['2027-04-09', '2027-04-10'], noteZh: '卷一、二 4 月 9 日；卷三 4 月 10 日。口試 3 月 9 至 18 日（暫定）', noteEn: 'Papers 1-2 on 9 Apr; Paper 3 on 10 Apr. Speaking 9-18 Mar (tentative)' },
  { subjectId: 'math', dates: ['2027-04-12'] },
  { subjectId: 'csd', dates: ['2027-04-13'] },
  { subjectId: 'health-management', dates: ['2027-04-14'] },
  { subjectId: 'chemistry', dates: ['2027-04-15'] },
  { subjectId: 'geography', dates: ['2027-04-16'] },
  { subjectId: 'ict', dates: ['2027-04-17'] },
  { subjectId: 'biology', dates: ['2027-04-19'] },
  { subjectId: 'design-tech', dates: ['2027-04-20'] },
  { subjectId: 'english-literature', dates: ['2027-04-20', '2027-04-29', '2027-05-03'], tentative: true, noteZh: note2Zh, noteEn: note2En },
  { subjectId: 'physics', dates: ['2027-04-21'] },
  { subjectId: 'economics', dates: ['2027-04-22'] },
  { subjectId: 'm1', dates: ['2027-04-23'] },
  { subjectId: 'm2', dates: ['2027-04-23'] },
  { subjectId: 'chinese-history', dates: ['2027-04-24'] },
  { subjectId: 'bafs', dates: ['2027-04-26'] },
  { subjectId: 'history', dates: ['2027-04-27'] },
  { subjectId: 'ths', dates: ['2027-04-28'] },
  { subjectId: 'pe', dates: ['2027-04-29', '2027-05-03'], tentative: true, noteZh: '筆試日期待落實；實習試 2 月中旬至 3 月下旬（暫定）', noteEn: 'Written date to be finalised; practical mid-Feb to late Mar (tentative)' },
  { subjectId: 'music', dates: ['2027-04-29', '2027-05-03'], tentative: true, noteZh: '筆試日期待落實；實習試 3 月上旬至中旬（暫定）', noteEn: 'Written date to be finalised; practical early to mid-Mar (tentative)' },
  { subjectId: 'ethics-religious', dates: ['2027-04-30'] },
]

/** 四科必修（2026-12-24 何善恒 Brian 指示）：自動加入，唔使學生揀，唔可以取消。 */
export const CORE_SUBJECT_IDS = ['chinese', 'english', 'math', 'csd'] as const

export function isCoreSubject(id: string): boolean {
  return (CORE_SUBJECT_IDS as readonly string[]).includes(id)
}

/**
 * 已存選擇補齊必修：剔走重複同唔識嘅 id，選修原樣保留，
 * 必修排前面。舊用戶第一次打開就補齊，新用戶零選修都有四科。
 */
export function withCoreSubjects(subjects: readonly string[]): string[] {
  const known = new Set(TIMETABLE_2027.map((e) => e.subjectId))
  const electives = [...new Set(subjects)].filter((id) => known.has(id) && !isCoreSubject(id))
  return [...CORE_SUBJECT_IDS, ...electives]
}

export function daysUntil(isoDate: string, now = new Date()): number {
  const target = Date.parse(`${isoDate}T00:00:00+08:00`)
  const todayHk = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Hong_Kong' })
  const today = Date.parse(`${todayHk}T00:00:00+08:00`)
  return Math.round((target - today) / 86_400_000)
}
