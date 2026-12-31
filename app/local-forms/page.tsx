import { notFound } from 'next/navigation'
import { completeSeoMetadata } from '@/lib/seo'
import { localFormsPreviewOpen, shellFlagState } from '@/lib/forms/flags'
import LocalFormsClient from './LocalFormsClient'

export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata(
  {
    title: '本地題型預覽 FIXTURE | DSE Level Up',
    description: 'Local-only form rendering preview using fixture items. Not a student page.',
    robots: { index: false, follow: false },
  },
  '/local-forms',
)

export default function LocalFormsPage() {
  if (!localFormsPreviewOpen()) notFound()
  return <LocalFormsClient shells={shellFlagState()} />
}
