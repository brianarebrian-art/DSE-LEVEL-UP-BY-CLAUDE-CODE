// 繪圖／材料／程式碼／五線譜原創示範題 fixture（中英各一，2026-12-12）。
// 只喺 code 入面做格式樣本同 tests，唔入正式題庫（唔寫 Supabase）。
// 全部內容原創：圖表數字、程式、旋律都係自撰，唔抄考評局材料／指定曲目。
// 中英結構一致：key／marks／數字／音符相同，只譯文字。

import type {
  CodeSpec,
  DrawingSpec,
  StaffNotationSpec,
  StimulusSpec,
} from '../../data/questions/types.ts'

// ── drawing：畫標示圖，提交後對照要點自評（唔 AI 判圖）────────────────────
export const DRAWING_FIXTURE_ZH: DrawingSpec = {
  title: '示範：繪畫並標示植物葉片橫切面',
  prompt: '在畫布上繪畫一片葉的橫切面，並標示各組織名稱。',
  canvas: { width: 640, height: 420, background: 'blank' },
  checklist: [
    { key: 'upper_epidermis', text: '畫出並標示上表皮', marks: 1 },
    { key: 'palisade', text: '畫出並標示柵欄葉肉（細胞排列緊密、近上表皮）', marks: 1 },
    { key: 'spongy', text: '畫出並標示海綿葉肉（細胞排列疏鬆、有氣腔）', marks: 1 },
    { key: 'vascular', text: '畫出並標示維管束（木質部在上、韌皮部在下）', marks: 1 },
    { key: 'stomata', text: '在下表皮畫出並標示氣孔及保衛細胞', marks: 1 },
  ],
}

export const DRAWING_FIXTURE_EN: DrawingSpec = {
  title: 'Demo: draw and label a leaf cross-section',
  prompt: 'Draw a cross-section of a leaf on the canvas and label each tissue.',
  canvas: { width: 640, height: 420, background: 'blank' },
  checklist: [
    { key: 'upper_epidermis', text: 'Upper epidermis drawn and labelled', marks: 1 },
    { key: 'palisade', text: 'Palisade mesophyll drawn and labelled (tightly packed, near upper epidermis)', marks: 1 },
    { key: 'spongy', text: 'Spongy mesophyll drawn and labelled (loosely packed, with air spaces)', marks: 1 },
    { key: 'vascular', text: 'Vascular bundle drawn and labelled (xylem above, phloem below)', marks: 1 },
    { key: 'stomata', text: 'Stoma and guard cells drawn and labelled on the lower epidermis', marks: 1 },
  ],
}

// ── stimulus：原創圖表材料綁一組子題（MC＋短答）──────────────────────────
export const STIMULUS_FIXTURE_ZH: StimulusSpec = {
  title: '示範：根據圖表作答',
  stimulus: {
    kind: 'chart',
    title: '青山鎮 2025 年各月平均降雨量（假設數字）',
    caption: '原創示範數據，並非真實氣象記錄。',
    alt: '棒形圖顯示青山鎮一月至六月平均降雨量，六月最高達 320 毫米。',
    chart: {
      type: 'bar',
      labels: ['一月', '二月', '三月', '四月', '五月', '六月'],
      values: [40, 65, 110, 180, 260, 320],
      unit: '毫米',
      seriesLabel: '平均降雨量',
    },
  },
  subQuestions: [
    {
      key: 'wettest',
      text: '哪一個月份的平均降雨量最高？',
      kind: 'mc',
      options: ['三月', '四月', '五月', '六月'],
      correct: '六月',
      marks: 1,
    },
    {
      key: 'range',
      text: '最高與最低月份的平均降雨量相差多少毫米？',
      kind: 'short',
      accept: ['280', '280毫米', '280 毫米'],
      answer_text: '280 毫米（320 − 40）',
      marks: 1,
    },
    {
      key: 'trend',
      text: '用一句話描述一月至六月降雨量的趨勢。',
      kind: 'short',
      accept: ['逐月上升', '持續上升', '不斷增加'],
      answer_text: '平均降雨量由一月至六月逐月上升。',
      marks: 1,
    },
  ],
}

export const STIMULUS_FIXTURE_EN: StimulusSpec = {
  title: 'Demo: answer from the chart',
  stimulus: {
    kind: 'chart',
    title: 'Mean monthly rainfall in Greenhill Town, 2025 (fictional figures)',
    caption: 'Original demo data, not real weather records.',
    alt: 'Bar chart of mean rainfall from January to June in Greenhill Town, peaking at 320 mm in June.',
    chart: {
      type: 'bar',
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      values: [40, 65, 110, 180, 260, 320],
      unit: 'mm',
      seriesLabel: 'Mean rainfall',
    },
  },
  subQuestions: [
    {
      key: 'wettest',
      text: 'Which month has the highest mean rainfall?',
      kind: 'mc',
      options: ['March', 'April', 'May', 'June'],
      correct: 'June',
      marks: 1,
    },
    {
      key: 'range',
      text: 'What is the difference in mean rainfall between the wettest and driest months, in mm?',
      kind: 'short',
      accept: ['280', '280mm', '280 mm'],
      answer_text: '280 mm (320 − 40)',
      marks: 1,
    },
    {
      key: 'trend',
      text: 'Describe the trend in rainfall from January to June in one sentence.',
      kind: 'short',
      accept: ['increases every month', 'rises steadily', 'keeps increasing'],
      answer_text: 'Mean rainfall increases every month from January to June.',
      marks: 1,
    },
  ],
}

// ── code：pseudocode 逐行填空＋預期輸出（唔執行程式碼）────────────────────
export const CODE_FIXTURE_ZH: CodeSpec = {
  title: '示範：完成求和程式',
  language: 'pseudocode',
  starterCode: [
    'total ← 0',
    'FOR i ← 1 TO 5',
    '    total ← ____(1)____',
    'ENDFOR',
    'OUTPUT ____(2)____',
  ].join('\n'),
  blanks: [
    {
      key: 'accumulate',
      line: 3,
      prompt: '填寫累加 total 的運算式',
      accept: ['total + i', 'i + total'],
      answer_text: 'total + i',
      marks: 1,
    },
    {
      key: 'output_var',
      line: 5,
      prompt: '填寫要輸出的變數',
      accept: ['total'],
      answer_text: 'total',
      marks: 1,
    },
  ],
  expectedOutput: { accept: ['15'], answer_text: '15', marks: 1 },
}

export const CODE_FIXTURE_EN: CodeSpec = {
  title: 'Demo: complete the summation program',
  language: 'pseudocode',
  starterCode: [
    'total ← 0',
    'FOR i ← 1 TO 5',
    '    total ← ____(1)____',
    'ENDFOR',
    'OUTPUT ____(2)____',
  ].join('\n'),
  blanks: [
    {
      key: 'accumulate',
      line: 3,
      prompt: 'Expression that accumulates total',
      accept: ['total + i', 'i + total'],
      answer_text: 'total + i',
      marks: 1,
    },
    {
      key: 'output_var',
      line: 5,
      prompt: 'Variable to output',
      accept: ['total'],
      answer_text: 'total',
      marks: 1,
    },
  ],
  expectedOutput: { accept: ['15'], answer_text: '15', marks: 1 },
}

// ── staff_notation：原創旋律 SVG 繪譜（無音頻，非聆聽練習）────────────────
export const STAFF_FIXTURE_ZH: StaffNotationSpec = {
  title: '示範：原創旋律讀譜（無音頻，並非聆聽練習）',
  clef: 'treble',
  keySignature: 'C 大調（無升降號）',
  timeSignature: '4/4',
  notes: [
    { pitch: 'C4', duration: 'quarter' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'G4', duration: 'quarter' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'A4', duration: 'half' },
    { pitch: 'G4', duration: 'half' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'D4', duration: 'quarter' },
    { pitch: 'C4', duration: 'half' },
  ],
  subQuestions: [
    {
      key: 'first_note',
      text: '第一個音符的音名是什麼？',
      kind: 'mc',
      options: ['C', 'D', 'E', 'G'],
      correct: 'C',
      marks: 1,
    },
    {
      key: 'highest',
      text: '旋律中最高的音符的音名是什麼？',
      kind: 'short',
      accept: ['A', 'a'],
      answer_text: 'A（A4）',
      marks: 1,
    },
    {
      key: 'half_notes',
      text: '樂譜中有多少個二分音符？',
      kind: 'short',
      accept: ['3', '三個', '3個'],
      answer_text: '3 個',
      marks: 1,
    },
  ],
}

export const STAFF_FIXTURE_EN: StaffNotationSpec = {
  title: 'Demo: read an original melody (no audio — not a listening exercise)',
  clef: 'treble',
  keySignature: 'C major (no sharps or flats)',
  timeSignature: '4/4',
  notes: [
    { pitch: 'C4', duration: 'quarter' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'G4', duration: 'quarter' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'A4', duration: 'half' },
    { pitch: 'G4', duration: 'half' },
    { pitch: 'E4', duration: 'quarter' },
    { pitch: 'D4', duration: 'quarter' },
    { pitch: 'C4', duration: 'half' },
  ],
  subQuestions: [
    {
      key: 'first_note',
      text: 'What is the pitch name of the first note?',
      kind: 'mc',
      options: ['C', 'D', 'E', 'G'],
      correct: 'C',
      marks: 1,
    },
    {
      key: 'highest',
      text: 'What is the pitch name of the highest note in the melody?',
      kind: 'short',
      accept: ['A', 'a'],
      answer_text: 'A (A4)',
      marks: 1,
    },
    {
      key: 'half_notes',
      text: 'How many half notes (minims) are in the score?',
      kind: 'short',
      accept: ['3', 'three'],
      answer_text: '3',
      marks: 1,
    },
  ],
}
