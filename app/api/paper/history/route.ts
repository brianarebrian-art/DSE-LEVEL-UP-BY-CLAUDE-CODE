import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { getAuthUser } from '@/lib/auth/server'
import { assertSameOrigin } from '@/lib/founder/origin'
import { checkCatalogRateLimit } from '@/lib/practice/antiCheat'
import { decodePaperCode, encodePaperCode } from '@/lib/paper/paper'
import { listHistory, getHistorySnapshot, deleteHistory } from '@/lib/paper/printHistory'
import { safeLog } from '@/lib/safeLog'
import { rewriteSnapshotPaperItems } from '@/lib/practice/publicQuestion'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// 我的列印卷歷史：只本人。入他人卷號、格式錯、已刪，一律同一錯誤
// paper_not_found，唔洩漏卷號存在與否。重開唔扣額。
async function guard(request: Request) {
  if (!assertSameOrigin(request)) return { error: NextResponse.json({ error: 'invalid_origin' }, { status: 403 }) }
  const user = await getAuthUser()
  if (!user) return { error: NextResponse.json({ error: 'login_required' }, { status: 401 }) }
  const rate = checkCatalogRateLimit(`paper-history:${user.id}`, Date.now(), 60)
  if (!rate.allowed) return { error: NextResponse.json({ error: 'rate_limited' }, { status: 429 }) }
  return { user }
}

export async function GET(request: Request) {
  const g = await guard(request)
  if (g.error) return g.error
  try {
    const entries = await listHistory(g.user!.id)
    return NextResponse.json({ entries }, { headers: { 'cache-control': 'no-store' } })
  } catch (e) {
    safeLog('error', 'paper history list failed', e)
    return NextResponse.json({ error: 'history_unavailable' }, { status: 503 })
  }
}

export async function POST(request: Request) {
  const g = await guard(request)
  if (g.error) return g.error
  const read = await readJsonLimited<{ code?: unknown; withExplain?: unknown }>(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
  const spec = typeof read.value?.code === 'string' ? decodePaperCode(read.value.code) : null
  if (!spec) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
  try {
    const found = await getHistorySnapshot(g.user!.id, encodePaperCode(spec))
    if (!found) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
    const withExplain = read.value?.withExplain === true
    return NextResponse.json(
      {
        spec: found.spec,
        code: encodePaperCode(found.spec),
        withExplain,
        items: withExplain
          ? rewriteSnapshotPaperItems(found.snapshot.itemsKey, found.optionOrders)
          : found.snapshot.items,
        writtenItems: withExplain ? found.snapshot.writtenItemsKey : found.snapshot.writtenItems,
        historySaved: true,
      },
      { headers: { 'cache-control': 'no-store' } },
    )
  } catch (e) {
    safeLog('error', 'paper history open failed', e)
    return NextResponse.json({ error: 'history_unavailable' }, { status: 503 })
  }
}

export async function DELETE(request: Request) {
  const g = await guard(request)
  if (g.error) return g.error
  const read = await readJsonLimited<{ code?: unknown }>(request, BODY_LIMIT.small)
  const spec = read.ok && typeof read.value?.code === 'string' ? decodePaperCode(read.value.code) : null
  if (!spec) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
  try {
    const deleted = await deleteHistory(g.user!.id, encodePaperCode(spec))
    if (!deleted) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    safeLog('error', 'paper history delete failed', e)
    return NextResponse.json({ error: 'history_unavailable' }, { status: 503 })
  }
}
