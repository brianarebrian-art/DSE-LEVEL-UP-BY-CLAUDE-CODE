import { notFound } from 'next/navigation'
import { completeSeoMetadata } from '@/lib/seo'
import { isLocalAuditPreviewOpen } from '@/lib/audit/localGate'
import { loadFixtureDashboard } from '@/lib/audit/loadFixtureDashboard'
import AuditDashboardClient from './AuditDashboardClient'

export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata(
  {
    title: '本地審核進度 FIXTURE | DSE Level Up',
    description: 'Local-only audit progress preview using fixture records. Not a student page.',
    robots: { index: false, follow: false },
  },
  '/local-audit',
)

export default function LocalAuditPage() {
  if (!isLocalAuditPreviewOpen()) notFound()
  const model = loadFixtureDashboard()
  return <AuditDashboardClient model={model} />
}
