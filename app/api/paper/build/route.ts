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
  hasPaperOwnership,
  readPrintCredits,
} from '@/lib/paper/printCredits'
import { generatePaperBeforeCharge } from '@/lib/paper/printAccess'
import { savePendingHistory, activateHistory, chargeKeyFor } from '@/lib/paper/printHistory'
import { safeLog } from '@/lib/safeLog'
import { assertSameOrigin } from '@/lib/founder/origin'
import { checkCatalogRateLimit } from '@/lib/practice/antiCheat'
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
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'invalid_origin', charged: false }, { status: 403 })
  }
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

  // 收費閘（見 lib/paper/printAccess.ts）：Stripe 未接通時唔鎖人、
  // 維持免費；接通後每帳戶免費試 1 份，之後扣額度。未登入要先登入，
  // 唔用裝置計試用。
  //
  // P0-1 生成失敗唔扣額：次序係「先完整生成、成功先扣」。
  // 題庫載入（Supabase 500／逾時）、組卷、投影、答案洩漏 guard
  // 任何一步失敗，consumePrintPaper 根本唔會被呼叫，試用同額度
  // 都唔會郁，唔使事後補償。扣額以試卷規格 hash 做 idempotency
  // key：扣額成功但回應遺失時，同一規格（同一 seed）重試只會
  // duplicate、唔重扣，並攞返同一份卷；前端重試沿用同一 seed。
  const configured = getPrintPaywallStatus().configured
  if (!configured) {
    // Fail closed: paywall config missing must not turn into free papers
    // with answer booklets. Basic practice stays free elsewhere.
    return NextResponse.json(
      { error: 'print_not_configured', charged: false },
      { status: 503 },
    )
  }
  const user = await getAuthUser()
  if (!user) {
    return NextResponse.json(
      { error: 'login_required', charged: false },
      { status: 401 },
    )
  }
  const userId: string = user.id
  const rate = checkCatalogRateLimit(`paper-build:${userId}`, Date.now(), 20)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', charged: false, retryAfterSeconds: rate.retryAfterSeconds },
      { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }
  // Entitlement precheck (cheap, no charge): no trial and no credits and
  // not an already-owned spec -> refuse before the expensive generation.
  // Generation still happens before the real charge, so a failed
  // generation never deducts.
  const specFingerprint = JSON.stringify({
    subject,
    topic: resolvedTopic,
    size,
    seed,
    written: writtenN,
    diff,
    withExplain,
  })
  try {
    const state = await readPrintCredits(userId)
    if (state.trialUsed && state.credits < 1) {
      const owned = await hasPaperOwnership(userId, [specFingerprint])
      if (!owned) {
        return NextResponse.json(
          { error: 'print_not_entitled', charged: false },
          { status: 402 },
        )
      }
    }
  } catch (error) {
    safeLog('error', 'print entitlement precheck failed', error)
    return NextResponse.json(
      { error: 'print_credits_unavailable', charged: false },
      { status: 503 },
    )
  }

  const fail = (code: string, status: number) =>
    Object.assign(new Error(code), { code, status })

  try {
    const { paper, access: printAccess } = await generatePaperBeforeCharge({
      generate: async () => {
        const pool = resolvedTopic
          ? (await loadMcBank(subject)).filter((q) => q.topic === resolvedTopic)
          : await loadMcBank(subject)
        const writtenPoolAll = await loadWrittenBank(subject)
        const writtenPool = resolvedTopic
          ? writtenPoolAll.filter((q) => q.topic === resolvedTopic)
          : writtenPoolAll
        // 純書寫卷：MC 空但有書寫題時照出卷，唔好先 404。
        if (pool.length === 0 && writtenPool.length === 0) {
          throw fail('empty_paper', 404)
        }
        const rawItems = buildPaper(spec, pool)
        const items = rawItems.map((item) => projectPaperMc(item, withExplain))
        // 純書寫卷（冇 MC 題但有書寫題）：自動補乙部，題數跟 size
        // 上限封頂 MAX_WRITTEN，並寫入 spec／卷號 w 段，令對答案頁
        // 重建到同一批題；唔再靠 key route 猜 fallback。
        if (writtenN === 0 && items.length === 0) {
          spec.written = Math.min(size, MAX_WRITTEN)
        }
        // 答案卷模式（withExplain）先至附參考答案同評分準則；純題目
        // 模式一律唔附。
        const rawWritten = buildWrittenSection(spec, writtenPool)
        const writtenItems = rawWritten.map((q) => projectPaperWritten(q, withExplain))
        if (items.length === 0 && writtenItems.length === 0) {
          throw fail('empty_paper', 404)
        }
        const code = encodePaperCode(spec)
        // 真歷史快照：題目版 + 答案版完整投影，題庫改版後仍搵返同一份。
        // 扣額前存 pending（先查私隱同意），扣額成功先 activate。
        const snapshot = {
          items: rawItems.map((item) => projectPaperMc(item, false)),
          itemsKey: rawItems.map((item) => projectPaperMc(item, true)),
          writtenItems: rawWritten.map((q) => projectPaperWritten(q, false)),
          writtenItemsKey: rawWritten.map((q) => projectPaperWritten(q, true)),
        }
        const history = await savePendingHistory({
          userId,
          code,
          spec,
          snapshot,
          chargeKey: chargeKeyFor(userId, specFingerprint),
          questionIds: [...rawItems.map((i) => i.question.id), ...rawWritten.map((q) => q.id)],
          optionOrders: rawItems.map((i) => i.optionOrder),
        })
        const body = {
          spec,
          code,
          withExplain,
          items,
          writtenItems,
          historySaved: history.saved,
          historyReason: history.reason ?? null,
        }
        if (!withExplain) {
          const leaks = assertNoAnswerLeak(body)
          if (leaks.length) throw fail('answer_leak_guard', 500)
        }
        return body
      },
      charge: async () => {
        let consumed
        try {
          consumed = await consumePrintPaper(userId, specFingerprint)
        } catch (error) {
          // RPC 結果不明（可能已扣但回應遺失）：唔可以講冇扣。
          // 同一規格重試靠 idempotency key 保證總共只扣一次。
          safeLog('error', 'print consume failed', error)
          throw fail('print_credits_unavailable', 503)
        }
        if (!consumed.ok) throw fail('print_not_entitled', 402)
        await activateHistory(userId, chargeKeyFor(userId, specFingerprint))
        return {
          source: consumed.source,
          creditsRemaining: consumed.creditsRemaining,
          duplicate: consumed.duplicate,
        }
      },
    })
    return NextResponse.json(
      { ...paper, printAccess },
      { headers: { 'cache-control': 'no-store' } },
    )
  } catch (error) {
    const code = (error as { code?: string })?.code
    const status = (error as { status?: number })?.status
    if (code && status) {
      return NextResponse.json(
        {
          error: code,
          // 生成／空卷／洩漏 guard／冇額度：肯定冇扣。
          // 扣額 RPC 結果不明：charged=null，靠同規格重試冪等收尾。
          charged: code === 'print_credits_unavailable' ? null : false,
        },
        { status },
      )
    }
    safeLog('error', 'paper generation failed', error)
    return NextResponse.json(
      { error: 'paper_generation_failed', charged: false },
      { status: 503 },
    )
  }
}
