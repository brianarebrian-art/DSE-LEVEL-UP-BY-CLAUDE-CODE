import { NextResponse } from 'next/server'
import { getServiceSupabase } from '@/utils/supabase/server'
import { safeLog } from '@/lib/safeLog'

// GET /api/report/status?ref=<reference> — 查報錯回條狀態。
//
// 回條編號係 question_reports.reference（不可猜 UUID，migration
// 20261214161500），唔係順序數字 id。舊版用 id 做編號又要求 UUID 格式，
// 學生手上嘅數字編號永遠查唔到；改用數字 id 查又可以逐個試，
// 摸到其他人嘅報告存唔存在。所以編號必須係不可猜嘅 reference。
//
// 只回狀態同報告日期。唔回題號、類別或任何報告內容：
// 拎住編號嘅人只需要知進度，唔需要知報告講邊條題。
// 查唔到一律 404 not_found，唔分「格式錯」同「冇紀錄」，
// 唔畀人用回應差異探測編號存唔存在。

export const dynamic = 'force-dynamic'

// 資料表 status（0020 三值，0034 擴充七值）→ 學生見到嘅狀態。
// confirmed（已確認有問題、未修正）同 needs_human（內部分流）
// 對學生都係「核查中」，唔公開內部流程名。
// 未知值唔可以扮 received：回 503，等學生遲啲再試。
const STUDENT_STATUS: Record<string, string> = {
  open: 'received',
  queued: 'checking',
  investigating: 'checking',
  confirmed: 'checking',
  needs_human: 'checking',
  fixed: 'fixed',
  rejected: 'no_change',
}

const REFERENCE_FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const NO_STORE = { 'cache-control': 'no-store' }

export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get('ref') ?? ''
  if (!REFERENCE_FORMAT.test(ref)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404, headers: NO_STORE })
  }
  const { data, error } = await getServiceSupabase()
    .from('question_reports')
    .select('status, created_at')
    .eq('reference', ref.toLowerCase())
    .maybeSingle()
  if (error) {
    // 資料庫出事唔等於「冇紀錄」。扮 404 會令學生以為報告唔見咗。
    safeLog('error', 'api/report/status', error)
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
  }
  if (!data) {
    return NextResponse.json({ error: 'not_found' }, { status: 404, headers: NO_STORE })
  }
  const status = STUDENT_STATUS[data.status]
  if (!status) {
    safeLog('error', 'api/report/status unknown status', data.status)
    return NextResponse.json({ error: 'unavailable' }, { status: 503, headers: NO_STORE })
  }
  return NextResponse.json({ status, createdAt: data.created_at }, { headers: NO_STORE })
}
