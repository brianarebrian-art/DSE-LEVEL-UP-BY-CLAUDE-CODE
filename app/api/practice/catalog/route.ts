import { NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'
import { assertNoAnswerLeak, encodeCheckToken } from '@/lib/practice/serverSession'
import { loadBankByIds, loadSampledBank } from '@/lib/practice/bankCache'
import { toPublicMcSeeded, toPublicWritten } from '@/lib/practice/publicQuestion'
import {
  checkCatalogRateLimit,
  DEFAULT_CATALOG_SLICE,
  MAX_CATALOG_SLICE,
  STUDENT_SEED_COOKIE,
} from '@/lib/practice/antiCheat'
import {
  isSetTextId,
  parseSetTextQType,
  questionBelongsToSetText,
  setTextPatternSource,
  SET_TEXT_TOPIC,
} from '@/lib/setTexts'
import type { AnyQuestion } from '@/data/questions/types'
import { getSyncUserId } from '@/lib/auth/server'
import { resolveTopicAlias } from '@/lib/practice/subjectMap'
import { safeLog } from '@/lib/safeLog'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
/**
 * 抽題行 DB RPC（egress 減量 2026-12-18），唔再載入成科題池；
 * 保留 maxDuration 係俾 Supabase 暫時性慢回應有退避重試空間。
 */
export const maxDuration = 60

const SUBJECT_ID = /^[a-z0-9-]{1,40}$/
const TOPIC_ID = /^[a-zA-Z0-9_-]{1,80}$/

function parseCookie(header: string | null, name: string): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=')
    if (k === name) {
      const val = rest.join('=').trim()
      if (/^[a-f0-9]{16,64}$/i.test(val)) return val
    }
  }
  return null
}

function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown'
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

/**
 * GET /api/practice/catalog?subject=math&kind=mc|written&size=20&topic=...&exclude=id1,id2
 *
 * 指定文言篇章按篇練習（中文科）：加 &text=<篇 id>&qtype=mixed|mc|text|long。
 * qtype=mixed 用 kind=mixed，一次過回 MC＋短答＋長答（每題帶 type）；
 * 純短答／純長答用 kind=written&qtype=text|long 篩走另一種書寫題。
 *
 * Anti-scraping & Anti-cheating design (v2.1):
 * - Reads strictly from locked Supabase `public.questions` (service_role only).
 * - Never returns the full subject bank: returns at most `MAX_CATALOG_SLICE` (40)
 *   stratified questions per request (DOCX Layer 4 + anti-competitor defense).
 * - Shuffles MC options deterministically per student via `hash(studentSeed + ":" + questionId)`
 *   (DOCX Layer 1 + Layer 5).
 * - Zero answer keys, explanations, or marking schemes in payload.
 */
export async function GET(request: Request) {
  const startedAt = Date.now()
  const url = new URL(request.url)
  const subjectId = url.searchParams.get('subject') ?? ''
  const kind = url.searchParams.get('kind') ?? 'mc'
  const topicParam = url.searchParams.get('topic')
  const sizeParam = url.searchParams.get('size')
  const excludeParam = url.searchParams.get('exclude')
  const idsParam = url.searchParams.get('ids')
  const textParam = url.searchParams.get('text')
  const qtypeParam = url.searchParams.get('qtype')

  if (!SUBJECT_ID.test(subjectId)) {
    return NextResponse.json({ error: 'invalid_subject' }, { status: 400 })
  }
  if (kind !== 'mc' && kind !== 'written' && kind !== 'mixed') {
    return NextResponse.json({ error: 'invalid_kind' }, { status: 400 })
  }
  // 按篇練習只存在於中文科指定文言篇章。參數唔啱就明講，唔好靜靜雞
  // 當冇篩選咁出成科題 —— 學生揀咗《師說》做到其他篇，係錯題唔係驚喜。
  const setText = textParam === null ? null : isSetTextId(textParam) ? textParam : undefined
  if (setText === undefined || (setText !== null && subjectId !== 'chinese')) {
    return NextResponse.json({ error: 'invalid_text' }, { status: 400 })
  }
  const qtype = qtypeParam === null ? null : parseSetTextQType(qtypeParam)
  if (qtypeParam !== null && qtype === null) {
    return NextResponse.json({ error: 'invalid_qtype' }, { status: 400 })
  }
  const kindMatchesQtype =
    qtype === null ||
    (kind === 'mc' && qtype === 'mc') ||
    (kind === 'written' && (qtype === 'text' || qtype === 'long')) ||
    (kind === 'mixed' && qtype === 'mixed')
  if (!kindMatchesQtype || (kind === 'mixed' && setText === null)) {
    return NextResponse.json({ error: 'invalid_qtype' }, { status: 400 })
  }
  const topicFilter = topicParam && TOPIC_ID.test(topicParam) ? resolveTopicAlias(subjectId, topicParam) : null
  const parsedSize = sizeParam ? Number.parseInt(sizeParam, 10) : DEFAULT_CATALOG_SLICE
  const limit = Number.isFinite(parsedSize)
    ? Math.max(1, Math.min(MAX_CATALOG_SLICE, parsedSize))
    : DEFAULT_CATALOG_SLICE

  const excludeIds = new Set<string>()
  if (excludeParam) {
    for (const rawId of excludeParam.split(',').slice(0, 200)) {
      const clean = rawId.trim()
      if (clean && clean.length <= 120) excludeIds.add(clean)
    }
  }

  // Resolve deterministic per-student seed (authenticated userId or HttpOnly guest cookie)
  let authUserId: string | null = null
  try {
    authUserId = await getSyncUserId()
  } catch {
    authUserId = null
  }
  const cookieSeed = parseCookie(request.headers.get('cookie'), STUDENT_SEED_COOKIE)
  const newGuestSeed = !authUserId && !cookieSeed ? randomBytes(16).toString('hex') : null
  const studentSeed = authUserId ? `u:${authUserId}` : `g:${cookieSeed ?? newGuestSeed}`

  // Rate limit per student/IP to deter automated bulk scraping
  const rateKey = authUserId ? `u:${authUserId}` : `ip:${clientIp(request)}`
  const rate = checkCatalogRateLimit(rateKey)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rate.retryAfterSeconds },
      {
        status: 429,
        headers: {
          'cache-control': 'no-store',
          'retry-after': String(rate.retryAfterSeconds),
        },
      },
    )
  }

  // Rotate pool salt per request batch while keeping option shuffle stable per (studentSeed, questionId)
  const poolSeed = `${studentSeed}:${subjectId}:${kind}:${topicFilter ?? '*'}:${setText ?? '*'}:${qtype ?? '*'}:${Math.floor(Date.now() / 60_000)}`

  // 續做上一節：學生已見過嗰節題目，按 id 原序攞返（仍行 allowlist 投影、
  // 限流照舊）。冇 ids 就 DB 內分層隨機抽題，只回抽中嘅 ≤40 題，
  // 唔再成科題池拉返 server 先抽（egress 減量 2026-12-18）。
  // ids 只俾續做上一節：數量唔准超一節上限、唔准重複灌水、格式要合格。
  // 超量直接拒絕，唔靜靜截斷，免得變成批量枚舉入口。
  const rawIds = idsParam ? idsParam.split(',').map((x) => x.trim()) : []
  if (
    rawIds.length > MAX_CATALOG_SLICE ||
    rawIds.some((x) => !x || x.length > 120 || /[\s<>"'\\]/.test(x)) ||
    new Set(rawIds).size !== rawIds.length
  ) {
    return NextResponse.json({ error: 'invalid_ids' }, { status: 400, headers: { 'cache-control': 'no-store' } })
  }
  const wantedIds = rawIds
  if (wantedIds.length > 0) {
    // 續做係偶發動作，ids 路徑限流嚴過一般抽題（10 次／10 分鐘／學生或 IP）。
    const idsRate = checkCatalogRateLimit(`ids:${rateKey}`, Date.now(), 10)
    if (!idsRate.allowed) {
      return NextResponse.json(
        { error: 'rate_limited', retryAfterSeconds: idsRate.retryAfterSeconds },
        { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(idsRate.retryAfterSeconds) } },
      )
    }
  }
  const types =
    kind === 'mixed'
      ? ['mc', 'text', 'long']
      : kind === 'written'
        ? qtype === 'text' || qtype === 'long'
          ? [qtype]
          : ['text', 'long']
        : ['mc']
  // 按篇辨認：DB 用篇名 pattern 預篩，正規化後再用同一辨認式確認，
  // 唔合格嘅補抽，唔會出錯篇嘅題。
  const acceptSetText =
    setText !== null
      ? (q: AnyQuestion) => q.topic === SET_TEXT_TOPIC && questionBelongsToSetText(q, setText)
      : undefined
  // 載入／投影任何一步出錯（Supabase 5xx、逾時、正規化異常）都要回
  // 結構化 503，唔好未處理拋錯變 HTML 500 —— 前端先至可以自動重試，
  // 學生亦唔會俾誤導去以為自己部機冇網。錯誤細節只入 server log。
  let resolvedQuestions: (ReturnType<typeof toPublicWritten> | ReturnType<typeof toPublicMcSeeded>)[]
  try {
    const picked =
      setText !== null && topicFilter !== null && topicFilter !== SET_TEXT_TOPIC
        ? []
        : wantedIds.length > 0
        ? pickByIds(
            (await loadBankByIds(subjectId, wantedIds)).filter(
              (q) =>
                types.includes(q.type) &&
                (!topicFilter || q.topic === topicFilter) &&
                (!acceptSetText || acceptSetText(q)),
            ),
            wantedIds,
          )
        : await loadSampledBank(subjectId, {
            types,
            limit,
            seed: poolSeed,
            topic: setText !== null ? SET_TEXT_TOPIC : topicFilter,
            cooldownIds: [...excludeIds],
            contentPattern: setText !== null ? setTextPatternSource(setText) : null,
            mixed: kind === 'mixed',
            accept: acceptSetText,
          })
    resolvedQuestions = picked.map((q) =>
      q.type === 'mc' ? toPublicMcSeeded(q, studentSeed) : toPublicWritten(q),
    )
  } catch (err) {
    safeLog('error', 'catalog bank load failed', err)
    return NextResponse.json(
      { error: 'bank_unavailable' },
      {
        status: 503,
        headers: { 'cache-control': 'no-store', 'retry-after': '5' },
      },
    )
  }

  if (resolvedQuestions.length === 0) {
    return NextResponse.json({ error: 'empty_bank' }, { status: 404 })
  }

  let checkToken: string
  try {
    checkToken = encodeCheckToken(subjectId, resolvedQuestions.map((q) => q.id))
  } catch {
    return NextResponse.json({ error: 'check_token_unavailable' }, { status: 503, headers: { 'cache-control': 'no-store' } })
  }
  const body = { subjectId, kind, text: setText, qtype, questions: resolvedQuestions, checkToken }
  const leaks = assertNoAnswerLeak(body)
  if (leaks.length) {
    // Leak guard 照舊硬擋，唔出題；細節只入 server log，唔回俾 client。
    safeLog('error', 'catalog answer leak guard tripped', { code: 'answer_leak_guard' })
    return NextResponse.json({ error: 'answer_leak_guard' }, { status: 500 })
  }
  const response = NextResponse.json(body, {
    headers: {
      'cache-control': 'no-store',
      'server-timing': `catalog;dur=${Date.now() - startedAt}`,
    },
  })
  if (newGuestSeed) {
    response.cookies.set(STUDENT_SEED_COOKIE, newGuestSeed, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    })
  }
  return response
}

function pickByIds<T extends { id: string }>(bank: T[], ids: string[]): T[] {
  const byId = new Map(bank.map((q) => [q.id, q]))
  return ids.map((id) => byId.get(id)).filter((q): q is T => Boolean(q))
}
