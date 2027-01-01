import { notFound } from 'next/navigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { localFormsPreviewOpen, shellFlagState } from '@/lib/forms/flags'
import LocalFormsClient from './LocalFormsClient'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata(
    {
      title: en ? 'Local form preview FIXTURE | DSE Level Up' : '本地題型預覽 FIXTURE | DSE Level Up',
      description: en
        ? 'Local-only form rendering preview using fixture items. Not a student page.'
        : '本地題型預覽，只用 FIXTURE 題目，不是學生頁。',
      robots: { index: false, follow: false },
    },
    '/local-forms',
    locale,
  )
}

export default function LocalFormsPage() {
  if (!localFormsPreviewOpen()) notFound()
  return <LocalFormsClient shells={shellFlagState()} />
}
