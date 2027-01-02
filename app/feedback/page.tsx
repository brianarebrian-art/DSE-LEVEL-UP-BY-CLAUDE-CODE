import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import FeedbackClient from './FeedbackClient'

// 2026-12-16 P3 SEO：metadata 中英雙版同步，中文 description 65–80 字元、
// HKDSE 關鍵字前置；介面口語不變。拆殼原因見 app/about/page.tsx。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Feedback | HKDSE practice platform | DSE Level Up' : '意見回饋｜HKDSE 文憑試練習平台 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en ? 'HKDSE practice platform feedback: optional notes on features, comfort and whether you would mention the site. Saved only after sign-in, without account, email or IP, and with no score.' : 'HKDSE 文憑試練習平台意見回饋：可講功能、答題舒唔舒服同會否提起。意見可不填寫，登入後才保存，不記錄帳戶、電郵或 IP，沒有分數。', // i18n-exempt: 中文 SEO description（英文版喺三元前半）
  }, '/feedback', locale)
}

export default async function Page() {
  const en = (await getServerLocale()) === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink">
      <PageBreadcrumb path="/feedback" title={en ? 'Feedback' : '意見回饋'} titleEn="Feedback" />
      <FeedbackClient />
    </div>
  )
}
