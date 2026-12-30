import { randomBytes, randomUUID } from 'node:crypto'
import { optionsHaveFixedLabels } from '@/lib/optionNotes'

export type Section = 'section_a' | 'section_b' | 'other'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type TimeMode = 'standard' | 'sen_25' | 'sen_50' | 'custom'

export interface ExamOption {
  optionId: string
  text: string
}

export interface ExamQuestion {
  id: string
  versionId: string
  subjectId: string
  paperCode: string
  topicId: string
  section: Section
  difficulty: Difficulty
  itemType: 'mc'
  score: number
  text: string
  options: ExamOption[]
  correctOptionId: string
}

export interface SectionRule {
  count: number
  difficulties?: Partial<Record<Difficulty, number>>
}

export interface PaperRules {
  totalQuestions: number
  sections: Partial<Record<Section, SectionRule>>
}

export interface PriorQuestion {
  questionId: string
  lastAnsweredAt: string
}

export interface ShuffledOption extends ExamOption {
  displayLabel: 'A' | 'B' | 'C' | 'D'
}

export interface AssembledItem {
  questionId: string
  questionVersionId: string
  topicId: string
  section: Section
  difficulty: Difficulty
  displayOrder: number
  originalOptionOrder: string[]
  shuffledOptionOrder: string[]
  options: ShuffledOption[]
  correctOptionId: string
  correctDisplayLabel: 'A' | 'B' | 'C' | 'D'
}

export interface AssembledPaper {
  paperId: string
  seed: string
  versionId: string
  paperCode: string
  repeatedQuestionIds: string[]
  items: AssembledItem[]
}

const LABELS = ['A', 'B', 'C', 'D'] as const
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

function hashSeed(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function seededRandom(seed: string): () => number {
  let state = hashSeed(seed) || 0x9e3779b9
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(input: readonly T[], random: () => number): T[] {
  const result = [...input]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function randomPaperSuffix(): string {
  const bytes = randomBytes(6)
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('')
}

export function createRandomSeed(): string {
  return randomBytes(16).toString('hex')
}

export function createPaperId(subject: string, paper: string, date = new Date()): string {
  const subjectToken = subject.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12)
  const paperToken = paper.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 12)
  if (!subjectToken || !paperToken || Number.isNaN(date.getTime())) {
    throw new Error('invalid_paper_id_input')
  }
  const ymd = `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`
  return `DSELU-${subjectToken}-${paperToken}-${ymd}-${randomPaperSuffix()}`
}

function validateQuestion(question: ExamQuestion): void {
  if (!question.id || !question.versionId || !question.topicId) throw new Error('invalid_question_identity')
  if (!Number.isFinite(question.score) || question.score <= 0) throw new Error(`invalid_question_score:${question.id}`)
  if (question.options.length !== 4) throw new Error(`question_must_have_four_options:${question.id}`)
  const optionIds = question.options.map((option) => option.optionId)
  if (new Set(optionIds).size !== optionIds.length || optionIds.some((id) => !id)) {
    throw new Error(`invalid_option_ids:${question.id}`)
  }
  if (!optionIds.includes(question.correctOptionId)) throw new Error(`answer_key_not_in_options:${question.id}`)
}

function validateRules(rules: PaperRules): void {
  const configuredTotal = Object.values(rules.sections).reduce((sum, section) => sum + (section?.count ?? 0), 0)
  if (!Number.isInteger(rules.totalQuestions) || rules.totalQuestions < 1 || configuredTotal !== rules.totalQuestions) {
    throw new Error('paper_rule_total_mismatch')
  }
  for (const [sectionName, rule] of Object.entries(rules.sections)) {
    if (!rule || !Number.isInteger(rule.count) || rule.count < 0) throw new Error(`invalid_section_rule:${sectionName}`)
    if (!rule.difficulties) continue
    const difficultyTotal = Object.values(rule.difficulties).reduce((sum, count) => sum + (count ?? 0), 0)
    if (difficultyTotal !== rule.count) throw new Error(`difficulty_quota_mismatch:${sectionName}`)
  }
}

function chooseCandidates(
  pool: ExamQuestion[],
  count: number,
  difficultyQuotas: Partial<Record<Difficulty, number>> | undefined,
  alreadyChosen: Set<string>,
  priorByQuestion: Map<string, string>,
  random: () => number,
): ExamQuestion[] {
  const chosen: ExamQuestion[] = []
  const candidates = pool.filter((question) => !alreadyChosen.has(question.id))
  const recentFirst = (left: ExamQuestion, right: ExamQuestion) => {
    const leftDate = priorByQuestion.get(left.id)
    const rightDate = priorByQuestion.get(right.id)
    if (leftDate === undefined) return rightDate === undefined ? 0 : -1
    if (rightDate === undefined) return 1
    return Date.parse(leftDate) - Date.parse(rightDate)
  }
  const take = (items: ExamQuestion[], needed: number) => {
    if (needed <= 0) return
    const sorted = shuffle([...items], random).sort(recentFirst)
    for (const question of sorted) {
      if (chosen.length >= count || needed <= 0) break
      if (alreadyChosen.has(question.id)) continue
      alreadyChosen.add(question.id)
      chosen.push(question)
      needed -= 1
    }
  }

  if (difficultyQuotas) {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const need = difficultyQuotas[difficulty] ?? 0
      const bucket = candidates.filter((question) => question.difficulty === difficulty)
      take(bucket, Math.min(need, bucket.length))
    }
  }

  if (chosen.length < count) {
    const unused = candidates.filter((question) => !alreadyChosen.has(question.id))
    take(unused, count - chosen.length)
  }

  // 只在唯一題不足時重用舊題；優先重用最久未做的題目。已在本卷的 ID 仍會排除。
  if (chosen.length < count) {
    const repeatPool = pool
      .filter((question) => !alreadyChosen.has(question.id))
      .sort(recentFirst)
    take(repeatPool, count - chosen.length)
  }
  return chosen
}

export function assemblePaper(input: {
  subjectCode: string
  paperCode: string
  paperVersionId: string
  rules: PaperRules
  questions: ExamQuestion[]
  priorQuestions: PriorQuestion[]
  seed: string
  date?: Date
}): AssembledPaper {
  const { subjectCode, paperCode, paperVersionId, rules, questions, priorQuestions, seed } = input
  if (!seed || !paperVersionId || !subjectCode || !paperCode) throw new Error('missing_paper_identity')
  validateRules(rules)
  const eligible = questions.filter((question) => question.subjectId === subjectCode && question.paperCode === paperCode)
  eligible.forEach(validateQuestion)
  const uniqueQuestionIds = new Set(eligible.map((question) => question.id))
  if (uniqueQuestionIds.size !== eligible.length) throw new Error('duplicate_question_id_in_bank')

  const priorByQuestion = new Map<string, string>()
  for (const prior of priorQuestions) {
    const timestamp = Date.parse(prior.lastAnsweredAt)
    if (!prior.questionId || !Number.isFinite(timestamp)) throw new Error('invalid_question_history')
    const old = priorByQuestion.get(prior.questionId)
    if (!old || Date.parse(old) < timestamp) priorByQuestion.set(prior.questionId, prior.lastAnsweredAt)
  }

  const random = seededRandom(seed)
  const chosenIds = new Set<string>()
  const picked: ExamQuestion[] = []
  for (const section of ['section_a', 'section_b', 'other'] as const) {
    const rule = rules.sections[section]
    if (!rule) continue
    const sectionPool = eligible.filter((question) => question.section === section)
    const sectionPicked = chooseCandidates(sectionPool, rule.count, rule.difficulties, chosenIds, priorByQuestion, random)
    picked.push(...sectionPicked)
  }
  if (picked.length !== rules.totalQuestions) {
    throw new Error(`question_pool_insufficient:${picked.length}/${rules.totalQuestions}`)
  }

  const randomized = shuffle(picked, random)
  const items = randomized.map((question, index): AssembledItem => {
    const shuffledOptions = optionsHaveFixedLabels(question.options.map((o) => o.text)) ? [...question.options] : shuffle(question.options, random)
    const correctOptionIndex = shuffledOptions.findIndex((option) => option.optionId === question.correctOptionId)
    if (correctOptionIndex < 0) throw new Error(`answer_key_mapping_failed:${question.id}`)
    return {
      questionId: question.id,
      questionVersionId: question.versionId,
      topicId: question.topicId,
      section: question.section,
      difficulty: question.difficulty,
      displayOrder: index + 1,
      originalOptionOrder: question.options.map((option) => option.optionId),
      shuffledOptionOrder: shuffledOptions.map((option) => option.optionId),
      options: shuffledOptions.map((option, optionIndex) => ({
        ...option,
        displayLabel: LABELS[optionIndex],
      })),
      correctOptionId: question.correctOptionId,
      correctDisplayLabel: LABELS[correctOptionIndex],
    }
  })

  const selectedIds = new Set(items.map((item) => item.questionId))
  if (selectedIds.size !== items.length) throw new Error('duplicate_question_in_assembled_paper')
  const historyIds = new Set(priorQuestions.map((prior) => prior.questionId))
  return {
    paperId: createPaperId(subjectCode, paperCode, input.date),
    seed,
    versionId: paperVersionId,
    paperCode,
    repeatedQuestionIds: items.map((item) => item.questionId).filter((id) => historyIds.has(id)),
    items,
  }
}

export function getPlannedDurationSeconds(baseMinutes: number, timeMode: TimeMode, customPercent?: number): number {
  if (!Number.isInteger(baseMinutes) || baseMinutes <= 0) throw new Error('invalid_base_duration')
  let percent = 100
  if (timeMode === 'sen_25') percent = 125
  if (timeMode === 'sen_50') percent = 150
  if (timeMode === 'custom') {
    if (!Number.isFinite(customPercent) || (customPercent ?? 0) < 100 || (customPercent ?? 0) > 300) {
      throw new Error('invalid_custom_time_percent')
    }
    percent = customPercent as number
  }
  return Math.ceil(baseMinutes * 60 * percent / 100)
}

export function isAttemptExpired(startedAt: string, durationSeconds: number, now = Date.now()): boolean {
  const start = Date.parse(startedAt)
  if (!Number.isFinite(start) || !Number.isInteger(durationSeconds) || durationSeconds <= 0) {
    throw new Error('invalid_attempt_timer')
  }
  return now >= start + durationSeconds * 1000
}

export function createAttemptId(): string {
  return randomUUID()
}
