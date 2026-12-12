import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import ArticleJsonLd from '@/components/Seo/ArticleJsonLd'
import { JsonLd } from '@/components/Seo/JsonLd'
import AboutClient from './AboutClient'
import { ABOUT_FAQS, faqPageSchema, localiseFaq } from '@/lib/faq'
import { SITE_ORIGIN } from '@/lib/site'
import { getServerLocale } from '@/lib/serverLocale'
import type { Locale } from '@/lib/dictionary'

// 2026-08-21：本版原本淨係一個 client component，冇自己嘅 metadata，所以喺搜尋
// 結果同社交預覽入面同全站其他頁共用同一個泛用標題。老師／家長好多時就係由
// 搜尋結果撳入嚟，泛用標題等於冇講過呢版係咩。
//
// Next.js 只認 server component 嘅 `metadata`，所以呢度拆成「殼（server，帶
// metadata）＋ 內容（client，帶 i18n）」—— 同 /privacy、/community-safety 一致。
// 2026-12-12 雙語收尾：metadata 按伺服器語言出中／英版（lib/serverLocale.ts）。
// 中文版逐字不變；英文 description 同樣 150–160 字元。頁面本身要用返同一份
// metadata（breadcrumb／Article JSON-LD），所以抽成函數，generateMetadata
// 同 Page 共用，唔抄兩份。
function aboutMetadata(locale: Locale) {
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'About & method | DSE Level Up' : '關於＋方法 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en
      ? 'Why DSE Level Up offers original rewritten DSE practice: core features free, no ads, clear data handling and service limits, and no affiliation with the HKEAA.'
      : '認識 DSE Level Up 為香港 DSE 考生提供原創改寫練習的原因、基本功能免費、冇廣告嘅原則、資料處理方式與服務界線；頁面同時說明平台並非考評局、認證機構或危機支援服務，讓學生、家長和教師可按公開資料判斷是否適合使用。內容會隨實際服務更新，並連結相關政策供進一步核對，不以搜尋文案取代實際頁面揭示。可先核對。', // i18n-exempt: 中文 SEO description（英文版喺上面三元）
  }, '/about', locale)
}

export async function generateMetadata() {
  return aboutMetadata(await getServerLocale())
}

// The FAQ near the foot of the page, as FAQPage structured data (founders' reply 61a).
// Same text as the visible list (components/FAQSection.tsx reads lib/faq.ts too).
// Language follows the server locale, matching the metadata above it; the
// visible list follows the client locale, so the two can differ for one visit
// after a language switch — the schema describes the same questions either way.
function faqJsonLd(en: boolean) {
  return {
    '@context': 'https://schema.org',
    ...faqPageSchema(localiseFaq(ABOUT_FAQS, en), `${SITE_ORIGIN}/about`),
  }
}

export default async function Page() {
  const locale = await getServerLocale()
  const metadata = aboutMetadata(locale)
  const en = locale === 'en'
  return (
    <>
      <PageBreadcrumb
        path="/about"
        title={en ? 'About & method' : '關於＋方法'} // i18n-exempt: 中文 breadcrumb 名（英文版喺三元前半）
        titleEn="About & method"
      />
      <JsonLd data={faqJsonLd(en)} />
      <AboutClient />
      {/* Article 結構化資料 ＋ 頁底可見日期（日期由 lib/articleDates.ts 讀） */}
      <ArticleJsonLd
        route="/about"
        meta={metadata}
        locale={locale}
        visibleHeadline={en ? 'About DSE Level Up, and how it works' : '關於 DSE Level Up，同埋我哋點做'} // i18n-exempt: 中文可見 H1（英文版喺三元前半）
      />
    </>
  )
}
