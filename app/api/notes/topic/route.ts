import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { loadBankByIds, loadSampledBank } from '@/lib/practice/bankCache'
import { buildTopicNote } from '@/lib/notes/notes'
import { noteCount } from '@/lib/practice/noteCount'
import { SUBJECT_TOPICS } from '@/data/questions/summary.generated'
import { readLiveBankCounts } from '@/lib/counts/server'
import type { ReverseLogEntry } from '@/lib/reverseLog'
import type { TopicStatEntry } from '@/lib/topicStats'
import { checkCatalogRateLimit } from '@/lib/practice/antiCheat'
import { resolveTopicAlias } from '@/lib/practice/subjectMap'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SUBJECT_ID = /^[a-z0-9-]{1,40}$/
const TOPIC_ID = /^[a-z0-9_]{1,80}$/

/**
 * POST /api/notes/topic
 * One topic note: counts, up to six trap excerpts, and explanations only for
 * questions this student already marked wrong. The full bank stays on the server.
 */
export async function POST(request: Request) {
  const read = await readJsonLimited<{
    subjectId?: unknown
    topicId?: unknown
    mistakes?: unknown
    attempted?: unknown
    wrong?: unknown
  }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: 'invalid_body' }, { status: read.status })

  const subjectId = read.value?.subjectId
  const topicId = read.value?.topicId
  if (typeof subjectId !== 'string' || !SUBJECT_ID.test(subjectId)) {
    return NextResponse.json({ error: 'invalid_subject' }, { status: 400 })
  }
  if (typeof topicId !== 'string' || !TOPIC_ID.test(topicId)) {
    return NextResponse.json({ error: 'invalid_topic' }, { status: 400 })
  }

  const fwd = request.headers.get('x-forwarded-for')
  const rateKey = `notes-topic:${fwd ? fwd.split(',')[0]?.trim() : request.headers.get('x-real-ip')?.trim() || 'unknown'}`
  const rate = checkCatalogRateLimit(rateKey, Date.now(), 30)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rate.retryAfterSeconds },
      { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }
  // 自報 mistakes 上限收緊：最多派 5 題 explanation，唔俾批量自報掃答案。
  const bankTopicId = resolveTopicAlias(subjectId, topicId) ?? topicId
  const topic = (SUBJECT_TOPICS[subjectId] ?? []).find((t) => t.id === bankTopicId)
  const counts = await readLiveBankCounts().catch(() => null)
  if (!counts) {
    return NextResponse.json({ error: 'bank_counts_unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } })
  }
  const topicCounts = counts.subjects[subjectId]?.topics[bankTopicId]
  if (!topicCounts) return NextResponse.json({ error: 'unknown_topic' }, { status: 404, headers: { 'cache-control': 'no-store' } })

  const mistakes = normalizeMistakes(read.value?.mistakes, topicId, topic?.zh ?? topicId)
  const attempted = noteCount(read.value?.attempted)
  const wrong = noteCount(read.value?.wrong)
  const stat =
    attempted === null
      ? undefined
      : ({ subjectId, topic: topicId, total: attempted, wrong: wrong ?? 0 } as TopicStatEntry)

  // Egress 減量（2026-12-18）：唔載入成科池。課題內固定 seed 抽 40 題
  // 攞陷阱段（同一課題每次同一組，穩定），學生錯題另外按 id 攞齊，
  // 唔會因為抽唔中就冇咗「你錯過嘅題」。總數／難度分佈下面用題數
  // RPC 真數覆蓋，唔受抽樣影響。
  const [sampled, mistakeQuestions] = await Promise.all([
    loadSampledBank(subjectId, {
      types: ['mc'],
      limit: 40,
      seed: `notes-topic:${subjectId}:${topicId}`,
      topic: bankTopicId,
    }),
    loadBankByIds(subjectId, mistakes.map((m) => m.questionId)),
  ])
  const bank = [...sampled]
  for (const q of mistakeQuestions) {
    if (!bank.some((b) => b.id === q.id)) bank.push(q)
  }
  const note = buildTopicNote(topicId, topic?.zh ?? topicId, topic?.emoji ?? '', bank, mistakes, stat)
  note.total = topicCounts.total
  note.difficulty = { easy: topicCounts.easy, medium: topicCounts.medium, hard: topicCounts.hard }
  return NextResponse.json({ note }, { headers: { 'cache-control': 'no-store' } })
}

function normalizeMistakes(value: unknown, topicId: string, topicZh: string): ReverseLogEntry[] {
  if (!Array.isArray(value)) return []
  const out: ReverseLogEntry[] = []
  for (const row of value.slice(0, 10)) {
    if (!row || typeof row !== 'object') continue
    const item = row as Record<string, unknown>
    if (typeof item.questionId !== 'string' || item.questionId.length === 0 || item.questionId.length > 120) continue
    const cause = item.cause === 'A' || item.cause === 'B' || item.cause === 'C' ? item.cause : null
    if (!cause) continue
    const ts = typeof item.ts === 'number' && Number.isFinite(item.ts) ? item.ts : 0
    out.push({
      subjectId: '',
      questionId: item.questionId,
      topic: typeof item.topic === 'string' ? item.topic.slice(0, 80) : topicZh,
      topicId: typeof item.topicId === 'string' ? item.topicId : topicId,
      cause,
      selected: '',
      correct: '',
      ts,
    })
  }
  return out
}
