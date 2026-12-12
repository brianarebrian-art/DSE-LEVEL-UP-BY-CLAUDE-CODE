import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { assertNoAnswerLeak } from '@/lib/practice/serverSession'
import { loadMcBank, loadWrittenBank } from '@/lib/practice/bankCache'
import { projectPaperMc, projectPaperWritten } from '@/lib/practice/publicQuestion'
import {
  buildPaper,
  buildWrittenSection,
  encodePaperCode,
  PAPER_DIFFICULTY_PRESETS,
  type PaperDifficultyPreset,
  type PaperSpec,
} from '@/lib/paper/paper'
import { canPrintPaper } from '@/lib/paper/printAccess'
import { resolveTopicAlias } from '@/lib/practice/subjectMap'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SUBJECT_ID = /^[a-z0-9-]{1,40}$/
const TOPIC_ID = /^[a-z0-9_]{0,80}$/
const SEED = /^[a-z0-9]{4,12}$/

/**
 * POST /api/paper/build
 * Questions-only responses omit answer index, explanations, and model answers.
 */
export async function POST(request: Request) {
  const read = await readJsonLimited<{
    subject?: unknown
    topic?: unknown
    size?: unknown
    seed?: unknown
    written?: unknown
    withExplain?: unknown
    diff?: unknown
  }>(request, BODY_LIMIT.small)
  if (!read.ok) {
    return NextResponse.json({ error: 'invalid_body' }, { status: read.status })
  }

  const subject = read.value?.subject
  const topic = typeof read.value?.topic === 'string' ? read.value.topic : ''
  const seed = read.value?.seed
  const size = read.value?.size
  const written = read.value?.written
  const withExplain = read.value?.withExplain === true
  const diffRaw = read.value?.diff
  const diff: PaperDifficultyPreset =
    typeof diffRaw === 'string' && diffRaw in PAPER_DIFFICULTY_PRESETS
      ? (diffRaw as PaperDifficultyPreset)
      : 'balanced'

  // 存取閘預留位：現時免費全開（見 lib/paper/printAccess.ts）。
  if (!canPrintPaper()) {
    return NextResponse.json({ error: 'print_not_entitled' }, { status: 402 })
  }

  if (typeof subject !== 'string' || !SUBJECT_ID.test(subject)) {
    return NextResponse.json({ error: 'invalid_subject' }, { status: 400 })
  }
  if (!TOPIC_ID.test(topic)) {
    return NextResponse.json({ error: 'invalid_topic' }, { status: 400 })
  }
  if (typeof seed !== 'string' || !SEED.test(seed)) {
    return NextResponse.json({ error: 'invalid_seed' }, { status: 400 })
  }
  if (typeof size !== 'number' || !Number.isInteger(size) || size < 1 || size > 40) {
    return NextResponse.json({ error: 'invalid_size' }, { status: 400 })
  }
  const writtenN =
    typeof written === 'number' && Number.isInteger(written) && written >= 0 && written <= 3
      ? written
      : 0

  const spec: PaperSpec = {
    subject,
    topic,
    size,
    seed,
    ...(writtenN > 0 ? { written: writtenN } : {}),
    ...(diff !== 'balanced' ? { diff } : {}),
  }

  const resolvedTopic = resolveTopicAlias(subject, topic || null) ?? ''
  const pool = resolvedTopic
    ? (await loadMcBank(subject)).filter((q) => q.topic === resolvedTopic)
    : await loadMcBank(subject)
  const items = buildPaper(spec, pool).map((item) => projectPaperMc(item, withExplain))
  const writtenPoolAll = await loadWrittenBank(subject)
  const writtenPool = resolvedTopic
    ? writtenPoolAll.filter((q) => q.topic === resolvedTopic)
    : writtenPoolAll
  // 純書寫卷：MC 空但有書寫題時照出卷，唔好先 404。
  if (items.length === 0 && writtenPool.length === 0) {
    return NextResponse.json({ error: 'empty_paper' }, { status: 404 })
  }
  // 答案卷模式（withExplain）先至附參考答案同評分準則，client 會將佢哋
  // 排喺試卷完之後嘅獨立答案卷，唔會同題目混埋；純題目模式一律唔附。
  const writtenSpec =
    writtenN > 0 ? spec : items.length === 0 ? { ...spec, written: Math.min(size, 3) } : spec
  const writtenItems = buildWrittenSection(writtenSpec, writtenPool).map((q) =>
    projectPaperWritten(q, withExplain),
  )

  const body = {
    spec,
    code: encodePaperCode(spec),
    withExplain,
    items,
    writtenItems,
  }
  if (!withExplain) {
    const leaks = assertNoAnswerLeak(body)
    if (leaks.length) {
      return NextResponse.json({ error: 'answer_leak_guard' }, { status: 500 })
    }
  }
  return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } })
}
