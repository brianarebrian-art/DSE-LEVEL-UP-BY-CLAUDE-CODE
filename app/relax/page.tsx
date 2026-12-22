import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import RelaxPageClient from './RelaxPageClient'

// 拆殼原因見 app/about/page.tsx —— Next.js 只認 server component 嘅 `metadata`。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Breathing space | DSE Level Up' : '呼吸空間 | DSE Level Up',
    description: en ? 'A breathing space with breathing, grounding and quiet recharge tools for study stress. Rest at your own pace; this is not a substitute for crisis support.' : '呼吸空間提供呼吸、接地與獨處充電工具，讓你在溫習壓力較大時按自己的節奏短暫休息，再按需要回到學習。這些工具不替代醫療、輔導或危機支援。',
  }, '/relax', locale)
}

export default function Page() {
  return <RelaxPageClient />
}
