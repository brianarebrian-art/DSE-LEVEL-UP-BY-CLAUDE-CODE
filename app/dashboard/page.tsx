import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import DashboardPageClient from './DashboardPageClient'

// 拆殼原因見 app/about/page.tsx —— Next.js 只認 server component 嘅 `metadata`。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'My progress | DSE Level Up' : '我的進度 | DSE Level Up',
    description: en ? 'See your practice progress and personal statistics from your records on this device.' : '查看由你本機練習紀錄整理的學習進度與個人統計。',
  }, '/dashboard', locale)
}

export default function Page() {
  return <DashboardPageClient />
}
