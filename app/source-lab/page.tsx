import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import SourceLabPageClient from './SourceLabPageClient'

// 2026-12-16 P3 SEO：metadata 中英雙版同步，中文 description 65–80 字元、
// HKDSE 關鍵字前置；介面口語不變。拆殼原因見 app/about/page.tsx。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE History source analysis | DSE Level Up' : 'HKDSE 歷史科史料判讀室 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en ? 'HKDSE History source analysis practice: separate facts, interpretations and positions, and check source evidence. Not official HKEAA questions or answers.' : 'HKDSE 歷史科史料判讀練習：分開閱讀事實、詮釋與立場，核對每則材料的來源證據，並非考評局官方試題、答案或評分準則。先定標準，再比較證據。', // i18n-exempt: 中文 SEO description（英文版喺三元前半）
  }, '/source-lab', locale)
}

export default async function Page() {
  const en = (await getServerLocale()) === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink">
      <PageBreadcrumb path="/source-lab" title={en ? 'Source analysis lab' : '史料判讀室'} titleEn="Source analysis lab" />
      <SourceLabPageClient />
    </div>
  )
}
