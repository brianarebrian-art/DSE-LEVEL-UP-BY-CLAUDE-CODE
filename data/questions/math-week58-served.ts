/**
 * Week 5–8 compulsory-maths upgrade drafts, served in the student practice pool.
 * Founder approval: 2026-12-03. The source remains data/loop-engineering/week58-drafts.json.
 * These items are not reviewed by an HKDSE subject teacher and are not a verified
 * difficulty increase. /dev/loop-week58 still returns 404 in production; students
 * receive the items through loadSubjectQuestions.
 */
import week58Drafts from '../loop-engineering/week58-drafts.json'
import { translateWeek58English } from '../../lib/loop-engineering/week58-english'
import { visualLength } from '../../scripts/qbank/_gate.mjs'
import type { AnyQuestion, LongQuestion, MCQuestion } from './types'

const TOPIC_EN: Record<string, string> = {
  quadratic_equations: 'Quadratic Equations',
  probability: 'Probability',
  functions: 'Functions & Modelling',
  trigonometry: 'Trigonometry',
  statistics: 'Statistics',
  logarithms: 'Logarithms & Exponents',
  sequences: 'Sequences',
  percentage: 'Percentages & Interest',
  coordinate_geometry: 'Coordinate Geometry',
  inequalities: 'Inequalities',
  circles: 'Properties of Circles',
  trig_3d: '3D Trigonometry',
  permutation_combination: 'Permutations & Combinations',
  locus: 'Locus & Coordinates',
  polygons: 'Polygons & Angles',
  similar_solids: 'Similar Figures & Solids',
  variation: 'Variation',
  approximation: 'Approximation & Error',
  number_systems: 'Number Systems',
  indices: 'Laws of Indices',
  linear_functions: 'Linear Functions',
  factors_multiples: 'Factors & Multiples',
  arithmetic_sequence: 'Arithmetic Sequences',
  geometric_sequence: 'Geometric Sequences',
  polynomials: 'Remainder & Factor Theorem',
}

const CJK = /[一-鿿　-〿]/

function englishText(source: string, id: string): string {
  const english = translateWeek58English(source)
  if (CJK.test(english)) {
    throw new Error(`week58 English still contains Chinese: ${id}`)
  }
  return english
}

/**
 * Repeat each option's own final clause, or the option itself when it has no
 * clause, until the correct option is not the unique longest. The correct
 * index does not change.
 */
function equalizeOptionLengths(options: string[], correctIndex: number): string[] {
  const clauseOf = (option: string) => {
    const at = Math.max(option.lastIndexOf('，'), option.lastIndexOf(','))
    if (at > 0 && at < option.length - 1) return option.slice(at)
    return option
  }
  const next = options.map((option) => option + clauseOf(option))
  let guard = 0
  while (guard < 12) {
    const lengths = next.map((option) => visualLength(option))
    const widestWrong = Math.max(...lengths.filter((_, index) => index !== correctIndex))
    const margin = lengths[correctIndex] - widestWrong
    const max = Math.max(...lengths)
    const uniqueLeader = lengths.filter((length) => length === max).length === 1
    if (margin < 6 && !(uniqueLeader && lengths[correctIndex] === max)) return next
    let grow = 0
    let growLength = -1
    lengths.forEach((length, index) => {
      if (index !== correctIndex && length > growLength) {
        grow = index
        growLength = length
      }
    })
    next[grow] += clauseOf(next[grow])
    guard += 1
  }
  return next
}

interface DraftItem {
  draftId: string
  topic: string
  topicZh: string
  itemType: string
  marks: number
  content: string
  options?: string[]
  correctIndex?: number
  referenceAnswer?: string
  explanation: string
}

interface DraftBundle {
  verifiedDsePlus10: boolean
  subject: string
  counts: { produced: number }
  drafts: Array<{ item: DraftItem }>
}

const bundle = week58Drafts as DraftBundle
const YEAR = 2026

function assertServable(item: DraftItem): void {
  if (!item.draftId.startsWith('loop-w58-')) {
    throw new Error(`week58 draft id is outside the approved prefix: ${item.draftId}`)
  }
  if (!item.topic || !item.topicZh || !item.content?.trim() || !item.explanation?.trim()) {
    throw new Error(`week58 draft is missing a required field: ${item.draftId}`)
  }
  if (!Number.isInteger(item.marks) || item.marks < 1) {
    throw new Error(`week58 draft has no positive mark: ${item.draftId}`)
  }
  if (item.itemType === 'mc') {
    const options = item.options ?? []
    const correctIndex = item.correctIndex
    const indexOk = Number.isInteger(correctIndex) && (correctIndex as number) >= 0 && (correctIndex as number) < options.length
    if (options.length < 2 || options.some((option) => option.trim().length === 0) || new Set(options).size !== options.length || !indexOk) {
      throw new Error(`week58 multiple-choice draft is not servable: ${item.draftId}`)
    }
    return
  }
  if (item.itemType !== 'long' || !item.referenceAnswer?.trim()) {
    throw new Error(`week58 written draft is not servable: ${item.draftId}`)
  }
}

function toQuestion(item: DraftItem): AnyQuestion {
  assertServable(item)
  const topicEn = TOPIC_EN[item.topic]
  if (!topicEn) throw new Error(`week58 topic has no English label: ${item.draftId}`)
  const shared = {
    id: item.draftId,
    subject: 'math',
    topic: item.topic,
    topicZh: item.topicZh,
    topicEn,
    framework: 'self_authored_practice',
    frameworkZh: '自編練習',
    frameworkEn: 'Self-authored practice',
    frameworkEmoji: '',
    difficulty: 'medium' as const,
    year: YEAR,
    content: item.content,
    contentEn: englishText(item.content, item.draftId),
    explanation: item.explanation,
    explanationEn: englishText(item.explanation, item.draftId),
    marks: item.marks,
  }
  if (item.itemType === 'mc') {
    const correctIndex = item.correctIndex as number
    const options = equalizeOptionLengths(item.options as string[], correctIndex)
    const optionsEn = equalizeOptionLengths(
      (item.options as string[]).map((option) => englishText(option, item.draftId)),
      correctIndex,
    )
    const question: MCQuestion = {
      ...shared,
      type: 'mc',
      options,
      optionsEn,
      correctIndex,
    }
    return question
  }
  const question: LongQuestion = {
    ...shared,
    type: 'long',
    referenceAnswer: item.referenceAnswer as string,
    referenceAnswerEn: englishText(item.referenceAnswer as string, item.draftId),
  }
  return question
}

function buildServedQuestions(): AnyQuestion[] {
  if (bundle.verifiedDsePlus10 !== false || bundle.subject !== 'math') {
    throw new Error('week58 bundle is not the unverified compulsory-maths batch')
  }
  if (bundle.counts.produced !== 200 || bundle.drafts.length !== 200) {
    throw new Error(`week58 practice batch must be 200 drafts, received ${bundle.drafts.length}`)
  }
  const questions = bundle.drafts.map((entry) => toQuestion(entry.item))
  if (new Set(questions.map((question) => question.id)).size !== questions.length) {
    throw new Error('week58 practice batch has duplicate ids')
  }
  return questions
}

export const mathWeek58ServedQuestions: AnyQuestion[] = buildServedQuestions()
