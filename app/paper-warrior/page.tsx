import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import PaperWarriorClient from './PaperWarriorClient'
import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'

// 紙筆戰士 —— 生成可打印 A4 卷（純前端 window.print()，$0，無後端 PDF 服務）。
// <body> 係暗色，本頁跟 light-first 慣例補底色。

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE printable practice papers | DSE Level Up' : 'HKDSE 列印練習卷｜文憑試模擬練習卷 | DSE Level Up',
    description: en ? 'HKDSE printable practice papers by subject and topic: write on paper, then check answers. One free trial, then HK$12 single or HK$79 for 10.' : 'HKDSE 文憑試列印練習卷：按科目與課題組卷，紙筆作答後自行對答案。免費試一份，之後單份 HK$12、十份套裝 HK$79。並非考評局試卷。',
  }, '/paper-warrior', locale)
}

export default async function PaperWarriorPage() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PageBreadcrumb
        path="/paper-warrior"
        title={en ? 'Printable practice papers' : '列印練習卷'} // i18n-exempt: 中文 breadcrumb 名（英文版喺三元前半）
        titleEn="Printable practice papers"
      />
      <PaperWarriorClient />
    </div>
  )
}
