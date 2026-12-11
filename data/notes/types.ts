/** 一份課題自學筆記（可列印／儲存為 PDF）。 */
export interface StudyNoteSection {
  heading: string
  body: string
}

export interface StudyNoteQuickRef {
  term: string
  detail: string
}

export interface StudyNoteWorkedExample {
  question: string
  steps: string[]
  answer: string
}

export interface StudyNote {
  subjectId: string
  topicId: string
  /** 課題中文名 */
  titleZh: string
  titleEn: string
  /** 核心概念（1–3 句） */
  conceptZh: string
  conceptEn: string
  /** 必記要點 */
  mustKnowZh: string[]
  mustKnowEn: string[]
  /** 考試作答提示 */
  examTipZh: string
  examTipEn: string
  /** 常見陷阱 */
  commonTrapZh: string
  commonTrapEn: string
  /** 可選：public/explainers 下的 SVG 路徑 */
  explainerSrc?: string
  /** 內容來源標記（透明） */
  source: 'generated' | 'sensei' | 'override'
  // ── 筆記升級欄位（知識凝結模板 v2，全部可選；冇填就用基本四段顯示）──
  /** 程度標示，例「必修課題 · 基礎至進階」 */
  levelZh?: string
  levelEn?: string
  /** 學習目標（讀完應該做到咩） */
  objectivesZh?: string[]
  objectivesEn?: string[]
  /** 核心概念分節（編號顯示） */
  sectionsZh?: StudyNoteSection[]
  sectionsEn?: StudyNoteSection[]
  /** 公式／定義速記表 */
  quickRefZh?: StudyNoteQuickRef[]
  quickRefEn?: StudyNoteQuickRef[]
  /** 原創例題示範（連步驟；唔係題庫題目） */
  workedExampleZh?: StudyNoteWorkedExample
  workedExampleEn?: StudyNoteWorkedExample
  /** 課題小結 checklist（學生自己剔） */
  checklistZh?: string[]
  checklistEn?: string[]
}
