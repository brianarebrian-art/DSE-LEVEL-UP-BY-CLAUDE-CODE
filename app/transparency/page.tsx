import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import ArticleJsonLd from '@/components/Seo/ArticleJsonLd'
import TransparencyClient from './TransparencyClient'
import { recentWithdrawals } from '@/data/questions/repair-stats'
import { CLOUD_MIRROR_WITHHELD } from '@/data/questions/summary.generated'
import { getServerLocale } from '@/lib/serverLocale'
import type { Locale } from '@/lib/dictionary'

// 2026-08-21：本版原本淨係一個 client component，冇自己嘅 metadata，所以喺搜尋
// 結果同社交預覽入面同全站其他頁共用同一個泛用標題。老師／家長好多時就係由
// 搜尋結果撳入嚟，泛用標題等於冇講過呢版係咩。
//
// Next.js 只認 server component 嘅 `metadata`，所以呢度拆成「殼（server，帶
// metadata）＋ 內容（client，帶 i18n）」—— 同 /privacy、/community-safety 一致。
// 2026-12-16 P3 SEO：metadata 中英雙版同步，中文 description 65–80 字元。
function transparencyMetadata(locale: Locale) {
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Trust and transparency | HKDSE practice platform | DSE Level Up' : '信任與透明｜HKDSE 文憑試練習平台 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en ? 'How this HKDSE practice platform makes and updates questions, where AI is involved, and what was corrected. Automated checks are not teacher certification.' : '查閱 HKDSE 文憑試練習平台如何製作及更新題目、AI 參與範圍與修正紀錄，不把自動檢查說成真人教師逐題認證，方便核對平台聲稱。', // i18n-exempt: 中文 SEO description（英文版喺三元前半）
  }, '/transparency', locale)
}

export async function generateMetadata() {
  return transparencyMetadata(await getServerLocale())
}

export default async function Page() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return (
    <>
      <PageBreadcrumb path="/transparency" title={en ? 'Trust and transparency' : '信任與透明'} titleEn="Trust and transparency" />
      {/* Dated withdrawal records are not current inventory totals. */}
      <TransparencyClient withdrawals={recentWithdrawals()} cloudMirrorWithheld={CLOUD_MIRROR_WITHHELD} />
      {/* Article 結構化資料 ＋ 頁底可見日期（日期由 lib/articleDates.ts 讀） */}
      <ArticleJsonLd route="/transparency" meta={transparencyMetadata(locale)} locale={locale} visibleHeadline={en ? 'Trust and transparency' : '信任與透明'} />
    </>
  )
}
