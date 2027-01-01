import { NextResponse } from 'next/server'
import { BODY_LIMIT, readJsonLimited } from '@/lib/api/readJson'
import { requireFounder } from '@/lib/auth/founderAllowlist'
import { assertSameOrigin } from '@/lib/founder/origin'
import { safeLog } from '@/lib/safeLog'
import { previewResearchEnv, isPreviewResearchHidden, previewResearchPublicHost } from '@/lib/preview-research/gate'
import { listPreviewResponseHttp, submitPreviewResponse } from '@/lib/preview-research/handlers'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  const env = previewResearchEnv()
  const host = previewResearchPublicHost(request.headers.get('host'), request.headers.get('x-forwarded-host'))
  if (isPreviewResearchHidden(env, host)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  const read = await readJsonLimited(request, BODY_LIMIT.small)
  if (!read.ok) return NextResponse.json({ error: read.error }, { status: read.status })
  try {
    const result = await submitPreviewResponse({ env, host, body: read.value })
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    safeLog('error', 'api/dev/research', error)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  const env = previewResearchEnv()
  const host = previewResearchPublicHost(request.headers.get('host'), request.headers.get('x-forwarded-host'))
  if (isPreviewResearchHidden(env, host)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  try {
    const staff = !!(await requireFounder())
    const result = await listPreviewResponseHttp({ env, host, staff })
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    safeLog('error', 'api/dev/research', error)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
