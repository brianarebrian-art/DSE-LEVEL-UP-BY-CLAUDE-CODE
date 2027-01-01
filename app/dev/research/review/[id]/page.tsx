import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import FounderSignIn from '@/components/preview-research/FounderSignIn'
import ReviewBoard from '@/components/preview-research/ReviewBoard'
import { getVerifiedFounderSession } from '@/lib/auth/founderAllowlist'
import { previewResearchEnv, previewResearchPublicHost } from '@/lib/preview-research/gate'
import { listPreviewResponseHttp } from '@/lib/preview-research/handlers'
import { isPreviewResponseId, isStoredPreviewResponse } from '@/lib/preview-research/parse'

export const dynamic = 'force-dynamic'

export default async function PreviewReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const auth = await getVerifiedFounderSession()
  if (!auth.ok) {
    const reason = auth.reason === 'founder_sub_unset' ? 'unbound' : auth.reason === 'not_signed_in' ? 'signin' : 'denied'
    return <FounderSignIn reason={reason} />
  }
  if (!isPreviewResponseId(id)) notFound()
  const headerList = await headers()
  const host = previewResearchPublicHost(headerList.get('host'), headerList.get('x-forwarded-host'))
  const result = await listPreviewResponseHttp({ env: previewResearchEnv(), host, staff: true })
  if (result.status !== 200) {
    return <ReviewBoard responses={[]} focusId={id} storageError="unavailable" />
  }
  const responses = Array.isArray(result.body.responses)
    ? result.body.responses.filter(isStoredPreviewResponse).filter((row) => row.id === id)
    : []
  if (responses.length === 0) notFound()
  return <ReviewBoard responses={responses} focusId={id} />
}
