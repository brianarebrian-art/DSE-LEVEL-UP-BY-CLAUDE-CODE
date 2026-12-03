/**
 * rubric-100-v1（政策日期 2026-12-03）。
 * 未經驗證、未經教師審核。不得寫入學生練習、目錄或批改。
 *
 * 前半是八維彙總：即時不合格覆蓋、70 分判 C、禁止整科預設 B、
 * 沒有已驗證官方 +10% 時的維度上限。
 * 後半把在練題上觀察到的欄位收成各維分數。證據不足就留空，整題 ungraded，
 * 不借用數學基準剖面，也不把整科填成 B。
 */
import { OFF_SYLLABUS_TOPIC_IDS, completenessOf, stemFingerprint } from './asset-map.ts'

export const METHOD_VERSION = 'rubric-100-v1'
export const POLICY_DATE = '2026-12-03'
export const DISCLAIMER_ZH =
  '這是未經核實、未經教師審核的 rubric-100-v1 評分。沒有套用到學生練習、目錄或批改。這不是官方考試統計，也不是已驗證的難度提升。'

export const NOT_APPLIED_ZH = '這些分級只供檢視。沒有用來隱藏 B 或其他題。學生練習池維持原樣。'
export const PREVIEW_FRAME_ZH =
  '內部預覽。正式環境回 404。未經驗證、未經教師審核。不是官方統計，也不是已驗證的難度提升。'
export const PREVIEW_TITLE_ZH = '在練題 100 分預覽分級'
export const HISTORY_NOTE_ZH =
  'data/loop-engineering/first-pass-abc 是 first-pass-abc-v1 的歷史產物，不是 rubric-100-v1 的分數，不得用作上架依據。'
export const SYLLABUS_NOTE_ZH =
  '課程對照用 docs/topic-syllabus-map-2027.md（2026-09-26 AI 對照，可能過時）。必修只表示課題名稱相符，不保證單題深度。'
export const SERVED_SET_DEFINITION_ZH =
  '在練題是所有 isActive 科目經 loadSubjectQuestions 在伺服器路徑取出的題目：靜態題庫合併機器閘與實名批次，套用難度覆寫，不套用全庫升級 overlay（只在明確傳入 skipUpgradeOverlay 為 false 時回滾套用），再以 withoutWithheld 只留下 published。不讀雲端鏡像，不補雲端缺少的題，也不刪雲端多出的題。題數必須與 TOTAL_QUESTIONS 相同。'

export const DIMENSIONS = [
  { id: 'curriculumAlignment', labelZh: '課程對應準確度', max: 20, unverifiedCap: 16 },
  { id: 'originalityCopyright', labelZh: '題目原創性與版權合規', max: 20, unverifiedCap: 16 },
  { id: 'logicAndAnswer', labelZh: '邏輯與答案正確性', max: 20, unverifiedCap: 14 },
  { id: 'difficultyAuthenticity', labelZh: '難度提升真實性', max: 15, unverifiedCap: 9 },
  { id: 'randomization', labelZh: '隨機化與防背題設計', max: 10, unverifiedCap: 10 },
  { id: 'senSafety', labelZh: 'SEN 友善與情緒安全', max: 5, unverifiedCap: 5 },
  { id: 'uxPresence', labelZh: '用戶體驗與臨場感', max: 5, unverifiedCap: 5 },
  { id: 'dataVerifiability', labelZh: '數據可驗證性', max: 5, unverifiedCap: 5 },
] as const

export type DimensionId = (typeof DIMENSIONS)[number]['id']

export const IMMEDIATE_FAIL_TYPES = [
  'copyright',
  'security',
  'privacy',
  'ambiguity',
  'wrong_answer',
] as const

export type ImmediateFailType = (typeof IMMEDIATE_FAIL_TYPES)[number]

/** 已確認並已收起的 8 條 C。本方法只記錄，不靠分級檔再收起一次。 */
export const CONFIRMED_WITHDRAWN_C = [
  { id: 'math_fl_ns04', subject: 'math' },
  { id: 'mb_n1_5_2', subject: 'math' },
  { id: 'zh_ch_106', subject: 'chinese' },
  { id: 'zh_ch_110', subject: 'chinese' },
  { id: 'zh_ch_112', subject: 'chinese' },
  { id: 'zh_ch_120', subject: 'chinese' },
  { id: 'en_gr_1', subject: 'english' },
  { id: 'en_gr_2', subject: 'english' },
] as const

export const WEEK58_ID_PREFIX = 'loop-w58-'
export const WEEK58_EXPECTED_COUNT = 200

/**
 * 練習頁呈現選擇題時會洗牌（lib/practice/publicQuestion.ts）。
 * 若這條路徑拆走，必須改為 false，否則隨機化維度會記一項已不存在的政策。
 */
export const PLATFORM_SHUFFLES_MC_DISPLAY = true

/** 機器證據層用的整數。未驗證上限由 scoreItem 再封一次，這裡不輸出超過上限的原始分。 */
export const MACHINE_POINTS = {
  curriculum: { compulsory: 16, elective: 12, prerequisite: 10, partial: 6, unseen: 0 },
  originalityPass: 16,
  originalityFail: 0,
  logicComplete: 14,
  logicMissingExplanation: 8,
  logicBlocking: 0,
  difficultyRecall: 3,
  difficultyPadded: 2,
  difficultyMid: 5,
  difficultyConditional: 6,
  difficultyMultistep: 7,
  difficultyIntegrated: 8,
  difficultyHigh: 9,
  randomizationMc: 6,
  randomizationWritten: 5,
  randomizationOptionNotes: 8,
  randomizationUniqueLongest: 3,
  randomizationPositional: 1,
  senClear: 4,
  senFigure: 2,
  senHarm: 0,
  uxClear: 4,
  uxFigureMissing: 1,
  uxBroken: 2,
  dataReasonable: 3,
  dataFail: 0,
} as const

export const RECALL_STEM_MAX = 48
export const PADDED_STEM_MIN = 1500

export const REASON_CODES = [
  'syllabus_topic_compulsory_unverified_depth',
  'syllabus_topic_elective',
  'syllabus_topic_prerequisite',
  'syllabus_topic_partial',
  'off_syllabus_topic',
  'syllabus_topic_unmapped',
  'copyright_source_flag',
  'duplicate_stem',
  'machine_internal_check_no_register',
  'originality_unscored',
  'structure_complete_correctness_unverified',
  'missing_explanation',
  'missing_stem',
  'missing_options',
  'invalid_or_duplicate_answer',
  'missing_answer',
  'duplicate_id',
  'unknown_item_type',
  'structure_proxy_unverified_not_official_plus10',
  'difficulty_unscored',
  'display_shuffle_fixed_stem',
  'written_no_option_shuffle',
  'option_notes_by_stored_index',
  'parameterized_variant',
  'unique_longest_correct',
  'positional_rationale',
  'option_order_policy_unknown',
  'sen_lexicon_clear_not_full_marks',
  'missing_figure_or_alt',
  'harmful_content',
  'sen_unscored',
  'readable_unverified',
  'figure_missing',
  'unbalanced_math',
  'stem_too_thin',
  'no_unverifiable_data_claim',
  'numbers_not_recomputed',
  'fabricated_official_statistic',
  'numeric_contradiction',
  'data_unscored',
  'score_70_banded_as_C',
  'immediate_fail',
  'incomplete_evidence',
  'copyright',
  'security',
  'privacy',
  'ambiguity',
  'wrong_answer',
] as const

export type ReasonCode = (typeof REASON_CODES)[number]

const REASON_SET = new Set<string>(REASON_CODES)

export function isConfirmedWithdrawnC(subject: string, id: string): boolean {
  return CONFIRMED_WITHDRAWN_C.some((row) => row.subject === subject && row.id === id)
}

export function rejectDefaultSubjectGrade(input: {
  reasonCodes?: readonly string[]
  defaultWholeSubjectTo?: string
}): void {
  if (input?.reasonCodes?.includes('pending_subject_baseline')) {
    throw new Error('rubric-100-v1 forbids pending_subject_baseline default-B')
  }
  if (input?.defaultWholeSubjectTo === 'B') {
    throw new Error('rubric-100-v1 forbids defaulting a whole subject to B')
  }
}

export function applyUnverifiedCap(
  dimensionId: string,
  score: number | null,
  teacherReviewed: boolean,
  options: { verifiedOfficialPlus10?: boolean } = {},
): number | null {
  const dim = DIMENSIONS.find((item) => item.id === dimensionId)
  if (!dim) throw new Error(`unknown dimension: ${dimensionId}`)
  if (score == null) return null
  if (!Number.isInteger(score) || score < 0 || score > dim.max) {
    throw new Error(`${dimensionId} must be an integer 0..${dim.max} or null`)
  }
  if (dimensionId === 'difficultyAuthenticity' && options.verifiedOfficialPlus10 !== true) {
    return Math.min(score, dim.unverifiedCap)
  }
  const cap = teacherReviewed ? dim.max : dim.unverifiedCap
  return Math.min(score, cap)
}

export function bandFromTotal(total: number): { grade: 'A' | 'B' | 'C'; reasonCodes: ReasonCode[] } {
  if (!Number.isInteger(total) || total < 0 || total > 100) {
    throw new Error('total must be an integer 0..100')
  }
  if (total >= 86) return { grade: 'A', reasonCodes: [] }
  if (total >= 71) return { grade: 'B', reasonCodes: [] }
  const reasonCodes: ReasonCode[] = total === 70 ? ['score_70_banded_as_C'] : []
  return { grade: 'C', reasonCodes }
}

export interface DimensionResult {
  score: number | null
  max: number
  capApplied: boolean
  unverified: boolean
}

export interface ScoredItem {
  id: string
  subject: string
  itemType: string
  topic: string
  grade: 'A' | 'B' | 'C' | 'ungraded'
  total: number | null
  bandReasonCodes: string[]
  immediateFailReasons: ImmediateFailType[]
  evidenceComplete: boolean
  unscoredDimensions: DimensionId[]
  dimensions: Record<DimensionId, DimensionResult>
  alreadyWithdrawn: boolean
  servingAction: 'remain_withdrawn' | 'candidate_only_no_serving_change' | 'stay_practiceable'
  unverified: true
  teacherReviewed: boolean
  verifiedDsePlus10: false
  officialStatistic: false
  appliedToStudentPool: false
  methodVersion: typeof METHOD_VERSION
  policyDate: typeof POLICY_DATE
}

export function scoreItem(input: {
  id: string
  subject: string
  itemType?: string
  topic?: string
  dimensionScores?: Partial<Record<DimensionId, number | null>>
  immediateFailReasons?: readonly string[]
  teacherReviewed?: boolean
  verifiedOfficialPlus10?: boolean
  reasonCodes?: readonly string[]
  defaultWholeSubjectTo?: string
}): ScoredItem {
  rejectDefaultSubjectGrade(input)
  if (input.verifiedOfficialPlus10) {
    throw new Error('verified official DSE +10% metric does not exist; do not set verifiedOfficialPlus10')
  }

  const teacherReviewed = input.teacherReviewed === true
  const immediateFailReasons = IMMEDIATE_FAIL_TYPES.filter((reason) =>
    (input.immediateFailReasons ?? []).includes(reason),
  )
  for (const reason of input.immediateFailReasons ?? []) {
    if (!IMMEDIATE_FAIL_TYPES.includes(reason as ImmediateFailType)) {
      throw new Error(`unknown immediate-fail reason: ${reason}`)
    }
  }

  const dimensionResults = {} as Record<DimensionId, DimensionResult>
  const unscored: DimensionId[] = []
  let total = 0
  let complete = true

  for (const dim of DIMENSIONS) {
    const raw = Object.hasOwn(input.dimensionScores ?? {}, dim.id)
      ? input.dimensionScores?.[dim.id] ?? null
      : null
    const capped = applyUnverifiedCap(dim.id, raw, teacherReviewed, { verifiedOfficialPlus10: false })
    dimensionResults[dim.id] = {
      score: capped,
      max: dim.max,
      capApplied: capped != null && raw != null && raw > capped,
      unverified: dim.id === 'difficultyAuthenticity' ? true : !teacherReviewed,
    }
    if (capped == null) {
      complete = false
      unscored.push(dim.id)
    } else {
      total += capped
    }
  }

  const flags = {
    unverified: true as const,
    teacherReviewed,
    verifiedDsePlus10: false as const,
    officialStatistic: false as const,
    appliedToStudentPool: false as const,
    methodVersion: METHOD_VERSION,
    policyDate: POLICY_DATE,
  } as const
  const alreadyWithdrawn = isConfirmedWithdrawnC(input.subject, input.id)
  const base = {
    id: input.id,
    subject: input.subject,
    itemType: input.itemType ?? '',
    topic: input.topic ?? '',
    dimensions: dimensionResults,
    alreadyWithdrawn,
    ...flags,
  }

  if (immediateFailReasons.length > 0) {
    return {
      ...base,
      grade: 'C',
      total: complete ? total : null,
      bandReasonCodes: ['immediate_fail'],
      immediateFailReasons: [...immediateFailReasons],
      evidenceComplete: complete,
      unscoredDimensions: unscored,
      servingAction: alreadyWithdrawn ? 'remain_withdrawn' : 'candidate_only_no_serving_change',
    }
  }

  if (!complete) {
    return {
      ...base,
      grade: 'ungraded',
      total: null,
      bandReasonCodes: ['incomplete_evidence'],
      immediateFailReasons: [],
      evidenceComplete: false,
      unscoredDimensions: unscored,
      servingAction: alreadyWithdrawn ? 'remain_withdrawn' : 'stay_practiceable',
    }
  }

  const banded = bandFromTotal(total)
  return {
    ...base,
    grade: banded.grade,
    total,
    bandReasonCodes: banded.reasonCodes,
    immediateFailReasons: [],
    evidenceComplete: true,
    unscoredDimensions: [],
    servingAction: alreadyWithdrawn ? 'remain_withdrawn' : 'candidate_only_no_serving_change',
  }
}

export function summarise(rows: readonly ScoredItem[]) {
  const byGrade = { A: 0, B: 0, C: 0, ungraded: 0 }
  for (const row of rows) byGrade[row.grade] += 1
  return {
    methodVersion: METHOD_VERSION,
    policyDate: POLICY_DATE,
    unverified: true as const,
    teacherReviewed: false as const,
    verifiedDsePlus10: false as const,
    officialStatistic: false as const,
    appliedToStudentPool: false as const,
    itemCount: rows.length,
    byGrade,
    confirmedWithdrawnCRecorded: rows.filter((row) => row.alreadyWithdrawn).length,
    disclaimerZh: DISCLAIMER_ZH,
  }
}

export type SyllabusClass = keyof typeof MACHINE_POINTS.curriculum

const CLASS_FROM_ZH: Record<string, SyllabusClass> = {
  必修: 'compulsory',
  選修: 'elective',
  前備: 'prerequisite',
  部分: 'partial',
  未見: 'unseen',
}

export interface SyllabusMap {
  byTopic: Map<string, SyllabusClass>
  subjects: string[]
  topicCount: number
  source: 'docs/topic-syllabus-map-2027.md'
  reviewedOn: '2026-09-26'
  unverified: true
}

export function parseSyllabusMap(markdown: string): SyllabusMap {
  const byTopic = new Map<string, SyllabusClass>()
  const subjects: string[] = []
  let subject = ''
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^### .+（`([a-z0-9-]+)`）\s*$/)
    if (heading) {
      subject = heading[1]
      subjects.push(subject)
      continue
    }
    if (!subject) continue
    const row = line.match(/^\| `([^`]+)` \| [^|]* \| [\d,]+ \| (必修|選修|前備|部分|未見) \|/)
    if (!row) continue
    const topic = row[1]
    const klass = CLASS_FROM_ZH[row[2]]
    const key = `${subject}\t${topic}`
    const previous = byTopic.get(key)
    if (previous && previous !== klass) {
      throw new Error(`syllabus map conflicts for ${subject}/${topic}`)
    }
    byTopic.set(key, klass)
  }
  if (byTopic.size === 0) throw new Error('syllabus map parsed no topics')
  return {
    byTopic,
    subjects,
    topicCount: byTopic.size,
    source: 'docs/topic-syllabus-map-2027.md',
    reviewedOn: '2026-09-26',
    unverified: true,
  }
}

export function lookupSyllabus(map: SyllabusMap, subject: string, topic: string): SyllabusClass | null {
  return map.byTopic.get(`${subject}\t${topic}`) ?? null
}

const KNOWN_ITEM_TYPES = new Set(['mc', 'text', 'long'])
const CURRENCY_ONLY = new Set(['bafs', 'economics'])
const FIGURE_REF = /下圖|附圖|見圖|圖中|如圖|圖\s*\d|figure\s*\d/i
const ASK = /解釋|為何|為什麼|比較|判斷|評論|說明|分析|評估|\b(?:explain|why|compare|justify|discuss|evaluate|analyse|analyze)\b/i
const CONDITIONAL = /若|已知|由此|因而|如果|假如|\b(?:given that|therefore|hence|suppose|assuming)\b|\bif\b/i
const SUBPART_SOURCE = '(?:^|\\n)\\s*[（(]\\s*[a-dA-D1-4]\\s*[）)]'
const POSITIONAL = [
  /第\s*[1-4一二三四]\s*個(?:干擾項|選項|答案)/,
  /最後一(?:個選項|個干擾項)/,
  /(?<![A-Za-z\\{(])[ABCD]\s*選項/,
  /選項\s*[ABCD](?![A-Za-z])/,
  /\b[Tt]he (?:first|second|third|fourth|last|final) (?:option|distractor)s?\b/,
  /\boptions? [ABCD]\b/,
  /\b[ABCD] (?:option|choice)s?\b/,
  /\b(?:choice|answer) [ABCD]\b/,
  /\b(?:last|final) (?:option|distractor|answer choice|choice)s?\b/i,
]
const OFFICIAL_PAPER = /(?:香港考試及評核局|考評局|HKEAA)\s*(?:20\d{2}\s*)?(?:試題|試卷|past paper|official paper)|(?:本|此|這)題(?:為|是|出自)\s*(?:20\d{2}\s*)?(?:HKDSE|DSE|文憑試)\s*(?:試題|試卷|真題)|20\d{2}\s*(?:HK)?DSE\b[^。\n]{0,40}\bQ\s*\d|\bPaper\s*\d+\s*Q\s*\d/i
const OFFICIAL_STAT = /(?:根據|依照|according to)\s*(?:香港考試及評核局|考評局|HKEAA)[^。\n]{0,16}(?:統計|數據|statistics|figures)/i
const CANDIDATE_RATE = /考生(?:得分率|及格率|合格率|百分比)\s*(?:為|是|達|約)\s*\d/
const HARMFUL = /你(?:真係|真是|這個|呢個)?(?:廢物|垃圾|低能)|kill yourself|\bkys\b/i
const HKID = /\b[A-Z]{1,2}\d{6}\([0-9A]\)/
const NUMERIC_CONTRADICTION = /已知\s*([A-Za-z])\s*=\s*(-?\d+(?:\.\d+)?)\s*[，,].{0,16}同時\s*\1\s*=\s*(-?\d+(?:\.\d+)?)/

export interface RubricSourceItem {
  id?: string
  topic?: string
  type?: string
  marks?: number | null
  content?: string
  contentEn?: string
  options?: string[]
  optionsEn?: string[]
  correctIndex?: number
  explanation?: string
  explanationEn?: string
  mcHack?: string
  mcHackEn?: string
  referenceAnswer?: string
  referenceAnswerEn?: string
  markingScheme?: string
  markingSchemeEn?: string
  optionNotes?: Array<{ optionId?: number; zh?: string; en?: string }>
  figure?: unknown
  image?: unknown
  imageUrl?: unknown
  diagram?: unknown
  optionSeed?: unknown
  option_seed?: unknown
  variantOf?: unknown
  /** 題庫 easy／medium／hard。機器不讀這個欄位。 */
  difficulty?: string
}

export interface RubricSignals {
  id: string
  subject: string
  itemType: string
  topic: string
  syllabusClass: SyllabusClass | null
  offSyllabusTopic: boolean
  originalityChecked: boolean
  duplicateStem: boolean
  duplicateId: boolean
  officialPaperMarker: boolean
  copyrightRegisterHit: boolean
  missingStem: boolean
  missingOptions: boolean
  invalidOrDuplicateAnswer: boolean
  missingAnswer: boolean
  missingExplanation: boolean
  unknownItemType: boolean
  figureReferencedWithoutAsset: boolean
  figureMissingAlt: boolean
  unbalancedMath: boolean
  stemCharCount: number
  subpartCount: number
  asksExplanation: boolean
  hasConditional: boolean
  marks: number | null
  uniqueLongestCorrect: boolean
  positionalRationale: boolean
  hasOptionNotes: boolean
  optionShufflePolicyKnown: boolean
  parameterizedVariant: boolean
  senChecked: boolean
  harmfulContent: boolean
  privacyLeak: boolean
  claimsOfficialStatistic: boolean
  numericClaim: boolean
  numericContradiction: boolean
  teacherReviewed: boolean
}

export interface ExtractContext {
  subject: string
  duplicateStem: boolean
  duplicateId: boolean
  syllabusClass: SyllabusClass | null
  optionShufflePolicyKnown: boolean
  copyrightRegisterKeys?: readonly string[]
}

const LATEX_TO_VISUAL: Array<[RegExp, string]> = [
  [/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1/$2'],
  [/\\sqrt\s*\{([^{}]*)\}/g, '√$1'],
  [/\\(?:text|mathrm|operatorname)\s*\{([^{}]*)\}/g, '$1'],
  [/\\[a-zA-Z]+/g, 'x'],
  [/[{}$^_\\]/g, ''],
  [/\s+/g, ''],
]

/** 與 scripts/qbank/_gate.mjs 的 visualLength 對齊。最長選項閘的門檻不在這裡放寬。 */
export function visualLength(value: string): number {
  let out = String(value)
  for (const [re, rep] of LATEX_TO_VISUAL) {
    re.lastIndex = 0
    out = out.replace(re, rep)
  }
  return out.length
}

export function correctIsUniqueLongest(options: readonly string[], correctIndex: number): boolean {
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) return false
  if (options.length < 2) return false
  const lengths = options.map((option) => visualLength(option))
  const max = Math.max(...lengths)
  if (lengths.filter((length) => length === max).length !== 1) return false
  return lengths[correctIndex] === max
}

function optionListUsable(options: readonly string[] | undefined, correctIndex: number): options is readonly string[] {
  return Array.isArray(options) &&
    options.length >= 2 &&
    correctIndex >= 0 &&
    correctIndex < options.length &&
    options.every((option) => option.trim().length > 0)
}

/** 中文或英文選項任一側，正確項是唯一最長，即算。英文練習讀 optionsEn。 */
export function displayedCorrectIsUniqueLongest(
  options: readonly string[] | undefined,
  optionsEn: readonly string[] | undefined,
  correctIndex: number,
): boolean {
  if (!Number.isInteger(correctIndex)) return false
  return [options, optionsEn].some((list) =>
    optionListUsable(list, correctIndex) && correctIsUniqueLongest(list, correctIndex),
  )
}

export function hasPositionalOptionReference(text: string): boolean {
  return POSITIONAL.some((pattern) => pattern.test(text))
}

export function hasOfficialPaperMarker(text: string): boolean {
  const pattern = new RegExp(OFFICIAL_PAPER.source, 'gi')
  for (const match of text.matchAll(pattern)) {
    const before = text.slice(Math.max(0, (match.index ?? 0) - 12), match.index ?? 0)
    if (/不是|並非|並不是|not\s+/i.test(before)) continue
    return true
  }
  return false
}

export function hasHarmfulContent(text: string): boolean {
  return HARMFUL.test(text)
}

export function hasPrivacyLeak(text: string): boolean {
  return HKID.test(text)
}

export function hasOfficialStatisticClaim(text: string): boolean {
  for (const pattern of [OFFICIAL_STAT, CANDIDATE_RATE]) {
    const match = pattern.exec(text)
    if (!match) continue
    const before = text.slice(Math.max(0, match.index - 24), match.index)
    if (/不是|並非|並不是|非官方|not\s+(?:an?\s+)?official/i.test(before)) continue
    return true
  }
  return false
}

export function hasNumericContradiction(text: string): boolean {
  const match = NUMERIC_CONTRADICTION.exec(text)
  return Boolean(match && match[2] !== match[3])
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function assetMissingAlt(value: unknown): boolean {
  if (!value) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  const alt = record.alt ?? record.altText ?? record.ariaLabel
  return !hasText(alt)
}

function unbalancedMath(text: string, subject: string): boolean {
  if (CURRENCY_ONLY.has(subject)) return false
  const stripped = text.replace(/\\\$/g, '')
  return (stripped.match(/\$/g) ?? []).length % 2 === 1
}

export function fingerprintKeys(item: { content?: string; contentEn?: string }): string[] {
  const keys: string[] = []
  const zh = stemFingerprint(item.content)
  const en = stemFingerprint(item.contentEn)
  if (zh) keys.push(`zh:${zh}`)
  if (en) keys.push(`en:${en}`)
  return keys
}

export function extractSignals(item: RubricSourceItem, context: ExtractContext): RubricSignals {
  const id = item.id ?? ''
  const topic = item.topic ?? ''
  const itemType = item.type ?? ''
  const stemZh = item.content?.trim() ?? ''
  const stemEn = item.contentEn?.trim() ?? ''
  const stem = stemZh.length >= stemEn.length ? stemZh : stemEn
  const isMc = itemType === 'mc'
  const known = KNOWN_ITEM_TYPES.has(itemType)
  const completeness = completenessOf({
    id,
    topic,
    type: itemType || 'unknown',
    content: stemZh || stemEn,
    options: item.options,
    correctIndex: item.correctIndex,
    explanation: item.explanation,
    referenceAnswer: item.referenceAnswer,
    markingScheme: item.markingScheme,
    figure: item.figure,
    image: item.image,
    imageUrl: item.imageUrl,
    diagram: item.diagram,
  })
  const prose = [
    stemZh,
    stemEn,
    item.explanation,
    item.explanationEn,
    item.mcHack,
    item.mcHackEn,
    item.referenceAnswer,
    item.referenceAnswerEn,
    item.markingScheme,
    item.markingSchemeEn,
    ...(item.optionNotes ?? []).flatMap((note) => [note.zh, note.en]),
  ].filter((part): part is string => typeof part === 'string' && part.length > 0).join('\n')
  const mentionsFigure = FIGURE_REF.test(stemZh) || FIGURE_REF.test(stemEn)
  const assets = [item.figure, item.image, item.imageUrl, item.diagram]
  const hasAsset = assets.some((asset) => Boolean(asset))
  const optionNotes = item.optionNotes ?? []
  const options = item.options ?? []
  const noteIds = new Set(optionNotes.map((note) => note.optionId))
  const hasOptionNotes = isMc && options.length > 0 && optionNotes.length === options.length &&
    options.every((_, index) => noteIds.has(index))
  const registerKey = `${context.subject}\t${id}`

  return {
    id,
    subject: context.subject,
    itemType,
    topic,
    syllabusClass: context.syllabusClass,
    offSyllabusTopic: context.subject === 'math' && (OFF_SYLLABUS_TOPIC_IDS as readonly string[]).includes(topic),
    originalityChecked: true,
    duplicateStem: context.duplicateStem,
    duplicateId: context.duplicateId,
    officialPaperMarker: hasOfficialPaperMarker(prose),
    copyrightRegisterHit: (context.copyrightRegisterKeys ?? []).includes(registerKey),
    missingStem: stem.length === 0,
    missingOptions: isMc && completeness.options === 'missing',
    invalidOrDuplicateAnswer: isMc && !completeness.answer,
    missingAnswer: known && !isMc && !hasText(item.referenceAnswer) && !hasText(item.referenceAnswerEn),
    missingExplanation: !hasText(item.explanation) && !hasText(item.explanationEn) &&
      !hasText(item.markingScheme) && !hasText(item.markingSchemeEn),
    unknownItemType: !known,
    figureReferencedWithoutAsset: mentionsFigure && !hasAsset,
    figureMissingAlt: hasAsset && assets.some((asset) => assetMissingAlt(asset)),
    unbalancedMath: unbalancedMath(prose, context.subject),
    stemCharCount: stem.replace(/\s+/g, '').length,
    subpartCount: stem.match(new RegExp(SUBPART_SOURCE, 'g'))?.length ?? 0,
    asksExplanation: ASK.test(stem),
    hasConditional: CONDITIONAL.test(stem),
    marks: typeof item.marks === 'number' ? item.marks : null,
    uniqueLongestCorrect: isMc && Number.isInteger(item.correctIndex)
      ? displayedCorrectIsUniqueLongest(item.options, item.optionsEn, item.correctIndex as number)
      : false,
    positionalRationale: hasPositionalOptionReference(prose),
    hasOptionNotes,
    optionShufflePolicyKnown: context.optionShufflePolicyKnown,
    parameterizedVariant: item.optionSeed != null || item.option_seed != null || item.variantOf != null,
    senChecked: true,
    harmfulContent: hasHarmfulContent(prose),
    privacyLeak: hasPrivacyLeak(prose),
    claimsOfficialStatistic: hasOfficialStatisticClaim(prose),
    numericClaim: /\d/.test(stem),
    numericContradiction: hasNumericContradiction(prose),
    teacherReviewed: false,
  }
}

function curriculumReason(signals: RubricSignals): ReasonCode {
  if (signals.offSyllabusTopic) return 'off_syllabus_topic'
  if (signals.syllabusClass == null) return 'syllabus_topic_unmapped'
  if (signals.syllabusClass === 'compulsory') return 'syllabus_topic_compulsory_unverified_depth'
  if (signals.syllabusClass === 'elective') return 'syllabus_topic_elective'
  if (signals.syllabusClass === 'prerequisite') return 'syllabus_topic_prerequisite'
  if (signals.syllabusClass === 'partial') return 'syllabus_topic_partial'
  return 'off_syllabus_topic'
}

function difficultyScore(signals: RubricSignals): number | null {
  if (signals.missingStem || signals.stemCharCount <= 0) return null
  const recall = signals.itemType === 'mc' &&
    signals.stemCharCount < RECALL_STEM_MAX &&
    signals.subpartCount === 0 &&
    !signals.asksExplanation &&
    !signals.hasConditional
  const padded = signals.stemCharCount >= PADDED_STEM_MIN &&
    signals.subpartCount === 0 &&
    !signals.asksExplanation &&
    !signals.hasConditional
  if (padded) return MACHINE_POINTS.difficultyPadded
  if (recall) return MACHINE_POINTS.difficultyRecall
  let score: number = MACHINE_POINTS.difficultyMid
  if (signals.hasConditional || signals.asksExplanation) score = MACHINE_POINTS.difficultyConditional
  if (signals.subpartCount >= 2 || (signals.itemType !== 'mc' && (signals.marks ?? 0) >= 5)) {
    score = MACHINE_POINTS.difficultyMultistep
  }
  if (signals.subpartCount >= 2 && (signals.hasConditional || signals.asksExplanation)) {
    score = MACHINE_POINTS.difficultyIntegrated
  }
  if (signals.subpartCount >= 3 && signals.asksExplanation && (signals.marks ?? 0) >= 8) {
    score = MACHINE_POINTS.difficultyHigh
  }
  return score
}

export interface Assessment {
  scored: ScoredItem
  reasonCodes: ReasonCode[]
  fileRow: GradeFileRow
}

export interface GradeFileRow {
  id: string
  subject: string
  itemType: string
  topic: string
  grade: ScoredItem['grade']
  total: number | null
  reasonCodes: ReasonCode[]
  dimensions: Record<DimensionId, number | null>
  methodVersion: typeof METHOD_VERSION
}

const GRADE_ROW_KEYS = ['id', 'subject', 'itemType', 'topic', 'grade', 'total', 'reasonCodes', 'dimensions', 'methodVersion'] as const
const ASCII_TOKEN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const IDENTIFIER = /^[^\n\r\t。？！；：「」$\\]{1,64}$/

export function assessSignals(signals: RubricSignals): Assessment {
  const reasonCodes: ReasonCode[] = []
  const dimensionScores: Partial<Record<DimensionId, number | null>> = {}

  reasonCodes.push(curriculumReason(signals))
  dimensionScores.curriculumAlignment = signals.offSyllabusTopic
    ? MACHINE_POINTS.curriculum.unseen
    : signals.syllabusClass == null
      ? null
      : MACHINE_POINTS.curriculum[signals.syllabusClass]

  if (!signals.originalityChecked) {
    dimensionScores.originalityCopyright = null
    reasonCodes.push('originality_unscored')
  } else if (signals.officialPaperMarker || signals.copyrightRegisterHit) {
    dimensionScores.originalityCopyright = MACHINE_POINTS.originalityFail
    reasonCodes.push('copyright_source_flag')
  } else if (signals.duplicateStem) {
    dimensionScores.originalityCopyright = MACHINE_POINTS.originalityFail
    reasonCodes.push('duplicate_stem')
  } else {
    dimensionScores.originalityCopyright = MACHINE_POINTS.originalityPass
    reasonCodes.push('machine_internal_check_no_register')
  }

  const blocking = signals.missingStem || signals.missingOptions || signals.invalidOrDuplicateAnswer ||
    signals.missingAnswer || signals.duplicateId || signals.unknownItemType
  if (signals.missingStem) reasonCodes.push('missing_stem')
  if (signals.missingOptions) reasonCodes.push('missing_options')
  if (signals.invalidOrDuplicateAnswer) reasonCodes.push('invalid_or_duplicate_answer')
  if (signals.missingAnswer) reasonCodes.push('missing_answer')
  if (signals.duplicateId) reasonCodes.push('duplicate_id')
  if (signals.unknownItemType) reasonCodes.push('unknown_item_type')
  if (blocking) dimensionScores.logicAndAnswer = MACHINE_POINTS.logicBlocking
  else if (signals.missingExplanation) {
    dimensionScores.logicAndAnswer = MACHINE_POINTS.logicMissingExplanation
    reasonCodes.push('missing_explanation')
  } else {
    dimensionScores.logicAndAnswer = MACHINE_POINTS.logicComplete
    reasonCodes.push('structure_complete_correctness_unverified')
  }

  const difficulty = difficultyScore(signals)
  dimensionScores.difficultyAuthenticity = difficulty
  reasonCodes.push(difficulty == null ? 'difficulty_unscored' : 'structure_proxy_unverified_not_official_plus10')

  const randomizationKnown = signals.optionShufflePolicyKnown || signals.positionalRationale ||
    signals.hasOptionNotes || signals.uniqueLongestCorrect || signals.parameterizedVariant ||
    (signals.itemType !== 'mc' && signals.itemType !== '')
  if (!randomizationKnown) {
    dimensionScores.randomization = null
    reasonCodes.push('option_order_policy_unknown')
  } else {
    let score: number = signals.itemType === 'mc' ? MACHINE_POINTS.randomizationMc : MACHINE_POINTS.randomizationWritten
    reasonCodes.push(signals.itemType === 'mc' ? 'display_shuffle_fixed_stem' : 'written_no_option_shuffle')
    if (signals.hasOptionNotes) {
      score = MACHINE_POINTS.randomizationOptionNotes
      reasonCodes.push('option_notes_by_stored_index')
    }
    if (signals.parameterizedVariant) {
      score = Math.min(10, score + 1)
      reasonCodes.push('parameterized_variant')
    }
    if (signals.uniqueLongestCorrect) {
      score = Math.min(score, MACHINE_POINTS.randomizationUniqueLongest)
      reasonCodes.push('unique_longest_correct')
    }
    if (signals.positionalRationale) {
      score = MACHINE_POINTS.randomizationPositional
      reasonCodes.push('positional_rationale')
    }
    dimensionScores.randomization = score
  }

  if (!signals.senChecked) {
    dimensionScores.senSafety = null
    reasonCodes.push('sen_unscored')
  } else if (signals.harmfulContent) {
    dimensionScores.senSafety = MACHINE_POINTS.senHarm
    reasonCodes.push('harmful_content')
  } else if (signals.figureReferencedWithoutAsset || signals.figureMissingAlt) {
    dimensionScores.senSafety = MACHINE_POINTS.senFigure
    reasonCodes.push('missing_figure_or_alt')
  } else {
    dimensionScores.senSafety = MACHINE_POINTS.senClear
    reasonCodes.push('sen_lexicon_clear_not_full_marks')
  }

  if (signals.missingStem) {
    dimensionScores.uxPresence = MACHINE_POINTS.logicBlocking
    reasonCodes.push('stem_too_thin')
  } else if (signals.figureReferencedWithoutAsset) {
    dimensionScores.uxPresence = MACHINE_POINTS.uxFigureMissing
    reasonCodes.push('figure_missing')
  } else if (signals.unbalancedMath || signals.stemCharCount < 8) {
    dimensionScores.uxPresence = MACHINE_POINTS.uxBroken
    reasonCodes.push(signals.unbalancedMath ? 'unbalanced_math' : 'stem_too_thin')
  } else {
    dimensionScores.uxPresence = MACHINE_POINTS.uxClear
    reasonCodes.push('readable_unverified')
  }

  if (signals.missingStem) {
    dimensionScores.dataVerifiability = null
    reasonCodes.push('data_unscored')
  } else if (signals.claimsOfficialStatistic) {
    dimensionScores.dataVerifiability = MACHINE_POINTS.dataFail
    reasonCodes.push('fabricated_official_statistic')
  } else if (signals.numericContradiction) {
    dimensionScores.dataVerifiability = MACHINE_POINTS.dataFail
    reasonCodes.push('numeric_contradiction')
  } else if (signals.numericClaim) {
    dimensionScores.dataVerifiability = MACHINE_POINTS.dataReasonable
    reasonCodes.push('numbers_not_recomputed')
  } else {
    dimensionScores.dataVerifiability = MACHINE_POINTS.dataReasonable
    reasonCodes.push('no_unverifiable_data_claim')
  }

  const immediate = new Set<ImmediateFailType>()
  if (signals.officialPaperMarker || signals.copyrightRegisterHit) immediate.add('copyright')
  if (signals.harmfulContent) immediate.add('security')
  if (signals.privacyLeak) immediate.add('privacy')
  if (blocking) immediate.add('ambiguity')
  if (signals.numericContradiction) immediate.add('ambiguity')
  if (signals.claimsOfficialStatistic) immediate.add('wrong_answer')

  const scored = scoreItem({
    id: signals.id,
    subject: signals.subject,
    itemType: signals.itemType,
    topic: signals.topic,
    dimensionScores,
    immediateFailReasons: [...immediate],
    teacherReviewed: signals.teacherReviewed,
  })
  for (const code of scored.bandReasonCodes) reasonCodes.push(code as ReasonCode)
  for (const code of scored.immediateFailReasons) reasonCodes.push(code)
  const ordered = REASON_CODES.filter((code) => reasonCodes.includes(code))
  const fileRow = toGradeFileRow(scored, ordered)
  return { scored, reasonCodes: ordered, fileRow }
}

export function toGradeFileRow(scored: ScoredItem, reasonCodes: readonly ReasonCode[]): GradeFileRow {
  const dimensions = {} as Record<DimensionId, number | null>
  for (const dim of DIMENSIONS) dimensions[dim.id] = scored.dimensions[dim.id].score
  const row: GradeFileRow = {
    id: scored.id,
    subject: scored.subject,
    itemType: scored.itemType || 'unknown',
    topic: scored.topic,
    grade: scored.grade,
    total: scored.total,
    reasonCodes: [...reasonCodes],
    dimensions,
    methodVersion: METHOD_VERSION,
  }
  assertGradeFileRow(row)
  return row
}

export function assertGradeFileRow(row: GradeFileRow): void {
  const keys = Object.keys(row)
  if (keys.length !== GRADE_ROW_KEYS.length || GRADE_ROW_KEYS.some((key, index) => keys[index] !== key)) {
    throw new Error(`grade row keys rejected for ${row.subject}/${row.id || '(empty id)'}`)
  }
  if (!IDENTIFIER.test(row.id) || !IDENTIFIER.test(row.topic)) {
    throw new Error(`grade identifier rejected for ${row.subject} (id ${row.id.length}, topic ${row.topic.length})`)
  }
  for (const token of [row.subject, row.itemType, row.grade, row.methodVersion]) {
    if (!ASCII_TOKEN.test(token)) throw new Error(`grade token rejected for ${row.subject}/${row.id}`)
  }
  if (row.methodVersion !== METHOD_VERSION) throw new Error(`unexpected method version on ${row.subject}/${row.id}`)
  const dimensionKeys = Object.keys(row.dimensions)
  if (dimensionKeys.length !== DIMENSIONS.length || DIMENSIONS.some((dim, index) => dimensionKeys[index] !== dim.id)) {
    throw new Error(`dimension keys rejected for ${row.subject}/${row.id}`)
  }
  for (const dim of DIMENSIONS) {
    const score = row.dimensions[dim.id]
    if (score == null) continue
    if (!Number.isInteger(score) || score < 0 || score > dim.max) {
      throw new Error(`dimension score rejected for ${row.subject}/${row.id}/${dim.id}`)
    }
  }
  for (const reason of row.reasonCodes) {
    if (!REASON_SET.has(reason)) throw new Error(`reason code rejected for ${row.subject}/${row.id}`)
  }
  const packed = JSON.stringify(row)
  if (/[。？！]/.test(packed) || /"(?:content|contentEn|options|explanation|stem|referenceAnswer|markingScheme)"/.test(packed)) {
    throw new Error(`grade row leaked prose for ${row.subject}/${row.id}`)
  }
}

export interface PoolImpact {
  served: number
  verifiedTeacherReviewedA: number
  wouldRemainIfOnlyVerifiedA: number
  wouldLeavePracticeIfOnlyVerifiedA: number
  wouldRemainIfUnverifiedBStoredAndNewCWithdrawn: number
  noteZh: string
}

export function describePoolImpact(input: {
  served: number
  byGrade: { A: number; B: number; C: number; ungraded: number }
  verifiedTeacherReviewedA: number
}): PoolImpact {
  const wouldRemain = input.verifiedTeacherReviewedA
  const wouldLeave = input.served - wouldRemain
  const remainIfStored = input.byGrade.ungraded
  const noteZh =
    `在練題 ${input.served}。A ${input.byGrade.A}、B ${input.byGrade.B}、C ${input.byGrade.C}、未評 ${input.byGrade.ungraded}。` +
    `已驗證且教師審核的 A 是 ${input.verifiedTeacherReviewedA}。` +
    `若日後只上架已驗證 A，練習池會由 ${input.served} 變為 ${wouldRemain}，離開練習的是 ${wouldLeave}。` +
    `若未驗證 B 留倉、未驗證 C 收起，而未驗證 A 亦不上架，練習池會剩下未評的 ${remainIfStored}。本輪不改上架。`
  return {
    served: input.served,
    verifiedTeacherReviewedA: input.verifiedTeacherReviewedA,
    wouldRemainIfOnlyVerifiedA: wouldRemain,
    wouldLeavePracticeIfOnlyVerifiedA: wouldLeave,
    wouldRemainIfUnverifiedBStoredAndNewCWithdrawn: remainIfStored,
    noteZh,
  }
}

export function serialiseJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`
}

export function isRubric100GradeRouteHidden(env?: {
  VERCEL_ENV?: string
  NODE_ENV?: string
}): boolean {
  const vercelEnv = env ? env.VERCEL_ENV : process.env.VERCEL_ENV
  const nodeEnv = env ? env.NODE_ENV : process.env.NODE_ENV
  return vercelEnv === 'production' || (vercelEnv == null && nodeEnv === 'production')
}

export const PREVIEW_LABELS = {
  served: '在練題',
  method: '方法版本',
  policyDate: '政策日期',
  subjects: '分科題數',
  subject: '科目',
  items: '題數',
  ungraded: '未評',
  verifiedA: '已驗證 A',
  candidates: '新候選 C',
  withdrawn: '已確認並已收起、不在在練題的 C',
  impact: '若日後收窄上架',
  none: '0 條',
} as const
