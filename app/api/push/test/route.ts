import { NextResponse} from 'next/server'
import { createHash} from 'node:crypto'
import { BODY_LIMIT, readJsonLimited} from '@/lib/api/readJson'
import { getServiceSupabase} from '@/utils/supabase/server'
import { sendEmptyPush, vapidFromEnv} from '@/lib/push/vapid'
import { verifyMgmtToken} from '@/lib/push/mgmtToken'
import { safeLog} from '@/lib/safeLog'

// 測試推送 —— 只 send 俾。
// 同 cron 一樣係空白推送：伺服器唔知考試日期，「係測試」由裝置
// 本機 IDB 嘅 testUntil 判斷（lib/push/client.ts sendTestPush）。
// 冇 token / token 唔啱 = 403，唔可以攞嚟騷擾其他訂閱者。

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** 同一端點 60 秒一次（best-effort，serverless 多實例唔保證；自己部機，風險低）。 */
const lastTest = new Map<string, number>()

export async function POST(req: Request) {
const vapid = vapidFromEnv()
if (!vapid) return NextResponse.json({ error: 'push-not-configured'}, { status: 503})

const read = await readJsonLimited<Record<string, unknown>>(req, BODY_LIMIT.small)
if (!read.ok) return NextResponse.json({ error: 'bad-json'}, { status: read.status})
const body = (read.value?? {}) as Record<string, unknown>
const endpoint = body.endpoint
const token = body.managementToken
if (typeof endpoint!== 'string' || endpoint.length > 1024 ||
typeof token!== 'string' || token.length === 0 || token.length > 128) {
return NextResponse.json({ error: 'bad-request'}, { status: 400})
}
try { if (new URL(endpoint).protocol!== 'https:') throw new Error('scheme')}
catch { return NextResponse.json({ error: 'bad-request'}, { status: 400})}

const key = createHash('sha256').update(endpoint).digest('hex')
const now = Date.now()
if (now - (lastTest.get(key)?? 0) < 60_000) {
return NextResponse.json({ error: 'too-soon'}, { status: 429})
}

try {
const supabase = getServiceSupabase()
const { data: row, error} = await supabase
.from('push_subscriptions').select('token_hash').eq('endpoint', endpoint).maybeSingle()
if (error) throw error
if (!row?.token_hash ||!verifyMgmtToken(token, row.token_hash)) {
return NextResponse.json({ error: 'forbidden'}, { status: 403})
}
lastTest.set(key, now)
const res = await sendEmptyPush(endpoint, vapid.keys, vapid.subject, 120)
if (res.gone) {
await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint)
return NextResponse.json({ error: 'gone'}, { status: 410})
}
if (!res.ok) return NextResponse.json({ error: 'push-failed', status: res.status}, { status: 502})
return NextResponse.json({ ok: true})
} catch (e) {
safeLog('error', 'push/test', e)
return NextResponse.json({ error: 'test-failed'}, { status: 500})
}
}
