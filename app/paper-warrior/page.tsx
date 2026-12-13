import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import PaperWarriorClient from './PaperWarriorClient'

// 紙筆戰士 —— 生成可打印 A4 卷（純前端 window.print()，$0，無後端 PDF 服務）。
// <body> 係暗色，本頁跟 light-first 慣例補底色。

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Printable practice papers | DSE Level Up' : '列印練習卷 | DSE Level Up',
    description: en ? 'Build a printable A4 practice paper from the question bank. Core features are free; printable papers: one free trial, then HK$12 single or HK$79 for 10.' : '從題庫建立可列印的 A4 練習卷，供你以紙筆完成後再回來自行對照答案。',
  }, '/paper-warrior', locale)
}

export default function PaperWarriorPage() {
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PaperWarriorClient />
    </div>
  )
}
