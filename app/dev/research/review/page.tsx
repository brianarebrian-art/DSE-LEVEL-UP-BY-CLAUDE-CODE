import { headers } from 'next/headers'
import FounderSignIn from '@/components/preview-research/FounderSignIn'
import ReviewBoard from '@/components/preview-research/ReviewBoard'
import { getVerifiedFounderSession } from '@/lib/auth/founderAllowlist'
import { previewResearchEnv, previewResearchPublicHost } from '@/lib/preview-research/gate'
import { listPreviewResponseHttp } from '@/lib/preview-research/handlers'
import { isStoredPreviewResponse } from '@/lib/preview-research/parse'

export const dynamic = 'force-dynamic'

export default async function PreviewReviewPage() {
  const auth = await getVerifiedFounderSession()
  if (!auth.ok) {
    const reason = auth.reason === 'founder_sub_unset' ? 'unbound' : auth.reason === 'not_signed_in' ? 'signin' : 'denied'
    return <FounderSignIn reason={reason} />
  }
  const headerList = await headers()
  const host = previewResearchPublicHost(headerList.get('host'), headerList.get('x-forwarded-host'))
  const result = await listPreviewResponseHttp({ env: previewResearchEnv(), host, staff: true })
  const responses = Array.isArray(result.body.responses)
    ? result.body.responses.filter(isStoredPreviewResponse)
    : []
  return (
    <ReviewBoard
      responses={responses}
      storageError={result.status === 200 ? undefined : 'unavailable'}
    />
  )
}

