import type { PublicBlueprint, QuestionBlueprint } from '@/lib/gap-repair/blueprint'

export type Difficulty = 'easy' | 'medium' | 'hard'

/**
 * 題目附圖（data.image，P0 圖片 2026-12-17）。MC／書寫共用，題幹之下、
 * 選項／作答框之前渲染，列印同樣印出。src 只接受 Supabase Storage `question-images` bucket 嘅生成圖 WebP
 * 公開 URL（白名單見 lib/practice/questionImage.ts），唔用 SVG。alt 中英必填，但只描述圖種，唔寫答案結論。
 * theme：'auto' 深色主題反相墨線；'light' 固定淺底黑線。
 */
export interface QuestionImage {
  src: string
  altZh: string
  altEn: string
  theme?: 'auto' | 'light'
}

/**
 * A rationale attached to one option (2026-09-29, Yuna's decision after 176
 * questions were withdrawn for positional explanations).
 *
 * `optionId` is the option's index in the STORED `options` / `optionsEn` arrays.
 * That index is the option's identity: it never changes, whereas the display order
 * is shuffled on every render. The note is shown next to its own option, so it
 * never needs to say "the second option" — which is exactly what went wrong.
 */
export interface OptionNote {
  optionId: number
  zh: string
  en?: string
}

export interface MCQuestion {
  id: string
  type: 'mc'
  subject: string
  topic: string
  topicZh: string
  topicEn?: string
  framework: string
  frameworkZh: string
  frameworkEn?: string
  frameworkEmoji: string
  difficulty: Difficulty
  year: number
  content: string
  contentEn?: string
  /** 題目附圖（看圖題）；冇圖就缺省。見 QuestionImage。 */
  image?: QuestionImage
  options: string[]
  optionsEn?: string[]
  correctIndex: number
  explanation: string // Path A — formal HKEAA-style marking-scheme reasoning
  explanationEn?: string
  mcHack?: string // Path B — optional "名師速解 / MC Hack" exam shortcut
  mcHackEn?: string
  /**
   * Optional per-option rationale, keyed by stored option index (see OptionNote).
   * Older questions do not have it and keep their prose `explanation` only; the two
   * coexist, so no bank-wide migration is needed. A question that has it must give
   * every option exactly one note (lib/__tests__/option-notes.test.mts).
   */
  optionNotes?: OptionNote[]
  // 逐步拆解（#54）—— 真正分好步的解題過程，一步一步揭。
  //
  // ⚠️ 刻意設為 optional 且【不得由 explanation 自動切分】：現行 5,201 條題目的
  // explanation 全部是散文（math 914 條之中 0 條含換行、0 條含編號步驟），按句號
  // 斬開再標「第一步／第二步」只會製造假結構 —— 句子邊界不等於解題步驟。
  // 未有此欄位者，StagedExplanation 會退回「先揭首句提示、再揭全部」的誠實呈現，
  // 措辭不會出現「第 N 步」。新出題目可自行提供真步驟以啟用完整逐步模式。
  steps?: string[]
  stepsEn?: string[]
  marks: number
  /** DOCX Appendix 1 (Table 11) anti-cheat & pool stratification metadata */
  knowledge_tags?: string[]
  difficulty_level?: number
  question_subtype?: 'calculation' | 'concept' | 'scenario'
  expected_seconds?: number
  param_template?: string
  param_safe_ranges?: Record<string, unknown>
  distractor_rules?: string[]
  /** Optional form/modality labels. Missing on older questions; never a crash. */
  blueprint?: QuestionBlueprint | PublicBlueprint
}

// ── 表格題（data.format = 'table'，WP-024F §4）───────────────────────────────
// BAFS 財務會計等科目嘅損益表／財務狀況表題：學生逐格填數，逐格獨立俾分。
// 判分邏輯見 lib/practice/cellGrading.ts（純函數）；示範格式見
// lib/practice/tableFixture.ts。
//
// ⚠️ 答案鍵紅線：TableCell 嘅 `answer`／`answer_text`／`accept`／`formula`
// 全部係答案鍵，只可以留喺 server／題庫入面，【唔可以】入學生 payload。
// 俾學生嘅版本必須先經 cellGrading.ts 嘅 `toPublicTable()` 剔除呢啲欄位，
// 只保留 given／marks／total 同 input 提示。

/** 表格欄位種類：label 為文字標籤欄，其餘為可判分嘅數字／文字欄。 */
export type TableColumnKind = 'label' | 'money' | 'ratio' | 'percent' | 'number' | 'text'

export interface TableColumn {
  key: string
  label: string
  kind: TableColumnKind
}

/**
 * 表格一格。四種形態（互斥為主）：
 * - `{ given }`：題目已俾嘅數字／文字，學生唔使填，唔判分；
 * - `{ answer, marks, total? }`：數字答案格，server 用容差判分；
 * - `{ answer_text, accept, marks }`：文字答案格，正規化後同 accept 逐一比，
 *   中咗俾分，唔中唔判錯、交返學生自評（見 cellGrading.ts gradeTextCell）；
 * - 合計格另加 `total: true`，可配 `formula` 做 follow-through 判分。
 */
export interface TableCell {
  /** 題目已俾嘅值（顯示用，唔判分）。 */
  given?: string | number
  /** ⚠️ 答案鍵（數字）：唔可以入學生 payload。 */
  answer?: number
  /** ⚠️ 答案鍵（文字參考答案）：唔可以入學生 payload。 */
  answer_text?: string
  /** ⚠️ 答案鍵（可接受嘅同義寫法清單）：唔可以入學生 payload。 */
  accept?: string[]
  /** 本格分數（判分格適用；缺省時判分引擎當 1 分）。 */
  marks?: number
  /** 是否合計／小計格（follow-through 判分嘅對象）。 */
  total?: boolean
  /**
   * ⚠️ 答案鍵（合計格嘅組成公式）：唔可以入學生 payload——公式會洩漏邊幾格
   * 相加減得出合計，等同俾咗解題路徑。
   *
   * 點解要加呢個欄位：WP-024F §4 原規格只有 total 標記，無講明合計由邊幾格
   * 組成。無公式時判分引擎只能 fallback 用「同欄上方至上一個 total 為止相加」
   * 推算，但損益表嘅合計經常跨段（例如淨利 = 毛利 − 各項費用，毛利係上面
   * 嘅 total、費用又要扣減而非相加），fallback 推唔到。formula 明示每一項
   * 嘅來源格（row＋col）同正負號（sign 缺省 +1），follow-through 先可以準確
   * 用學生自己嘅數字重算期望合計。
   */
  formula?: {
    terms: { row: string; col: string; sign?: 1 | -1 }[]
  }
  /**
   * 學生版提示：呢格要入數字定文字。由 `toPublicTable()` 按答案鍵形態衍生
   * （answer → 'number'，answer_text／accept → 'text'），令前端唔使見到
   * 答案鍵都知用邊種輸入框。given 格無此欄。
   */
  input?: 'number' | 'text'
}

export interface TableSpec {
  title: string
  columns: TableColumn[]
  rows: {
    key: string
    cells: Record<string, TableCell>
  }[]
  /**
   * 各 kind 嘅判分容差（絕對值）：|學生值 − 答案| ≤ 容差先算啱。
   * 缺省值見 cellGrading.ts（money 0、ratio 0.01、percent 0.1、number 0）；
   * 呢度寫咗嘅值會覆寫缺省。percent 容差單位係百分點（答案 12.5 即 12.5%）。
   */
  tolerance?: {
    money?: number
    ratio?: number
    percent?: number
    number?: number
  }
  /**
   * 是否開啟 follow-through（跟隨錯誤俾分）：合計格改用學生自己上文嘅數字
   * 重算期望值判分，上文錯但合計跟自己數字啱都俾分。會計科慣例。
   */
  follow_through?: boolean
}

// ── 配對／填空／真假互動題型（data.format 子格式，2026-12-12 Ho 拍板）────
// 沿表格題模式：唔加新 type，Text/Long 題以 format 標示子格式，規格放
// matching／cloze／trueFalse（中文版）同 matchingEn／clozeEn／trueFalseEn
// （英文版，結構一致、key／marks 相同、只譯文字）。判分見
// lib/practice/interactiveGrading.ts；示範見 lib/practice/interactiveFixture.ts。
//
// ⚠️ 答案鍵紅線：matching item.correct、cloze blank.accept／answer_text、
// trueFalse statement.correct／correction 全部只可以留喺 server／題庫，
// 【唔可以】入學生 payload。俾學生前必須經 toPublicMatching／toPublicCloze／
// toPublicTrueFalse 以 allowlist 重建剔除。

export interface MatchingItem {
  key: string
  text: string
  /** ⚠️ 答案鍵：正確配對嘅右欄選項 key。唔可以入學生 payload。 */
  correct?: string
  /** 本項分數（缺省 1）。 */
  marks?: number
}

export interface MatchingOption {
  key: string
  text: string
}

export interface MatchingSpec {
  title?: string
  leftLabel?: string
  rightLabel?: string
  items: MatchingItem[]
  /** 右欄選項，可多於左欄（干擾項）；學生版次序由 server 洗牌。 */
  options: MatchingOption[]
}

export interface ClozeBlank {
  key: string
  /** ⚠️ 答案鍵：可接受寫法清單（正規化後逐一比）。唔可以入學生 payload。 */
  accept?: string[]
  /** ⚠️ 答案鍵：參考答案（列印答案卷顯示；accept 缺省時作判分依據）。 */
  answer_text?: string
  /** 本格分數（缺省 1）。 */
  marks?: number
  /** 俾學生睇嘅提示（出題唔可以喺度寫答案）。 */
  hint?: string
}

export interface ClozeSpec {
  title?: string
  /** 題幹，空格以 {{blankKey}} 標示，key 對應 blanks。 */
  text: string
  blanks: ClozeBlank[]
}

export interface TrueFalseStatement {
  key: string
  text: string
  /** ⚠️ 答案鍵：呢句係真定假。唔可以入學生 payload。 */
  correct?: boolean
  /** 本句分數（缺省 1）。 */
  marks?: number
  /**
   * ⚠️ 答案鍵：假句嘅改正答案。唔可以入學生 payload，亦唔可以逐句標示
   * 邊句要改正（等同洩漏真假）——學生版只保留規格層 requireCorrection。
   */
  correction?: {
    accept?: string[]
    answer_text?: string
  }
}

export interface TrueFalseSpec {
  title?: string
  /** 是否要求學生判假時寫改正（規格層，唔逐句標示，防洩漏）。 */
  requireCorrection?: boolean
  /** 每句假句嘅改正分（缺省 1；requireCorrection 開啟先適用）。 */
  correctionMarks?: number
  statements: TrueFalseStatement[]
}

// ── 排序／標籤／筆記（data.format 子格式，2026-12-16 補齊互動小格式）──────
// 沿配對／填空／真假模式：唔加新 type，Text/Long 以 format 標示，規格放
// ordering／labelling／noteTaking（中文版）同 *En（英文版，key／marks／
// 座標相同、只譯文字）。判分見 lib/practice/interactiveGrading.ts。
//
// ⚠️ 答案鍵紅線：ordering item.correctPosition、labelling spot.correct、
// noteTaking field.accept／answer_text 全部只可以留喺 server／題庫，
// 【唔可以】入學生 payload。俾學生前必須經 toPublicOrdering／
// toPublicLabelling／toPublicNoteTaking 以 allowlist 重建剔除，
// ordering items 同 labelling options 另洗牌，次序唔洩漏答案。
// 誠實申報：note_taking 嘅 sourceText 係書面材料，唔係聆聽錄音，
// 介面同列印都要標明；labelling 示意圖係原創結構化形狀，唔抄考評局圖。

/** 排序一項。correctPosition（1 起計）係答案鍵。 */
export interface OrderingItem {
  key: string
  text: string
  /** ⚠️ 答案鍵：正確次序位置（1 = 最先）。唔可以入學生 payload。 */
  correctPosition?: number
  marks?: number
}

export interface OrderingSpec {
  title?: string
  /** 排序準則（例如「由最早到最遲」）；唔可以寫埋答案次序。 */
  instruction?: string
  items: OrderingItem[]
}

/** 標籤示意圖形狀（原創結構化描述，前端 SVG 繪製；座標 0–100 × 0–72）。 */
export interface LabellingShape {
  kind: 'rect' | 'circle' | 'line'
  x: number
  y: number
  /** rect 闊高／circle 半徑用 r。 */
  w?: number
  h?: number
  r?: number
  /** line 終點。 */
  x2?: number
  y2?: number
  dashed?: boolean
}

/** 標籤一個標示位。correct（選項 key）係答案鍵；hint 只講位置唔講答案。 */
export interface LabellingSpot {
  key: string
  /** 位置提示（例如「左上方開口」），俾學生對位；唔可以寫答案名稱。 */
  hint: string
  x: number
  y: number
  /** ⚠️ 答案鍵：正確標籤選項 key。唔可以入學生 payload。 */
  correct?: string
  marks?: number
}

export interface LabellingSpec {
  title?: string
  /** 示意圖無障礙說明（必填，唔可以逐位寫答案）。 */
  alt: string
  shapes: LabellingShape[]
  spots: LabellingSpot[]
  /** 標籤選項，可多於標示位（干擾項）；學生版次序由 server 洗牌。 */
  options: { key: string; text: string }[]
}

/** 筆記一欄。accept／answer_text 係答案鍵；唔中 accept 交自評唔判錯。 */
export interface NoteTakingField {
  key: string
  label: string
  /** ⚠️ 答案鍵：可接受寫法（正規化後逐一比）。唔可以入學生 payload。 */
  accept?: string[]
  /** ⚠️ 答案鍵：參考筆記（列印答案卷顯示）。 */
  answer_text?: string
  marks?: number
  hint?: string
}

export interface NoteTakingSpec {
  title?: string
  /** 書面材料原文（學生可見；唔係聆聽錄音，唔可以扮聆聽練習）。 */
  sourceText: string
  fields: NoteTakingField[]
}


// ── 繪圖／材料／程式碼／五線譜（data.format 子格式，2026-12-12 全筆試格式）──
// 沿表格／互動題模式：唔加新 type，Text/Long 以 format 標示，規格放
// drawing／stimulus／code／staffNotation（中文版）同 *En（英文版，結構一致、
// key／marks／數字相同、只譯文字）。判分見 lib/practice/writtenFormatsGrading.ts；
// 示範見 lib/practice/writtenFormatsFixture.ts。
//
// ⚠️ 答案鍵紅線：drawing.checklist（參考要點）、stimulus/staffNotation 子題
// correct／accept／answer_text、code blanks／expectedOutput 嘅 accept／
// answer_text 全部只可以留喺 server／題庫，【唔可以】入學生 payload。
// 俾學生前必須經 writtenFormatsGrading.ts 嘅 toPublic* 以 allowlist 重建剔除。
//
// 誠實申報：drawing 唔做 AI 判圖，提交後顯示參考要點清單俾學生逐項自評；
// code 唔執行任何程式碼（唔喺 server、唔喺瀏覽器 eval），只逐行填空＋
// 預期輸出判分；staff_notation 無音頻，唔係聆聽練習。

/** 繪圖／標示題：畫布作答，提交後對照參考要點逐項自評（唔扮 AI 判圖）。 */
export interface DrawingSpec {
  title?: string
  /** 畫圖指示（例如要標示邊啲部分）；唔可以寫埋參考要點答案。 */
  prompt?: string
  canvas?: {
    /** 邏輯闊高（viewBox 比例），缺省 640×420；手機按闊度縮放唔橫捲。 */
    width?: number
    height?: number
    background?: 'blank' | 'grid' | 'axes'
  }
  /**
   * ⚠️ 答案鍵：參考要點清單，提交後先顯示，學生逐項剔選自評俾分。
   * 學生版（toPublicDrawing）成個剔除，只留 totalMarks 俾學生知總分。
   */
  checklist?: { key: string; text: string; marks?: number }[]
  /** 學生版衍生：要點總分（toPublicDrawing 計算，入庫唔使寫）。 */
  totalMarks?: number
}

/** 材料題子題（MC 或短答）。correct／accept／answer_text 係答案鍵。 */
export interface StimulusSubQuestion {
  key: string
  text: string
  kind: 'mc' | 'short'
  /** MC 選項（學生版次序由 server 洗牌，判分用文字比對）。 */
  options?: string[]
  /** ⚠️ 答案鍵：MC 正確選項文字。唔可以入學生 payload。 */
  correct?: string
  /** ⚠️ 答案鍵：短答可接受寫法（正規化後逐一比；唔中交自評唔判錯）。 */
  accept?: string[]
  /** ⚠️ 答案鍵：參考答案（列印答案卷顯示；accept 缺省時作判分依據）。 */
  answer_text?: string
  marks?: number
}

/**
 * 材料題刺激材料。圖表／地圖以結構化數據描述、前端原創 SVG 繪製
 * （唔接受任意 SVG 字串，防注入；唔抄考評局材料）。image 只接受站內路徑
 * 或 https 連結（原創／生成圖），alt 必填俾無障礙同列印說明。
 */
export interface StimulusMaterial {
  kind: 'chart' | 'map' | 'image'
  title?: string
  caption?: string
  /** 無障礙文字說明（必填）。 */
  alt: string
  chart?: {
    type: 'bar' | 'line'
    labels: string[]
    values: number[]
    unit?: string
    seriesLabel?: string
  }
  map?: {
    /** x／y 係 0–100 相對座標；kind 決定標記形狀。 */
    features: { label: string; x: number; y: number; kind?: 'point' | 'area' | 'line' }[]
    /** 簡化邊界多邊形（0–100 相對座標點列），原創示意地圖用。 */
    outline?: { x: number; y: number }[]
  }
  image?: { src: string }
}

export interface StimulusSpec {
  title?: string
  stimulus: StimulusMaterial
  subQuestions: StimulusSubQuestion[]
}

/** 程式碼逐行填空一格。accept／answer_text 係答案鍵。 */
export interface CodeBlank {
  key: string
  /** 呢格對應 starterCode 第幾行（1 起計，顯示提示用）。 */
  line?: number
  prompt?: string
  /** ⚠️ 答案鍵：可接受寫法（正規化：NFKC、摺空格、細階、去尾分號）。 */
  accept?: string[]
  /** ⚠️ 答案鍵：參考寫法（列印答案卷顯示；accept 缺省時作判分依據）。 */
  answer_text?: string
  marks?: number
}

/**
 * ICT pseudocode／程式碼題。安全申報：唔執行學生或題目程式碼——
 * server 同瀏覽器都唔 eval；判分只係逐行填空＋預期輸出文字比對，
 * 唔驗證程式真係行得通，題目設計要令填空位有封閉式答案。
 */
export interface CodeSpec {
  title?: string
  language: 'pseudocode' | 'python' | 'javascript'
  /** 已俾嘅程式碼骨架，填空位以 ____ 或註解標示。 */
  starterCode: string
  blanks: CodeBlank[]
  /** ⚠️ 答案鍵：預期輸出（學生版剔除 accept／answer_text，只留 marks）。 */
  expectedOutput?: { accept?: string[]; answer_text?: string; marks?: number }
}

/** 五線譜一個音符。pitch 形如 'C4'／'F#5'／'Bb3'；原創樂譜，唔抄指定曲目。 */
export interface StaffNote {
  pitch: string
  duration: 'whole' | 'half' | 'quarter' | 'eighth'
}

/**
 * 五線譜題：原創樂譜以結構化音符描述、前端 SVG 繪譜。
 * 無音頻，唔係聆聽練習（介面同列印都要標明）。
 */
export interface StaffNotationSpec {
  title?: string
  clef: 'treble' | 'bass'
  keySignature?: string
  timeSignature?: string
  notes: StaffNote[]
  subQuestions: StimulusSubQuestion[]
}

// ── Short free-text answer ────────────────────────────────────────────────────
// A few words to one line (a formula, a value, a definition). NEVER auto-graded:
// after submit we reveal the reference answer and the student self-marks. See the
// honesty rule in the three-in-one spec — no "AI marking / 100% accurate" claims.
export interface TextQuestion {
  id: string
  type: 'text'
  subject: string
  topic: string
  topicZh: string
  topicEn?: string
  framework: string
  frameworkZh: string
  frameworkEn?: string
  frameworkEmoji: string
  difficulty: Difficulty
  year: number
  content: string
  contentEn?: string
  /** 題目附圖（看圖題）；冇圖就缺省。見 QuestionImage。 */
  image?: QuestionImage
  referenceAnswer: string // revealed after submit; student self-marks against it
  referenceAnswerEn?: string
  markingScheme?: string
  markingSchemeEn?: string
  explanation: string
  explanationEn?: string
  marks: number
  /**
   * 表格題格式（WP-024F §4）：`format: 'table'` 時 `table`／`tableEn` 載有
   * 逐格判分嘅表格規格（中文版／英文版，數字相同、標籤對譯）。
   * ⚠️ table 入面嘅 answer／answer_text／accept／formula 係答案鍵，
   * 俾學生前必須經 `toPublicTable()` 剔除，唔可以原樣入學生 payload。
   */
  format?: string
  table?: TableSpec
  tableEn?: TableSpec
  /** 配對／填空／真假子格式規格（format 為 'matching'／'cloze'／
   *  'true_false' 時載有；答案鍵俾學生前必須經 interactiveGrading.ts
   *  嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  matching?: MatchingSpec
  matchingEn?: MatchingSpec
  cloze?: ClozeSpec
  clozeEn?: ClozeSpec
  trueFalse?: TrueFalseSpec
  trueFalseEn?: TrueFalseSpec
  /** 排序／標籤／筆記子格式規格（format 為 'ordering'／'labelling'／
   *  'note_taking' 時載有；答案鍵俾學生前必須經 interactiveGrading.ts
   *  嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  ordering?: OrderingSpec
  orderingEn?: OrderingSpec
  labelling?: LabellingSpec
  labellingEn?: LabellingSpec
  noteTaking?: NoteTakingSpec
  noteTakingEn?: NoteTakingSpec
  /** 繪圖／材料／程式碼／五線譜子格式規格（format 為 'drawing'／
   *  'stimulus'／'code'／'staff_notation' 時載有；答案鍵俾學生前必須經
   *  writtenFormatsGrading.ts 嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  drawing?: DrawingSpec
  drawingEn?: DrawingSpec
  stimulus?: StimulusSpec
  stimulusEn?: StimulusSpec
  code?: CodeSpec
  codeEn?: CodeSpec
  staffNotation?: StaffNotationSpec
  staffNotationEn?: StaffNotationSpec
  knowledge_tags?: string[]
  difficulty_level?: number
  question_subtype?: 'calculation' | 'concept' | 'scenario'
  expected_seconds?: number
  /** Optional form/modality labels. Missing on older questions; never a crash. */
  blueprint?: QuestionBlueprint | PublicBlueprint
}

// ── Long / structured response ──────────────────────────────────────────────────
// Multi-line working (LQ, structured chemistry/physics). Optional KaTeX in the answer.
// Self-assessed on a 3-level scale (full / partial / none). Never auto-graded.
export interface LongQuestion {
  id: string
  type: 'long'
  subject: string
  topic: string
  topicZh: string
  topicEn?: string
  framework: string
  frameworkZh: string
  frameworkEn?: string
  frameworkEmoji: string
  difficulty: Difficulty
  year: number
  content: string
  contentEn?: string
  /** 題目附圖（看圖題）；冇圖就缺省。見 QuestionImage。 */
  image?: QuestionImage
  referenceAnswer: string // model answer (collapsible)
  referenceAnswerEn?: string
  markingScheme?: string // step marks / rubric (collapsible)
  markingSchemeEn?: string
  // 解題思路 —— 與 markingScheme 分工：評分準則說明如何給分，解題思路說明何以如此推想。
  // `TextQuestion` 一直設有此欄位，`LongQuestion` 遺漏，令首批長題入庫時 tsc 報錯
  // （promote 產出的物件帶有此欄，型別卻未宣告）。現補上，並於 LongQuestionCard 渲染。
  explanation?: string
  explanationEn?: string
  suggestedMinutes?: number
  marks: number
  /**
   * 表格題格式（WP-024F §4）：`format: 'table'` 時 `table`／`tableEn` 載有
   * 逐格判分嘅表格規格（中文版／英文版，數字相同、標籤對譯）。
   * ⚠️ table 入面嘅 answer／answer_text／accept／formula 係答案鍵，
   * 俾學生前必須經 `toPublicTable()` 剔除，唔可以原樣入學生 payload。
   */
  format?: string
  table?: TableSpec
  tableEn?: TableSpec
  /** 配對／填空／真假子格式規格（format 為 'matching'／'cloze'／
   *  'true_false' 時載有；答案鍵俾學生前必須經 interactiveGrading.ts
   *  嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  matching?: MatchingSpec
  matchingEn?: MatchingSpec
  cloze?: ClozeSpec
  clozeEn?: ClozeSpec
  trueFalse?: TrueFalseSpec
  trueFalseEn?: TrueFalseSpec
  /** 排序／標籤／筆記子格式規格（format 為 'ordering'／'labelling'／
   *  'note_taking' 時載有；答案鍵俾學生前必須經 interactiveGrading.ts
   *  嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  ordering?: OrderingSpec
  orderingEn?: OrderingSpec
  labelling?: LabellingSpec
  labellingEn?: LabellingSpec
  noteTaking?: NoteTakingSpec
  noteTakingEn?: NoteTakingSpec
  /** 繪圖／材料／程式碼／五線譜子格式規格（format 為 'drawing'／
   *  'stimulus'／'code'／'staff_notation' 時載有；答案鍵俾學生前必須經
   *  writtenFormatsGrading.ts 嘅 toPublic* 剔除，唔可以原樣入學生 payload）。 */
  drawing?: DrawingSpec
  drawingEn?: DrawingSpec
  stimulus?: StimulusSpec
  stimulusEn?: StimulusSpec
  code?: CodeSpec
  codeEn?: CodeSpec
  staffNotation?: StaffNotationSpec
  staffNotationEn?: StaffNotationSpec
  knowledge_tags?: string[]
  difficulty_level?: number
  question_subtype?: 'calculation' | 'concept' | 'scenario'
  expected_seconds?: number
  /** Optional form/modality labels. Missing on older questions; never a crash. */
  blueprint?: QuestionBlueprint | PublicBlueprint
}

// `Question` 為 MC 的別名，保留給明確只處理客觀題的呼叫點（練習流程、答題卡、
// 卷霸模擬卷、批改與等級預測）。
//
// 2026-07-31 更新：題庫本身已放寬為混合題型 —— `getSubjectQuestions()` 現時回傳
// `AnyQuestion[]`。原註釋所寫「static subject banks stay MC-only」及所提及的
// 「arena」（該功能連同 arenas／arena_participants／arena_answers 三表已刪除）
// 均已過時，故一併更正。需要只取 MC 者，請用 `getSubjectMCQuestions()`。
export type Question = MCQuestion
export type AnyQuestion = MCQuestion | TextQuestion | LongQuestion
export type SelfAssessment = 'correct' | 'wrong' | 'full' | 'partial' | 'none'

// 「書寫題」指沒有客觀對錯、由學生自評的題型。之所以獨立命名，是因為全站有一條
// 硬性規則隨此型別而行：**書寫題永不由機器批改，亦不計入客觀準確率與等級預測**
// （2026-07-31 Brian 拍板決策 ①）。凡出現此型別，即屬「主觀自評」範疇。
export type WrittenQuestion = TextQuestion | LongQuestion

export const isMCQuestion = (q: AnyQuestion): q is MCQuestion => q.type === 'mc'
export const isWrittenQuestion = (q: AnyQuestion): q is WrittenQuestion =>
  q.type === 'text' || q.type === 'long'

export interface Topic {
  id: string
  zh: string
  en?: string // English topic name (falls back to zh when absent)
  framework: string
  frameworkEn?: string // English framework label (falls back to framework when absent)
  emoji: string
  /**
   * 該課題【只計 MC】的題數。
   *
   * 何以須與 `count` 分開：課題入口 `/practice?subject=X&topic=Y` 走的是客觀題
   * 流程（見 `getQuestionsByTopic()` 只返 MC）。題庫自 2026-07-31 起收 text／long，
   * 於是可能出現「`count` 大於零、但並無任何 MC」的課題 —— 學生點入之後只會
   * 見到一份空白練習。故顯示課題 chips 時須以本欄判斷，而非 `count`。
   * 同樣由 `getSubjectTopics()` 即時計算。
   */
  mcCount?: number
  /**
   * 該課題【只計書寫題（text／long）】的題數。
   *
   * 何以須要：`mcCount` 用以濾除「有題而並無 MC」的課題，避免學生點入後只見
   * 空白練習。然而濾除之後，一個【僅有書寫題】的課題便完全失去入口 —— 題目
   * 確在題庫之內，練習頁 `?mode=long&topic=` 亦能服務，只是科目頁並無任何
   * 可供點擊之處。2026-08-27 中文科四個寫作課題共 46 題入庫後即時出現：
   * 四個課題各有 10 題，而科目頁一個亦不顯示。故課題 chips 須同時參照
   * `mcCount` 與本欄，由兩者決定該 chip 應連往 MC 卷（`?topic=`）抑或
   * 書寫卷（`?topic=&mode=long`）。同樣由 `getSubjectTopics()` 即時計算。
   */
  writtenCount?: number
  /**
   * 該課題的真實題數。
   *
   * ⚠️ 此數值由 `getSubjectTopics()` 於讀取時【按真實題庫即時計算】；curated
   * `*Topics` 陣列中所寫的值一律被覆蓋、不具效力，毋須人手維護。
   *
   * 理由：此數字為【用戶可見】內容（/subjects/[subject] 及 /paper-warrior 均有
   * 顯示），而人手維護的數值早已與題庫脫節 —— 2026-07-28 稽核發現 13 項不符，
   * 其中 math quadratic_equations 宣告 22 而實際為 278。向學生顯示失實數字
   * 有違「不虛構數據」原則，故改為衍生，恆常準確，新增試題亦無須另行修改。
   * （執行 `node scripts/qbank/topic-coverage.mjs` 可查看實況。）
   */
  count: number
}
