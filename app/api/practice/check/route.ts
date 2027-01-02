import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { loadBankQuestion } from '@/lib/practice/bankCache'
import { checkMc, optionOrderForStudent, writtenKey } from '@/lib/practice/publicQuestion'
import { safeLog } from '@/lib/safeLog'
import { isMCQuestion, isWrittenQuestion } from '@/data/questions/types'
import { checkCatalogRateLimit, STUDENT_SEED_COOKIE } from '@/lib/practice/antiCheat'
import { getSyncUserId } from '@/lib/auth/server'
import { verifyCheckToken } from '@/lib/practice/serverSession'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const SUBJECT_ID = /^[a-z0-9-]{1,40}$/

function validQuestionId(id: string): boolean {
  return id.length >= 1 && id.length <= 120 && !/[\s<>"'\\]/.test(id)
}

/**
 * POST /api/practice/check
 * One question, after the student submits. Does not write progress.
 * Guests are allowed: charter §3.1 still forbids cloud progress for them.
 */
export async function POST(request: Request) {
  const startedAt = Date.now()
  const read = await readJsonLimited<{
    subjectId?: unknown
    questionId?: unknown
    chosenText?: unknown
    submittedText?: unknown
    tableInputs?: unknown
    interactiveInputs?: unknown
    writtenInputs?: unknown
    durationMs?: unknown
    checkToken?: unknown
  }>(request, BODY_LIMIT.small)
  if (!read.ok) {
    return NextResponse.json({ error: 'invalid_body' }, { status: read.status })
  }

  const subjectId = read.value?.subjectId
  const questionId = read.value?.questionId
  if (typeof subjectId !== 'string' || !SUBJECT_ID.test(subjectId)) {
    return NextResponse.json({ error: 'invalid_subject' }, { status: 400 })
  }
  if (typeof questionId !== 'string' || !validQuestionId(questionId)) {
    return NextResponse.json({ error: 'invalid_question' }, { status: 400 })
  }

  if (!verifyCheckToken(read.value?.checkToken, subjectId, questionId)) {
    return NextResponse.json({ error: 'invalid_check_token' }, { status: 403, headers: { 'cache-control': 'no-store' } })
  }

  // 限流：check 係提交後揭曉答案，唔好俾人逐題枚舉全庫答案。
  // 雙桶：學生桶（登入 id 或 guest seed cookie）120 次／10 分鐘，
  // IP 桶 600 次／10 分鐘兜底輪換 cookie，同時唔好誤傷學校共用 NAT。
  const fwd = request.headers.get('x-forwarded-for')
  const ip = fwd ? fwd.split(',')[0]?.trim() : request.headers.get('x-real-ip')?.trim() || 'unknown'
  let authUserId: string | null = null
  try { authUserId = await getSyncUserId() } catch { authUserId = null }
  const seedCookie = (request.headers.get('cookie') ?? '')
    .split(';').map((x) => x.trim()).find((x) => x.startsWith(`${STUDENT_SEED_COOKIE}=`))
    ?.slice(STUDENT_SEED_COOKIE.length + 1)
  const studentKey = authUserId ? `u:${authUserId}` : seedCookie && /^[a-f0-9]{16,64}$/i.test(seedCookie) ? `g:${seedCookie}` : `ip:${ip}`
  const studentRate = checkCatalogRateLimit(`check-student:${studentKey}`, Date.now(), 120)
  const rate = studentRate.allowed ? checkCatalogRateLimit(`check-ip:${ip}`, Date.now(), 600) : studentRate
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: rate.retryAfterSeconds },
      { status: 429, headers: { 'cache-control': 'no-store', 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }

  // 單題查詢，唔好為對一題答案載入成科題池（cold instance 要幾秒）。
  // 舊書籤／紀錄可能帶 _en 後綴 id，loadBankQuestion 兩邊都認。
  let question: Awaited<ReturnType<typeof loadBankQuestion>>
  try {
    question = await loadBankQuestion(subjectId, questionId)
  } catch {
    return NextResponse.json(
      { error: 'bank_unavailable' },
      { status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '5' } },
    )
  }
  if (!question) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const noStore = {
    'cache-control': 'no-store',
    // 俾效能量測用：server 處理時間，唔含網絡。唔載任何題目資料。
    'server-timing': `check;dur=${Date.now() - startedAt}`,
  }

  if (isMCQuestion(question)) {
    const chosenText = read.value?.chosenText
    if (typeof chosenText !== 'string' || chosenText.length === 0 || chosenText.length > 4000) {
      return NextResponse.json({ error: 'invalid_choice' }, { status: 400 })
    }
    const rawDur = read.value?.durationMs
    const durationMs =
      typeof rawDur === 'number' && Number.isFinite(rawDur) && rawDur >= 0 && rawDur <= 3_600_000
        ? rawDur
        : undefined
    // 解析字母重寫要重算 catalog 嗰個顯示次序，seed 公式同 catalog
    // 一字不差：登入 u:id、訪客 g:dse_pseed cookie。訪客 cookie
    // 缺失／唔合格式就唔重寫（唔可以用 ip fallback 扮 seed），記錄低。
    const studentSeed = authUserId
      ? `u:${authUserId}`
      : seedCookie && /^[a-f0-9]{16,64}$/i.test(seedCookie)
        ? `g:${seedCookie}`
        : null
    const order = optionOrderForStudent(question, studentSeed)
    if (order === null) {
      safeLog('warn', 'practice check label rewrite fallback', {
        code: 'missing_guest_seed_cookie',
      })
    }
    const graded = checkMc(question, chosenText, { durationMs, order })
    if (!graded) {
      return NextResponse.json({ error: 'unknown_option' }, { status: 400 })
    }
    return NextResponse.json(graded, { headers: noStore })
  }

  if (isWrittenQuestion(question)) {
    const submittedText = read.value?.submittedText
    // 表格題：逐格輸入以 tableInputs 傳入，server 逐格判分；
    // 純文字作答（submittedText）仍然接受，兩者至少要有一個。
    // 逐格／逐項輸入（表格 tableInputs、配對／填空／真假 interactiveInputs）
    // 共用同一套數量／長度上限驗證，server 判分。
    const parseInputs = (
      raw: unknown,
    ): Record<string, string> | undefined | null => {
      if (raw === undefined) return undefined
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
      const entries = Object.entries(raw as Record<string, unknown>)
      if (entries.length > 400) return null
      const out: Record<string, string> = {}
      for (const [k, v] of entries) {
        // 程式碼填空行可以長過一般輸入，上限 500；其餘格式沿用同一上限。
        if (k.length > 160 || typeof v !== 'string' || v.length > 500) return null
        out[k] = v
      }
      return out
    }
    const tableInputs = parseInputs(read.value?.tableInputs)
    if (tableInputs === null) {
      return NextResponse.json({ error: 'invalid_table_inputs' }, { status: 400 })
    }
    const interactiveInputs = parseInputs(read.value?.interactiveInputs)
    if (interactiveInputs === null) {
      return NextResponse.json({ error: 'invalid_interactive_inputs' }, { status: 400 })
    }
    // 繪圖／材料／程式碼／五線譜作答（writtenInputs）：drawing 以
    // '__drawing'='1' 表示已畫（畫作唔上傳），其餘逐項輸入 server 判分。
    const writtenInputs = parseInputs(read.value?.writtenInputs)
    if (writtenInputs === null) {
      return NextResponse.json({ error: 'invalid_written_inputs' }, { status: 400 })
    }
    const hasText = typeof submittedText === 'string' && submittedText.trim().length > 0
    const hasTable = tableInputs !== undefined && Object.values(tableInputs).some((v) => v.trim().length > 0)
    const hasInteractive =
      interactiveInputs !== undefined &&
      Object.values(interactiveInputs).some((v) => v.trim().length > 0)
    const hasWritten =
      writtenInputs !== undefined &&
      Object.values(writtenInputs).some((v) => v.trim().length > 0)
    if (!hasText && !hasTable && !hasInteractive && !hasWritten) {
      return NextResponse.json({ error: 'invalid_submission' }, { status: 400 })
    }
    if (typeof submittedText === 'string' && submittedText.length > 20000) {
      return NextResponse.json({ error: 'invalid_submission' }, { status: 400 })
    }
    return NextResponse.json(writtenKey(question, tableInputs, interactiveInputs, writtenInputs), {
      headers: noStore,
    })
  }

  return NextResponse.json({ error: 'not_found' }, { status: 404 })
}
