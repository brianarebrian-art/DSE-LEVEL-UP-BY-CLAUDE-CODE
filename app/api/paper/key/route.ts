import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { loadMcBank, loadWrittenBank } from '@/lib/practice/bankCache'
import { buildPaper, buildWrittenSection, decodePaperCode } from '@/lib/paper/paper'
import { projectPaperMc, projectPaperWritten } from '@/lib/practice/publicQuestion'
import { checkCatalogRateLimit } from '@/lib/practice/antiCheat'
import { resolveTopicAlias } from '@/lib/practice/subjectMap'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * POST /api/paper/key
 * Full key for one paper code. The questions-only sheet must not link here
 * until the student confirms they have finished. This route does not write progress.
 *
 * 安全：回傳經 allowlist 投影（projectPaperMc/projectPaperWritten），
 * 唔回原始題目物件（生產 metadata 唔出街）；加 IP 限流防枚舉 paper code
 * 批量攞答案。完成驗證門檻未做（要改列印流程，另行拍板）。
 */
export async function POST(request: Request) {
  const read = await readJsonLimited<{ code?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) {
    return NextResponse.json({ error: 'invalid_body' }, { status: read.status })
  }
  const code = read.value?.code
  if (typeof code !== 'string' || code.length < 4 || code.length > 120) {
    return NextResponse.json({ error: 'invalid_code' }, { status: 400 })
  }
  const spec = decodePaperCode(code)
  if (!spec) {
    return NextResponse.json({ error: 'invalid_code' }, { status: 400 })
  }
  const fwd = request.headers.get('x-forwarded-for')
  const rateKey = `paper-key:${fwd ? fwd.split(',')[0]?.trim() : request.headers.get('x-real-ip')?.trim() || 'unknown'}`
  const rate = checkCatalogRateLimit(rateKey, Date.now(), 60)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rate.retryAfterSeconds },
      { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }

  const resolvedTopic = resolveTopicAlias(spec.subject, spec.topic || null) ?? ''
  const pool = resolvedTopic
    ? (await loadMcBank(spec.subject)).filter((q) => q.topic === resolvedTopic)
    : await loadMcBank(spec.subject)
  const rawItems = buildPaper(spec, pool)
  const writtenPoolAll = await loadWrittenBank(spec.subject)
  const writtenPool = resolvedTopic
    ? writtenPoolAll.filter((q) => q.topic === resolvedTopic)
    : writtenPoolAll
  if (rawItems.length === 0 && writtenPool.length === 0) {
    return NextResponse.json({ error: 'empty_paper' }, { status: 404 })
  }
  // 舊卷相容：上限放寬前印出嘅純書寫卷，卷號冇 w 段、乙部係當時
  // fallback 嘅 min(size, 3) 題。呢度必須維持 3，唔可以跟新上限
  // MAX_WRITTEN 放大，否則舊紙對答案會多出冇印過嘅題。新卷喺 build
  // 時已把乙部題數寫入 w 段，唔會行呢條 fallback。
  const writtenSpec = spec.written
    ? spec
    : rawItems.length === 0
      ? { ...spec, written: Math.min(spec.size, 3) }
      : spec
  const items = rawItems.map((item) => projectPaperMc(item, true))
  const writtenItems = buildWrittenSection(writtenSpec, writtenPool).map((q) =>
    projectPaperWritten(q, true),
  )

  return NextResponse.json(
    { spec, items, writtenItems },
    { headers: { 'cache-control': 'no-store' } },
  )
}
