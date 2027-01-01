import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import ArticleJsonLd from '@/components/Seo/ArticleJsonLd'
import GuardiansClient from './GuardiansClient'
import { getServerLocale } from '@/lib/serverLocale'
import type { Locale } from '@/lib/dictionary'

// 家長指南（P0 審計 2026-12-16）：/guardians 以前 404，家長由搜尋入嚟搵唔到
// 免費／收費邊界同安全講法。metadata 按伺服器語言出中／英版，同 /about 一致。
function guardiansMetadata(locale: Locale) {
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Parents and guardians | DSE Level Up' : '家長指南 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺三元前半）
    description: en
      ? 'For parents and guardians: what DSE Level Up is, core features free with no ads, printable papers and paid notes pricing, no social interaction, privacy, and Hong Kong support hotlines.'
      : '畀家長睇：DSE Level Up 係咩、基本功能免費冇廣告、列印練習卷同付費筆記價錢、本站冇社交互動、私隱撮要，同香港求助熱線，方便家長判斷子女使用是否合適。', // i18n-exempt: 中文 SEO description（英文版喺上面三元）
  }, '/guardians', locale)
}

export async function generateMetadata() {
  return guardiansMetadata(await getServerLocale())
}

export default async function Page() {
  const locale = await getServerLocale()
  const metadata = guardiansMetadata(locale)
  const en = locale === 'en'
  return (
    <>
      <PageBreadcrumb
        path="/guardians"
        title={en ? 'Parents and guardians' : '家長指南'} // i18n-exempt: 中文 breadcrumb 名（英文版喺三元前半）
        titleEn="Parents and guardians"
      />
      <GuardiansClient />
      <ArticleJsonLd
        route="/guardians"
        meta={metadata}
        locale={locale}
        visibleHeadline={en ? 'A guide for parents and guardians' : '家長指南'} // i18n-exempt: 中文可見 H1（英文版喺三元前半）
      />
    </>
  )
}
