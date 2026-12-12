import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { assertNoAnswerLeak } from '@/lib/practice/serverSession'
import { loadMcBank, loadWrittenBank } from '@/lib/practice/bankCache'
import { projectPaperMc, projectPaperWritten } from '@/lib/practice/publicQuestion'
import {
  buildPaper,
  buildWrittenSection,
  encodePaperCode,
  MAX_WRITTEN,
  PAPER_DIFFICULTY_PRESETS,
  type PaperDifficultyPreset,
  type PaperSpec,
} from '@/lib/paper/paper'
import { getAuthUser } from '@/lib/auth/server'
import {
  consumePrintPaper,
  getPrintPaywallStatus,
} from '@/lib/paper/printCredits'
import { safeLog } from '@/lib/safeLog'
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
  // written 缺席 = 冇乙部（舊 client 相容）；有俾但唔係 0–MAX_WRITTEN 整數
  // 一律 400，唔可以靜靜當 0 —— 學生揀咗書寫題，出到嚟冇乙部係最壞情況。
  if (
    written !== undefined &&
    (typeof written !== 'number' ||
      !Number.isInteger(written) ||
      written < 0 ||
      written > MAX_WRITTEN)
  ) {
    return NextResponse.json({ error: 'invalid_written' }, { status: 400 })
  }
  const writtenN: number = typeof written === 'number' ? written : 0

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
  const writtenPoolAll = await loadWrittenBank(subject)
  const writtenPool = resolvedTopic
    ? writtenPoolAll.filter((q) => q.topic === resolvedTopic)
    : writtenPoolAll
  // 純書寫卷：MC 空但有書寫題時照出卷，唔好先 404。
  // 扣額前先確認出得到卷，唔好扣咗試用／額度先發現冇題。
  if (pool.length === 0 && writtenPool.length === 0) {
    return NextResponse.json({ error: 'empty_paper' }, { status: 404 })
  }

  // 收費閘（見 lib/paper/printAccess.ts）：Stripe 未接通時唔鎖人、
  // 維持免費；接通後每帳戶免費試 1 份，之後扣額度。未登入要先登入，
  // 唔用裝置計試用。扣額以試卷規格 hash 做 idempotency key，
  // 同一份卷重試／重印唔重扣。
  let printAccess: { source: string; creditsRemaining: number | null } = {
    source: 'not_configured',
    creditsRemaining: null,
  }
  if (getPrintPaywallStatus().configured) {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: 'login_required' }, { status: 402 })
    }
    try {
      const consumed = await consumePrintPaper(
        user.id,
        JSON.stringify({ subject, topic: resolvedTopic, size, seed, written: writtenN, diff, withExplain }),
      )
      if (!consumed.ok) {
        return NextResponse.json({ error: 'print_not_entitled' }, { status: 402 })
      }
      printAccess = { source: consumed.source, creditsRemaining: consumed.creditsRemaining }
    } catch (error) {
      safeLog('error', 'print consume failed', error)
      return NextResponse.json({ error: 'print_credits_unavailable' }, { status: 503 })
    }
  }

  const items = buildPaper(spec, pool).map((item) => projectPaperMc(item, withExplain))
  // 純書寫卷（冇 MC 題但有書寫題）：自動補乙部，題數跟 size 上限封頂
  // MAX_WRITTEN，並寫入 spec／卷號 w 段，令對答案頁重建到同一批題；
  // 唔再靠 key route 猜 fallback。舊卷號（冇 w 段）嘅 fallback 見 key route。
  if (writtenN === 0 && items.length === 0) {
    spec.written = Math.min(size, MAX_WRITTEN)
  }
  // 答案卷模式（withExplain）先至附參考答案同評分準則，client 會將佢哋
  // 排喺試卷完之後嘅獨立答案卷，唔會同題目混埋；純題目模式一律唔附。
  const writtenItems = buildWrittenSection(spec, writtenPool).map((q) =>
    projectPaperWritten(q, withExplain),
  )

  const body = {
    spec,
    code: encodePaperCode(spec),
    withExplain,
    items,
    writtenItems,
    printAccess,
  }
  if (!withExplain) {
    const leaks = assertNoAnswerLeak(body)
    if (leaks.length) {
      return NextResponse.json({ error: 'answer_leak_guard' }, { status: 500 })
    }
  }
  return NextResponse.json(body, { headers: { 'cache-control': 'no-store' } })
}
