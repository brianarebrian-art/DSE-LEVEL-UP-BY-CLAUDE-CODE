import { notFound } from 'next/navigation'
import QuestionnaireForm from '@/components/preview-research/QuestionnaireForm'
import { PREVIEW_SURVEY_ID } from '@/lib/preview-research/instrument'

export const dynamic = 'force-dynamic'

export default async function PreviewSurveyPage({
  params,
}: {
  params: Promise<{ surveyId: string }>
}) {
  const { surveyId } = await params
  if (surveyId !== PREVIEW_SURVEY_ID) notFound()
  return <QuestionnaireForm />
}
