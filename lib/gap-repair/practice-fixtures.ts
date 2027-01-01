// Original written-form practice fixtures. Named fixture. Not live bank items.
// Not copied examination material. Used by the local preview and tests.

import type { LongQuestion, MCQuestion, TextQuestion } from '@/data/questions/types'
import type { QuestionBlueprint } from './blueprint'
import type { TaskForm } from './taxonomy'

export interface FixtureMaterial {
  kind: 'passage' | 'data_table' | 'figure'
  titleZh: string
  titleEn: string
  bodyZh: string
  bodyEn: string
  altZh: string
  altEn: string
  table?: { headersZh: string[]; headersEn: string[]; rowsZh: string[][]; rowsEn: string[][] }
}

export interface FixtureSubpart {
  id: string
  promptZh: string
  promptEn: string
  marks: number
}

export interface WrittenFormFixture {
  id: string
  taskForm: TaskForm
  question: TextQuestion | LongQuestion | MCQuestion
  material?: FixtureMaterial
  subparts?: FixtureSubpart[]
  wordGuidanceZh?: string
  wordGuidanceEn?: string
  planningZh?: string
  planningEn?: string
  criteriaZh?: string
  criteriaEn?: string
}

function blueprint(form: TaskForm, extra: Partial<QuestionBlueprint> = {}): QuestionBlueprint {
  return {
    pair_id: `fixture-gap-pair-${form}`,
    paper: 'P1',
    component: 'written',
    section: 'A',
    task_form: form,
    material_type: extra.material_type ?? 'none',
    compulsory_optional: 'compulsory',
    material_dependency: extra.material_dependency ?? 'text_sufficient',
    modality: 'written',
    subpart_count: extra.subpart_count ?? 1,
    suggested_time_seconds: extra.suggested_time_seconds ?? 300,
    official_weighting: null,
    concept_diagnosis_only: extra.concept_diagnosis_only ?? false,
    ...extra,
  }
}

const shared = {
  subject: 'fixture-subject',
  topic: 'fixture-topic',
  topicZh: '示範課題',
  topicEn: 'Fixture topic',
  framework: 'fixture',
  frameworkZh: '示範框架',
  frameworkEn: 'Fixture framework',
  frameworkEmoji: '',
  difficulty: 'medium' as const,
  year: 0,
}

export const FIXTURE_DATA_TABLE: FixtureMaterial = {
  kind: 'data_table',
  titleZh: '青石里社區園圃 2025 年四季澆水次數（示範數字）',
  titleEn: 'Watering counts at Qingshi Lane garden, 2025 (fixture numbers)',
  bodyZh: '下表為本站原創示範數據，不是真實園圃紀錄。',
  bodyEn: 'The table is original fixture data, not a real garden record.',
  altZh: '表格列出四季澆水次數，夏季最高。',
  altEn: 'A table of watering counts by season, highest in summer.',
  table: {
    headersZh: ['季節', '澆水次數'],
    headersEn: ['Season', 'Watering count'],
    rowsZh: [
      ['春', '12'],
      ['夏', '28'],
      ['秋', '16'],
      ['冬', '6'],
    ],
    rowsEn: [
      ['Spring', '12'],
      ['Summer', '28'],
      ['Autumn', '16'],
      ['Winter', '6'],
    ],
  },
}

export const FIXTURE_PASSAGE: FixtureMaterial = {
  kind: 'passage',
  titleZh: '示範短文：夜市收檔之後',
  titleEn: 'Fixture passage: after the night market closes',
  bodyZh: '收檔後，檔主把紙箱疊好，留下一盞小燈。清潔工把地面沖淨。這段文字是本站原創示範，不是考卷篇章。',
  bodyEn: 'After closing, the stallholder stacks the boxes and leaves a small lamp on. Cleaners rinse the floor. This passage is an original fixture, not an examination text.',
  altZh: '短文描述夜市收檔後的清潔安排。',
  altEn: 'A short passage about cleaning after a night market closes.',
}

export const FIXTURE_FIGURE: FixtureMaterial = {
  kind: 'figure',
  titleZh: '示範圖：兩條平行步道與一座涼亭',
  titleEn: 'Fixture figure: two parallel paths and a pavilion',
  bodyZh: '圖中只有位置關係，沒有寫出答案。中英文使用同一組數據。',
  bodyEn: 'The figure shows positions only and does not state an answer. Chinese and English use the same data.',
  altZh: '示意圖：左側直路、右側直路，中間一座方形涼亭。',
  altEn: 'Diagram: a straight path on the left, a straight path on the right, and a square pavilion between them.',
}

function textQ(id: string, form: TaskForm, content: string, contentEn: string, extra: Partial<TextQuestion> = {}): TextQuestion {
  return {
    ...shared,
    id,
    type: 'text',
    content,
    contentEn,
    referenceAnswer: 'Fixture reference: name the relationship, then give one supporting detail from the material.',
    referenceAnswerEn: 'Fixture reference: name the relationship, then give one supporting detail from the material.',
    explanation: '先指出材料中的關係，再引用一項資料支持。',
    explanationEn: 'Name the relationship in the material, then support it with one detail.',
    marks: extra.marks ?? 4,
    blueprint: blueprint(form, extra.blueprint),
    ...extra,
  }
}

function longQ(id: string, form: TaskForm, content: string, contentEn: string, extra: Partial<LongQuestion> = {}): LongQuestion {
  return {
    ...shared,
    id,
    type: 'long',
    content,
    contentEn,
    referenceAnswer: 'Fixture reference: set out the steps or paragraphs the task asks for. This is not a script to copy.',
    referenceAnswerEn: 'Fixture reference: set out the steps or paragraphs the task asks for. This is not a script to copy.',
    markingScheme: '分項給分：有指出要求、有步驟或段落、有回到題目。本示範分數不是公開試評分。',
    markingSchemeEn: 'Marks for addressing the task, showing steps or paragraphs, and returning to the question. Fixture marks are not public-exam marks.',
    explanation: '先看清題目要你做什麼，再按步驟或段落作答。',
    explanationEn: 'Read what the task asks, then answer in steps or paragraphs.',
    suggestedMinutes: 12,
    marks: extra.marks ?? 8,
    blueprint: blueprint(form, extra.blueprint),
    ...extra,
  }
}

export const WRITTEN_FORM_FIXTURES: WrittenFormFixture[] = [
  {
    id: 'fixture-gap-data-response',
    taskForm: 'data_response',
    question: textQ(
      'fixture-gap-data-response',
      'data_response',
      '根據材料，哪一季澆水次數最高？用表中數字說明。',
      'Using the material, which season has the highest watering count? Support with the table figures.',
      { blueprint: blueprint('data_response', { material_type: 'data_table', item_set_id: 'fixture-set-garden' }) },
    ),
    material: FIXTURE_DATA_TABLE,
  },
  {
    id: 'fixture-gap-case',
    taskForm: 'case',
    question: longQ(
      'fixture-gap-case',
      'case',
      '個案：園圃夏季澆水次數上升。指出一個可能原因，並說明你還需要哪一項資料才能判斷。',
      'Case: watering counts rose in summer. Give one possible reason, and name one further piece of data you would need.',
      { blueprint: blueprint('case', { material_type: 'passage' }) },
    ),
    material: FIXTURE_PASSAGE,
  },
  {
    id: 'fixture-gap-source-analysis',
    taskForm: 'source_analysis',
    question: longQ(
      'fixture-gap-source-analysis',
      'source_analysis',
      '閱讀材料。作者用哪一個細節表示收檔後仍有人負責場地？材料沒有告訴你什麼？',
      'Read the source. Which detail shows that someone still cares for the site after closing? What does the source not tell you?',
      { blueprint: blueprint('source_analysis', { material_type: 'passage' }) },
    ),
    material: FIXTURE_PASSAGE,
  },
  {
    id: 'fixture-gap-structured',
    taskForm: 'structured',
    question: longQ(
      'fixture-gap-structured',
      'structured',
      '按部分作答。每部分分數已標示。',
      'Answer by part. Marks for each part are shown.',
      { marks: 6, blueprint: blueprint('structured', { subpart_count: 3 }) },
    ),
    subparts: [
      { id: 'a', promptZh: '(a) 寫出夏季澆水次數。', promptEn: '(a) State the summer watering count.', marks: 1 },
      { id: 'b', promptZh: '(b) 比較夏季與冬季的相差。', promptEn: '(b) Compare the summer and winter counts.', marks: 2 },
      { id: 'c', promptZh: '(c) 提出一個需要再核對的原因。', promptEn: '(c) Suggest one reason that still needs checking.', marks: 3 },
    ],
  },
  {
    id: 'fixture-gap-proof',
    taskForm: 'proof',
    question: longQ(
      'fixture-gap-proof',
      'proof',
      '證明：若兩個偶數相加，和是偶數。請逐步寫出理由，不要只寫結論。',
      'Prove that the sum of two even numbers is even. Write the reasons step by step, not only the conclusion.',
      { blueprint: blueprint('proof') },
    ),
  },
  {
    id: 'fixture-gap-full-working',
    taskForm: 'full_working',
    question: longQ(
      'fixture-gap-full-working',
      'full_working',
      '完整演算：一個長方形長 8 厘米、闊 5 厘米。求周界，並寫出每一步。',
      'Full working: a rectangle is 8 cm by 5 cm. Find the perimeter and show every step.',
      { blueprint: blueprint('full_working') },
    ),
  },
  {
    id: 'fixture-gap-essay',
    taskForm: 'essay',
    question: longQ(
      'fixture-gap-essay',
      'essay',
      '論述：公共空間夜間照明應否延長？寫出你的立場、兩個理由，以及一個限制。',
      'Essay: should lighting in public space stay on later at night? Give your position, two reasons, and one limitation.',
      { marks: 10, blueprint: blueprint('essay', { suggested_time_seconds: 900 }) },
    ),
    wordGuidanceZh: '建議 400 至 600 字，或約 15 分鐘。',
    wordGuidanceEn: 'Suggested length: 400 to 600 words, or about 15 minutes.',
    planningZh: '先寫立場，再列理由與限制。',
    planningEn: 'Note your position, then the reasons and the limitation.',
    criteriaZh: '作答後才顯示：立場清楚、理由相關、有交代限制。機器不評分。',
    criteriaEn: 'Shown after the attempt: clear position, relevant reasons, and a stated limitation. Not machine-marked.',
  },
  {
    id: 'fixture-gap-writing',
    taskForm: 'writing',
    question: longQ(
      'fixture-gap-writing',
      'writing',
      '寫作：以「一盞留下的燈」為題，寫一篇短文。',
      'Writing: write a short piece titled "A lamp left on".',
      { marks: 12, blueprint: blueprint('writing', { suggested_time_seconds: 1200 }) },
    ),
    wordGuidanceZh: '建議 350 字以上，或約 20 分鐘。',
    wordGuidanceEn: 'Suggested length: at least 350 words, or about 20 minutes.',
    planningZh: '先列人物、地方、轉折。',
    planningEn: 'Note the person, the place, and the turn.',
    criteriaZh: '作答後才顯示：內容切題、組織清楚、用語準確。機器不評分。',
    criteriaEn: 'Shown after the attempt: relevant content, clear organisation, accurate wording. Not machine-marked.',
  },
  {
    id: 'fixture-gap-unseen',
    taskForm: 'unseen_text_analysis',
    question: longQ(
      'fixture-gap-unseen',
      'unseen_text_analysis',
      '閱讀未經見過的文本，分析作者如何用一個物件帶出收檔後的秩序。',
      'Read the unseen text and analyse how one object is used to show order after closing.',
      { blueprint: blueprint('unseen_text_analysis', { material_type: 'passage' }) },
    ),
    material: FIXTURE_PASSAGE,
    wordGuidanceZh: '建議先用三分鐘圈出物件與動作。',
    wordGuidanceEn: 'Suggested: take three minutes to mark the object and the actions.',
    planningZh: '先寫物件，再寫它如何連到秩序。',
    planningEn: 'Name the object, then how it connects to order.',
    criteriaZh: '作答後才顯示：有引用文本、有分析手法、沒有離開篇章。機器不評分。',
    criteriaEn: 'Shown after the attempt: textual reference, analysis of method, and no departure from the passage. Not machine-marked.',
  },
  {
    id: 'fixture-gap-figure',
    taskForm: 'short_answer',
    question: textQ(
      'fixture-gap-figure',
      'short_answer',
      '根據圖，涼亭位於兩條步道的哪一側關係？',
      'Using the figure, how is the pavilion placed in relation to the two paths?',
      {
        marks: 2,
        blueprint: blueprint('short_answer', {
          material_type: 'apparatus_diagram',
          material_dependency: 'figure_required',
        }),
      },
    ),
    material: FIXTURE_FIGURE,
  },
]

export const CONCEPT_DIAGNOSIS_FIXTURE: MCQuestion = {
  ...shared,
  id: 'fixture-gap-concept-diagnosis',
  type: 'mc',
  content: '示範：偶數加偶數，和是什麼數？此題只作概念診斷，不是本科官方題型。',
  contentEn: 'Fixture: the sum of two even numbers is which kind of number? This item is concept diagnosis only, not the official form.',
  options: ['偶數', '奇數', '質數', '分數'],
  optionsEn: ['Even', 'Odd', 'Prime', 'Fraction'],
  correctIndex: 0,
  explanation: '兩個偶數都可以寫成 2 的倍數，相加仍是 2 的倍數。',
  explanationEn: 'Each even number is a multiple of 2, so the sum is still a multiple of 2.',
  marks: 1,
  blueprint: blueprint('multiple_choice', { concept_diagnosis_only: true }),
}

export function fixtureByForm(form: TaskForm): WrittenFormFixture | undefined {
  return WRITTEN_FORM_FIXTURES.find((item) => item.taskForm === form)
}
