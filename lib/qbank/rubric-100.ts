/**
 * 100-point DSE Level Up Question Quality & Gating Rubric.
 *
 * Dimensions (total = 100):
 *  1. 課程對應準確度 (curriculumAlignment): 20
 *  2. 題目原創性與版權合規 (originalityCopyright): 20
 *  3. 邏輯與答案正確性 (logicCorrectness): 20
 *  4. 難度提升真實性 (difficultyAuthenticity): 15
 *  5. 隨機化與防背題設計 (randomizationAntiRote): 10
 *  6. SEN 友善與情緒安全 (senEmotionalSafety): 5
 *  7. 用戶體驗與臨場感 (uxExamRealism): 5
 *  8. 數據可驗證性 (dataVerifiability): 5
 *
 * Grades:
 *  - A (86-100, 0 instant-C): Ready for students.
 *  - B (71-85, 0 instant-C): Keep in repo, withhold from students until upgraded & verified to A.
 *  - C (0-70 or any instant-C): Purge.
 */

export type GradeABC = 'A' | 'B' | 'C'

export interface ScoreBreakdown {
  curriculumAlignment: number // max 20
  originalityCopyright: number // max 20
  logicCorrectness: number // max 20
  difficultyAuthenticity: number // max 15
  randomizationAntiRote: number // max 10
  senEmotionalSafety: number // max 5
  uxExamRealism: number // max 5
  dataVerifiability: number // max 5
}

export type InstantCCategory =
  | 'copyright'
  | 'safety'
  | 'privacy'
  | 'ambiguity'
  | 'wrong_answer'

export interface QuestionScoreResult {
  id: string
  subject: string
  topic: string
  type: string
  totalScore: number
  breakdown: ScoreBreakdown
  grade: GradeABC
  instantCReasons: Array<{ category: InstantCCategory; code: string }>
  deductions: string[]
}

export interface ScoringContext {
  subject: string
  validTopics: ReadonlySet<string>
  hiddenTopics: ReadonlySet<string>
  duplicateStem: boolean
  duplicateId: boolean
  reviewedByHuman: boolean
  ledgerEntry?: { sigma_lift?: number; plus10_structural_pass?: boolean }
}

const COPYRIGHT_RE =
  /HKEAA|考評局|香港考試及評核局|HKDSE\s*20\d{2}|歷屆試題|past\s*paper|copyright\s*©|版權所有/i
const SAFETY_RE = new RegExp(
  [
    ['你', '很差'].join(''),
    ['你一定', '失敗'].join(''),
    ['你不夠', '努力'].join(''),
    ['你好', '廢'].join(''),
    ['廢', '柴'].join(''),
    ['失敗', '者'].join(''),
    ['無藥', '可救'].join(''),
    ['冇得', '救'].join(''),
    'stu' + 'pid',
    'idi' + 'ot',
    '<scr' + 'ipt',
    'javas' + 'cript:',
  ].join('|'),
  'i',
)
const PRIVACY_RE =
  /\b[A-Z]{1,2}\d{6}\([0-9A]\)|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|(?<!\d)(?:5|6|9)\d{7}(?!\d)/
const POSREF_RE =
  /第[一二三四]個?選項|選項\s*[ABCD](?![a-zA-Z])|最後一項|首兩項|前兩項|above\s+option|option\s+[ABCD]\b/i
const BANNED_OPTION_RE = /以上皆是|以上皆非|all of the above|none of the above/i
const FIGURE_REF_RE = /下圖|附圖|見圖|圖中|如圖|圖\s*\d|figure\s*\d/i

const OUT_OF_SYLLABUS_MATH = /洛必達|羅必達|l['']?h[oô]pital|偏微分|偏導(數|函數)|partial (differentiation|derivative)|常態分佈|常態分布|常態變量/i
const OUT_OF_SYLLABUS_ECON = /公共財(?!政)|企業家才能|公共物品|收入(需求)?彈性|交叉彈性|點彈性|income[ -]elasticity|cross[ -](price )?elasticity|point elasticity/i
const BANNED_GLOBAL_TERMS = /公共財(?!政)|企業家才能|期會成本/

function hasUnbalancedLatex(text: string): boolean {
  const cleaned = text.replace(/\\\$/g, '')
  const count = (cleaned.match(/\$/g) ?? []).length
  return count % 2 !== 0
}

function normOption(s: string): string {
  const t = s.trim()
  const n = Number(t)
  return t !== '' && Number.isFinite(n) ? `num:${n}` : `str:${t.replace(/\s+/g, ' ').toLowerCase()}`
}

function checkInstantC(
  q: Record<string, unknown>,
  ctx: ScoringContext,
): Array<{ category: InstantCCategory; code: string }> {
  const reasons: Array<{ category: InstantCCategory; code: string }> = []
  const content = String(q.content ?? '')
  const expl = String(q.explanation ?? '')
  const ref = String(q.referenceAnswer ?? '')
  const opts = Array.isArray(q.options) ? q.options.map(String) : []
  const fullText = `${content}\n${opts.join('\n')}\n${expl}\n${ref}`

  if (COPYRIGHT_RE.test(fullText)) {
    reasons.push({ category: 'copyright', code: 'copyright_or_past_paper_marker' })
  }
  if (SAFETY_RE.test(fullText)) {
    reasons.push({ category: 'safety', code: 'unsafe_or_shaming_content' })
  }
  if (PRIVACY_RE.test(fullText)) {
    reasons.push({ category: 'privacy', code: 'pii_pattern_detected' })
  }
  if (ctx.duplicateId) {
    reasons.push({ category: 'ambiguity', code: 'duplicate_id' })
  }
  if (ctx.duplicateStem) {
    reasons.push({ category: 'ambiguity', code: 'duplicate_stem' })
  }
  if (hasUnbalancedLatex(content) || hasUnbalancedLatex(expl) || opts.some(hasUnbalancedLatex)) {
    reasons.push({ category: 'ambiguity', code: 'unbalanced_latex' })
  }
  if (FIGURE_REF_RE.test(content) && !(q.figure || q.image || q.imageUrl || q.diagram)) {
    reasons.push({ category: 'ambiguity', code: 'figure_referenced_without_asset' })
  }
  if (q.type === 'mc') {
    if (opts.length < 4) {
      reasons.push({ category: 'wrong_answer', code: 'mc_options_lt_4' })
    } else {
      const normed = opts.map(normOption)
      if (new Set(normed).size !== opts.length || opts.some((o) => !o.trim())) {
        reasons.push({ category: 'ambiguity', code: 'duplicate_or_empty_options' })
      }
      if (opts.some((o) => BANNED_OPTION_RE.test(o))) {
        reasons.push({ category: 'ambiguity', code: 'banned_all_or_none_option' })
      }
    }
    const ci = q.correctIndex
    if (typeof ci !== 'number' || !Number.isInteger(ci) || ci < 0 || ci >= opts.length) {
      reasons.push({ category: 'wrong_answer', code: 'invalid_correct_index' })
    }
    if (POSREF_RE.test(expl)) {
      reasons.push({ category: 'ambiguity', code: 'positional_rationale_reference' })
    }
  } else if (q.type === 'text' || q.type === 'long') {
    if (!ref.trim()) {
      reasons.push({ category: 'wrong_answer', code: 'missing_reference_answer' })
    }
  } else {
    reasons.push({ category: 'wrong_answer', code: 'unknown_item_type' })
  }

  if (content.trim().length < 8) {
    reasons.push({ category: 'wrong_answer', code: 'stem_too_short' })
  }
  if (/NaN|undefined|Infinity/.test(fullText) && ctx.subject !== 'ict' && ctx.subject !== 'math') {
    reasons.push({ category: 'wrong_answer', code: 'undefined_or_nan_leak' })
  }
  if (BANNED_GLOBAL_TERMS.test(fullText)) {
    reasons.push({ category: 'wrong_answer', code: 'banned_hkeaa_term' })
  }
  if (ctx.subject === 'economics' && OUT_OF_SYLLABUS_ECON.test(fullText)) {
    reasons.push({ category: 'wrong_answer', code: 'econ_out_of_syllabus_or_term' })
  }
  if (['math', 'm1', 'm2'].includes(ctx.subject) && OUT_OF_SYLLABUS_MATH.test(fullText)) {
    reasons.push({ category: 'wrong_answer', code: 'math_out_of_syllabus_or_term' })
  }

  return reasons
}

function scoreCurriculum(q: Record<string, unknown>, ctx: ScoringContext, deductions: string[]): number {
  let score = 20
  const topic = String(q.topic ?? '')
  if (!topic || ctx.hiddenTopics.has(topic)) {
    deductions.push('hidden_or_missing_topic(-10)')
    score -= 10
  } else if (ctx.validTopics.size > 0 && !ctx.validTopics.has(topic)) {
    deductions.push('unmapped_topic(-4)')
    score -= 4
  }
  if (typeof q.marks !== 'number' || (q.marks as number) <= 0) {
    deductions.push('invalid_marks(-3)')
    score -= 3
  }
  if (!q.framework) {
    deductions.push('missing_framework(-2)')
    score -= 2
  }
  return Math.max(0, score)
}

function scoreOriginality(q: Record<string, unknown>, ctx: ScoringContext, deductions: string[]): number {
  let score = 20
  const id = String(q.id ?? '')
  const content = String(q.content ?? '')
  if (ctx.duplicateStem) {
    deductions.push('duplicate_stem(-15)')
    score -= 15
  }
  const isParamOrUpgraded =
    id.includes('_') && (Boolean(ctx.ledgerEntry?.plus10_structural_pass) || content.length >= 40)
  if (!isParamOrUpgraded) {
    deductions.push('low_originality_signal(-4)')
    score -= 4
  }
  if (content.replace(/\s+/g, '').length < 25) {
    deductions.push('short_rote_like_stem(-4)')
    score -= 4
  }
  return Math.max(0, score)
}

function scoreLogic(q: Record<string, unknown>, deductions: string[]): number {
  let score = 20
  const expl = String(q.explanation ?? '')
  const ref = String(q.referenceAnswer ?? '')
  if (q.type === 'mc') {
    if (expl.trim().length < 20) {
      deductions.push('thin_explanation(-5)')
      score -= 5
    }
  } else {
    if (ref.trim().length < 10) {
      deductions.push('thin_reference_answer(-5)')
      score -= 5
    }
    if (expl.trim().length < 15 && !String(q.markingScheme ?? '').trim()) {
      deductions.push('missing_marking_or_explanation(-4)')
      score -= 4
    }
  }
  return Math.max(0, score)
}

function scoreDifficulty(q: Record<string, unknown>, ctx: ScoringContext, deductions: string[]): number {
  let score = 7 // baseline for valid DSE question
  const content = String(q.content ?? '')
  const expl = String(q.explanation ?? '')
  const subparts = (content.match(/\([a-d]\)/g) ?? []).length
  const hasConditional = /若|已知|假設|設|由此|if|given|suppose/i.test(content)
  const hasTrap = /常見|易錯|混淆|誤以為|陷阱|注意|misconception|trap/i.test(expl)
  if (subparts >= 1 || hasConditional) score += 3
  if (hasTrap || Boolean(q.mcHack)) score += 2
  if (ctx.ledgerEntry?.plus10_structural_pass && (ctx.ledgerEntry.sigma_lift ?? 0) >= 0.4) score += 2
  if (q.difficulty === 'hard' || q.difficulty === 'medium') score += 1
  if (score < 12) deductions.push(`limited_difficulty_depth(-${15 - score})`)
  return Math.min(15, score)
}

function scoreRandomization(q: Record<string, unknown>, deductions: string[]): number {
  let score = 6
  if (q.type === 'mc') {
    const opts = Array.isArray(q.options) ? q.options.map(String) : []
    const lens = opts.map((o) => o.length)
    const max = Math.max(...lens, 0)
    const min = Math.min(...lens, 0)
    if (max > min * 3 && max - min > 40) {
      deductions.push('option_length_skew(-3)')
      score -= 3
    } else {
      score += 2
    }
    if (Array.isArray(q.optionNotes) && q.optionNotes.length === opts.length) {
      score += 2
    } else {
      deductions.push('no_per_option_notes(-2)')
    }
  } else {
    score = 8
  }
  return Math.max(0, Math.min(10, score))
}

function scoreSenAndUx(
  q: Record<string, unknown>,
  ctx: ScoringContext,
  deductions: string[],
): { sen: number; ux: number; verifiability: number } {
  let sen = 5
  const content = String(q.content ?? '')
  if (/(?<![a-zA-Z0-9])1[a-zA-Z](?![a-zA-Z0-9])/.test(content)) {
    deductions.push('redundant_1x_coeff(-1)')
    sen -= 1
  }

  let ux = 3
  if (q.contentEn && q.explanationEn) ux += 1
  else deductions.push('missing_bilingual_fields(-1)')
  if (q.mcHack || q.steps || q.markingScheme || q.suggestedMinutes) ux += 1
  else deductions.push('no_hack_steps_or_rubric(-1)')

  let verifiability = 3
  if (typeof q.year === 'number' && (q.year as number) >= 2020) verifiability += 1
  else deductions.push('missing_recent_year(-1)')
  if (ctx.reviewedByHuman || ctx.ledgerEntry?.plus10_structural_pass) verifiability += 1
  else deductions.push('unverified_provenance(-1)')

  return {
    sen: Math.max(0, sen),
    ux: Math.min(5, ux),
    verifiability: Math.min(5, verifiability),
  }
}

export function scoreQuestion100(q: Record<string, unknown>, ctx: ScoringContext): QuestionScoreResult {
  const deductions: string[] = []
  const instantCReasons = checkInstantC(q, ctx)
  const curriculumAlignment = scoreCurriculum(q, ctx, deductions)
  const originalityCopyright = scoreOriginality(q, ctx, deductions)
  const logicCorrectness = scoreLogic(q, deductions)
  const difficultyAuthenticity = scoreDifficulty(q, ctx, deductions)
  const randomizationAntiRote = scoreRandomization(q, deductions)
  const { sen, ux, verifiability } = scoreSenAndUx(q, ctx, deductions)

  const totalScore =
    curriculumAlignment +
    originalityCopyright +
    logicCorrectness +
    difficultyAuthenticity +
    randomizationAntiRote +
    sen +
    ux +
    verifiability

  let grade: GradeABC = 'C'
  if (instantCReasons.length === 0) {
    if (totalScore >= 86) grade = 'A'
    else if (totalScore >= 71) grade = 'B'
  }

  return {
    id: String(q.id ?? ''),
    subject: ctx.subject,
    topic: String(q.topic ?? ''),
    type: String(q.type ?? 'unknown'),
    totalScore,
    breakdown: {
      curriculumAlignment,
      originalityCopyright,
      logicCorrectness,
      difficultyAuthenticity,
      randomizationAntiRote,
      senEmotionalSafety: sen,
      uxExamRealism: ux,
      dataVerifiability: verifiability,
    },
    grade,
    instantCReasons,
    deductions,
  }
}
