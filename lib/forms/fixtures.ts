import type { FormTaxonomy, TaskForm } from './taxonomy.ts'

export interface FixturePart {
  id: string
  promptZh: string
  promptEn: string
  marks: number
}

export interface FixtureTable {
  captionZh: string
  captionEn: string
  headersZh: string[]
  headersEn: string[]
  rowsZh: string[][]
  rowsEn: string[][]
}

export interface FormFixture {
  fixture: true
  id: string
  subject: string
  taxonomy: FormTaxonomy
  titleZh: string
  titleEn: string
  stemZh: string
  stemEn: string
  materialZh?: string
  materialEn?: string
  table?: FixtureTable
  parts: FixturePart[]
  selfCheckZh: string
  selfCheckEn: string
}

function base(
  taskForm: TaskForm,
  materialType: FormTaxonomy['materialType'],
  marks: number,
  timeMinutes: number,
): FormTaxonomy {
  return {
    component: 'item',
    taskForm,
    materialType,
    pathKind: 'compulsory',
    marks,
    timeMinutes,
    officialWeighting: { paper: '1', weightPct: null, derived: false },
    year: 2027,
    group: null,
  }
}

export const FORM_FIXTURES: FormFixture[] = [
  {
    fixture: true,
    id: 'FIX-FORM-DATA-1',
    subject: 'geography',
    taxonomy: { ...base('data-response', 'data-table', 6, 8), officialWeighting: { paper: '1', section: 'C', weightPct: 30, derived: false } },
    titleZh: '資料回應 FIXTURE',
    titleEn: 'Data-response FIXTURE',
    stemZh: '根據下表，描述兩年間到訪人次的變化，並提出一個可能原因。',
    stemEn: 'Using the table, describe the change in visits over two years and suggest one possible reason.',
    table: {
      captionZh: 'FIXTURE 原創數據：某海岸公園兩年到訪人次',
      captionEn: 'FIXTURE original data: visits to a coastal park in two years',
      headersZh: ['年份', '到訪人次'],
      headersEn: ['Year', 'Visits'],
      rowsZh: [
        ['2024', '1200'],
        ['2025', '1500'],
      ],
      rowsEn: [
        ['2024', '1200'],
        ['2025', '1500'],
      ],
    },
    parts: [
      { id: 'a', promptZh: '(a) 描述變化。', promptEn: '(a) Describe the change.', marks: 2 },
      { id: 'b', promptZh: '(b) 提出一個可能原因。', promptEn: '(b) Suggest one possible reason.', marks: 4 },
    ],
    selfCheckZh: '自評：有沒有引用表中數字，並把原因連回數據。本題不設自動評分。',
    selfCheckEn: 'Self-check: did you quote the table figures and link the reason to the data? This item is not auto-marked.',
  },
  {
    fixture: true,
    id: 'FIX-FORM-CASE-1',
    subject: 'bafs',
    taxonomy: base('case', 'case-notes', 8, 12),
    titleZh: '個案 FIXTURE',
    titleEn: 'Case FIXTURE',
    stemZh: '閱讀個案，回答下列問題。',
    stemEn: 'Read the case and answer the questions.',
    materialZh: 'FIXTURE 個案：一間社區咖啡店現金流緊絀，但熟客穩定。店主考慮延長營業時間，同時擔心員工加班成本。',
    materialEn: 'FIXTURE case: a neighbourhood cafe has tight cash flow but steady regulars. The owner is considering longer hours and is worried about overtime cost.',
    parts: [
      { id: 'a', promptZh: '(a) 指出店主面對的一個財務限制。', promptEn: '(a) Identify one financial constraint facing the owner.', marks: 2 },
      { id: 'b', promptZh: '(b) 評估延長營業時間的一項好處和一項代價。', promptEn: '(b) Evaluate one benefit and one cost of longer opening hours.', marks: 6 },
    ],
    selfCheckZh: '自評：答案有沒有扣回個案資料。本題不設自動評分。',
    selfCheckEn: 'Self-check: does the answer stay tied to the case notes? This item is not auto-marked.',
  },
  {
    fixture: true,
    id: 'FIX-FORM-SOURCE-1',
    subject: 'history',
    taxonomy: base('source-based', 'source-extract', 6, 10),
    titleZh: '資料為本 FIXTURE',
    titleEn: 'Source-based FIXTURE',
    stemZh: '閱讀以下原創短文，回答問題。這不是歷史檔案原文。',
    stemEn: 'Read the original short extract and answer the questions. This is not an archival source.',
    materialZh: 'FIXTURE 短文：「市集在午後最繁忙。挑夫把菜送到攤檔，買菜的人先問價錢，再比較葉菜是否新鮮。」',
    materialEn: 'FIXTURE extract: "The market is busiest after noon. Porters bring vegetables to the stalls. Shoppers ask the price, then check whether the leaves are fresh."',
    parts: [
      { id: 'a', promptZh: '(a) 根據短文，指出一項市集活動。', promptEn: '(a) Using the extract, identify one market activity.', marks: 2 },
      { id: 'b', promptZh: '(b) 這段文字能證明什麼，不能證明什麼。', promptEn: '(b) What can this extract show, and what can it not show?', marks: 4 },
    ],
    selfCheckZh: '自評：有沒有分開「文中可見」和「推論」。本題不設自動評分。',
    selfCheckEn: 'Self-check: did you separate what the extract shows from inference? This item is not auto-marked.',
  },
  {
    fixture: true,
    id: 'FIX-FORM-STRUCT-1',
    subject: 'economics',
    taxonomy: base('structured', 'text', 6, 8),
    titleZh: '結構題 FIXTURE',
    titleEn: 'Structured FIXTURE',
    stemZh: '解釋需求上升時，在其他條件不變下，均衡價格通常怎樣變。',
    stemEn: 'Explain how equilibrium price usually changes when demand rises, other things unchanged.',
    parts: [
      { id: 'a', promptZh: '(a) 寫出方向。', promptEn: '(a) State the direction.', marks: 2 },
      { id: 'b', promptZh: '(b) 用一句因果說明。', promptEn: '(b) Give a one-step causal explanation.', marks: 4 },
    ],
    selfCheckZh: '自評：有沒有先寫方向，再寫原因。本題不設自動評分。',
    selfCheckEn: 'Self-check: did you state the direction, then the reason? This item is not auto-marked.',
  },
  {
    fixture: true,
    id: 'FIX-FORM-PROOF-1',
    subject: 'math',
    taxonomy: base('proof', 'none', 5, 10),
    titleZh: '證明 FIXTURE',
    titleEn: 'Proof FIXTURE',
    stemZh: '證明：若 n 是偶數，則 n^2 是偶數。寫出每一步理由。',
    stemEn: 'Prove: if n is even, then n squared is even. Give a reason for each step.',
    parts: [
      { id: 'a', promptZh: '寫出證明。', promptEn: 'Write the proof.', marks: 5 },
    ],
    selfCheckZh: '自評：每一步有沒有理由，結論有沒有回到題目。本題不設自動評分。',
    selfCheckEn: 'Self-check: does each step have a reason, and does the conclusion return to the claim? This item is not auto-marked.',
  },
  {
    fixture: true,
    id: 'FIX-FORM-ESSAY-1',
    subject: 'history',
    taxonomy: base('essay', 'none', 10, 20),
    titleZh: '論述 FIXTURE',
    titleEn: 'Essay FIXTURE',
    stemZh: '「交通改善一定令市鎮更繁榮。」你在多大程度上同意？用一個你熟悉的例子。',
    stemEn: '"Better transport always makes a town more prosperous." To what extent do you agree? Use one example you know.',
    parts: [
      { id: 'a', promptZh: '寫出論點、例子和簡短結論。', promptEn: 'Write a claim, an example, and a short conclusion.', marks: 10 },
    ],
    selfCheckZh: '自評：有沒有立場、例子和結論。本題不設自動評分。',
    selfCheckEn: 'Self-check: is there a position, an example, and a conclusion? This item is not auto-marked.',
  },
]

export function fixtureByForm(form: TaskForm): FormFixture | undefined {
  return FORM_FIXTURES.find((item) => item.taxonomy.taskForm === form)
}
