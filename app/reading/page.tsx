import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import ReadingClient from './ReadingClient'

// 2026-12-16 P3 SEO：metadata 中英雙版同步，中文 description 65–80 字元、
// HKDSE 關鍵字前置；介面口語不變。拆殼原因見 app/about/page.tsx。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE English reading practice | DSE Level Up' : 'HKDSE 英國語文閱讀練習 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en ? 'HKDSE English reading practice: original passages training inference, tone, rhetoric and evidence location, with vocabulary learning. Not HKEAA papers.' : 'HKDSE 英國語文閱讀練習：原創英文篇章訓練推論、語氣、修辭與證據定位，配合詞彙學習，並非考評局官方試題或評分服務。學生可作補充閱讀練習。', // i18n-exempt: 中文 SEO description（英文版喺三元前半）
  }, '/reading', locale)
}

export default async function Page() {
  const en = (await getServerLocale()) === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink">
      <PageBreadcrumb path="/reading" title={en ? 'English reading practice' : '英文閱讀練習'} titleEn="English reading practice" />
      <ReadingClient />
    </div>
  )
}
