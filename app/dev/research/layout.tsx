import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { completeSeoMetadata } from '@/lib/seo'
import { isPreviewResearchHidden, previewResearchPublicHost } from '@/lib/preview-research/gate'

export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata({
  title: '預覽問卷 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '只供預覽。正式環境不提供。不收集姓名、電郵或學校。', // i18n-exempt: zh-Hant fixed search metadata
  robots: { index: false, follow: false },
}, '/dev/research')

export default async function PreviewResearchLayout({ children }: { children: ReactNode }) {
  const headerList = await headers()
  const host = previewResearchPublicHost(headerList.get('host'), headerList.get('x-forwarded-host'))
  if (isPreviewResearchHidden(undefined, host)) notFound()
  return children
}
