import { NextResponse } from 'next/server'
import { requireFounder } from '@/lib/auth/founderAllowlist'
import { assertSameOrigin } from '@/lib/founder/origin'
import { safeLog } from '@/lib/safeLog'
import { previewResearchEnv, isPreviewResearchHidden, previewResearchPublicHost } from '@/lib/preview-research/gate'
import { deletePreviewResponseHttp } from '@/lib/preview-research/handlers'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function DELETE(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const env = previewResearchEnv()
  const host = previewResearchPublicHost(request.headers.get('host'), request.headers.get('x-forwarded-host'))
  if (isPreviewResearchHidden(env, host)) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }
  try {
    const staff = !!(await requireFounder())
    const { id } = await ctx.params
    const result = await deletePreviewResponseHttp({ env, host, staff, id })
    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    safeLog('error', 'api/dev/research', error)
    return NextResponse.json({ error: 'internal' }, { status: 500 })
  }
}
