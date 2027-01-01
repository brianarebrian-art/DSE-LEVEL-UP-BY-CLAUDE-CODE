import { notFound } from 'next/navigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { isLocalAuditPreviewOpen } from '@/lib/audit/localGate'
import { loadFixtureDashboard } from '@/lib/audit/loadFixtureDashboard'
import AuditDashboardClient from './AuditDashboardClient'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata(
    {
      title: en ? 'Local audit progress FIXTURE | DSE Level Up' : '本地審核進度 FIXTURE | DSE Level Up',
      description: en
        ? 'Local-only audit progress preview using fixture records. Not a student page.'
        : '本地審核進度預覽，只用 FIXTURE 紀錄，不是學生頁。',
      robots: { index: false, follow: false },
    },
    '/local-audit',
    locale,
  )
}

export default function LocalAuditPage() {
  if (!isLocalAuditPreviewOpen()) notFound()
  const model = loadFixtureDashboard()
  return <AuditDashboardClient model={model} />
}
