import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { parseReport, toRow } from '@/lib/questionReport'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

// POST /api/report — a question problem report (audit #7, founders' reply "a", 2026-10-04).
//
// Anonymous ticket (2026-12-16): no sign-in needed. Stores only the question id,
// category and interface language (lib/questionReport.ts) — no account, IP
// address, user agent or free text, so a report cannot be traced to a student.
// Abuse is limited per IP in proxy.ts (route class `report`, in memory only,
// never written down).
//
// On success the response carries `reference`, an unguessable UUID the student
// keeps to check status at GET /api/report/status. It is not the sequential
// row id and links to no account. If the table has not been created yet
// (migration 0020 not applied), the answer is 503 and the student is pointed
// to email, so a report is never silently lost.

export const dynamic = 'force-dynamic'

const TABLE = 'question_reports'

export async function POST(request: Request) {
  const read = await readJsonLimited(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  const parsed = parseReport(read.value)
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })

  try {
    // 回條編號係資料庫生成嘅不可猜 UUID（reference 欄），唔係順序數字 id：
    // 數字 id 可以逐個試，查到其他人嘅報告。編號唔連帳戶，只用嚟查狀態。
    const { data, error } = await getServiceSupabase()
      .from(TABLE)
      .insert(toRow(parsed.value))
      .select('reference')
      .single()
    if (error) {
      safeLog('error', 'api/report insert', error)
      const missing = error.code === 'PGRST205' || error.code === '42P01'
      return NextResponse.json(
        { error: missing ? 'unavailable' : 'internal error' },
        { status: missing ? 503 : 500 },
      )
    }
    const reference = (data as { reference?: string } | null)?.reference ?? null
    return NextResponse.json(
      reference ? { ok: true, reference, status: 'received' } : { ok: true },
      { status: 200 },
    )
  } catch (e) {
    // Never echo the raw error: a Postgres message can name tables, columns or constraints.
    safeLog('error', 'api/report', e)
    return NextResponse.json({ error: 'internal error' }, { status: 500 })
  }
}
