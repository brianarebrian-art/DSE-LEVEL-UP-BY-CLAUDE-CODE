import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import ArticleJsonLd from '@/components/Seo/ArticleJsonLd'
import AccessibilityClient from './AccessibilityClient'
import { getServerLocale } from '@/lib/serverLocale'
import type { Locale } from '@/lib/dictionary'

// 無障礙說明（D13，2026-12-16）：目標、功能、已知限制、axe 檢查結果、求助方法。
function accessibilityMetadata(locale: Locale) {
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Accessibility statement | DSE Level Up' : '無障礙說明 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en
      ? 'Accessibility at DSE Level Up: WCAG 2.1 AA target, reading settings, keyboard and screen-reader support, automated axe check results, known limits, and how to report a barrier.'
      : 'DSE Level Up 無障礙說明：WCAG 2.1 AA 目標、閱讀設定、鍵盤同讀屏支援、axe 自動檢查結果、已知限制，同埋遇到障礙點樣話我哋知。', // i18n-exempt: 中文 SEO description（英文版喺上面三元）
  }, '/accessibility', locale)
}

export async function generateMetadata() {
  return accessibilityMetadata(await getServerLocale())
}

export default async function Page() {
  const locale = await getServerLocale()
  const metadata = accessibilityMetadata(locale)
  const en = locale === 'en'
  return (
    <>
      <PageBreadcrumb
        path="/accessibility"
        title={en ? 'Accessibility statement' : '無障礙說明'} // i18n-exempt: 中文 breadcrumb 名（英文版喺三元前半）
        titleEn="Accessibility statement"
      />
      <AccessibilityClient />
      <ArticleJsonLd
        route="/accessibility"
        meta={metadata}
        locale={locale}
        visibleHeadline={en ? 'Accessibility statement' : '無障礙說明'} // i18n-exempt: 中文可見 H1（英文版喺三元前半）
      />
    </>
  )
}
