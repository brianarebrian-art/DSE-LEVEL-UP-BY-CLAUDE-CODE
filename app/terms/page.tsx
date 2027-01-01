import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import TermsClient from './TermsClient'

// /terms —— 使用條款。每一句都要對得上網站實際做法，不套用通用合約模板。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Terms of use | HKDSE practice platform | DSE Level Up' : '使用條款｜HKDSE 文憑試練習平台 | DSE Level Up',
    description: en ? 'DSE Level Up terms: HKDSE practice is not HKEAA papers and no grade is guaranteed. Printable-paper pricing, credits, refunds and referrals explained.' : 'DSE Level Up 使用條款：HKDSE 練習並非考評局試題，不保證成績或等級；列明列印卷收費、額度、退款與推薦朋友規則。請配合教師指引。',
  }, '/terms', locale)
}

export default async function TermsPage() {
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PageBreadcrumb path="/terms" title={(await getServerLocale()) === 'en' ? 'Terms of use' : '使用條款'} />
      <TermsClient />
    </div>
  )
}
