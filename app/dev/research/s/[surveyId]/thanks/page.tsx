import { notFound } from 'next/navigation'
import ThanksNote from '@/components/preview-research/ThanksNote'
import { PREVIEW_SURVEY_ID } from '@/lib/preview-research/instrument'

export const dynamic = 'force-dynamic'

export default async function PreviewThanksPage({
  params,
}: {
  params: Promise<{ surveyId: string }>
}) {
  const { surveyId } = await params
  if (surveyId !== PREVIEW_SURVEY_ID) notFound()
  return <ThanksNote />
}
