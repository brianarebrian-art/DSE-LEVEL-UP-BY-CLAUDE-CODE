import type { Metadata } from 'next'
import HomePageClient from './HomePageClient'
import HomeRoutesNav from '@/components/HomeRoutesNav'
import { createSeoMetadata, breadcrumbJsonLd } from '@/lib/seo'
import { homeSeoDescription, homeSeoDescriptionEn } from '@/lib/dynamicSeoDescriptions'
import { getServerLocale } from '@/lib/serverLocale'
import { JsonLd } from '@/components/Seo/JsonLd'

// 2026-12-12 雙語收尾：按伺服器語言出中／英 metadata（見 lib/serverLocale.ts）。
// 中文標題係創辦人定版、測試鎖定，逐字不變；英文 description 同中文一樣
// 中文 65–80 字元、英文 140–160 字元（lib/dynamicSeoDescriptions.ts）。
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return createSeoMetadata({
    title: en
      ? 'DSE Level Up | DSE revision platform | Master the logic, not memorised answers'
      : 'DSE Level Up | DSE 溫習平台 | 選擇題練判斷', // i18n-exempt: 中文 SEO title（英文版喺上面三元）
    description: en ? homeSeoDescriptionEn() : homeSeoDescription(),
    path: '/',
    type: 'website',
    locale,
  })
}

export default function HomePage() {
  return <>
    <JsonLd data={breadcrumbJsonLd([{ name: 'DSE Level Up', path: '/' }])} />
    <HomePageClient />
    {/* SEO / crawler routes: keep links, demote visual weight so this is not a second hero. */}
    <HomeRoutesNav />
  </>
}
