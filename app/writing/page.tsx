import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import WritingClient from './WritingClient'

// 2026-12-16 P3 SEO：metadata 中英雙版同步，中文 description 65–80 字元、
// HKDSE 關鍵字前置；介面口語不變。拆殼原因見 app/about/page.tsx。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE English writing self-assessment | DSE Level Up' : 'HKDSE 英國語文寫作自評 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en ? 'HKDSE English writing self-assessment: check task response, organisation, language and revision step by step. No AI marking or grade prediction.' : 'HKDSE 英國語文寫作自評：按任務回應、組織、語言與修訂方向逐項檢查文章，不提供 AI 評分、批改或文憑試等級預測。可作下一次練習的檢查清單。', // i18n-exempt: 中文 SEO description（英文版喺三元前半）
  }, '/writing', locale)
}

export default async function Page() {
  const en = (await getServerLocale()) === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink">
      <PageBreadcrumb path="/writing" title={en ? 'English writing self-assessment' : '英文寫作自評'} titleEn="English writing self-assessment" />
      <WritingClient />
    </div>
  )
}
