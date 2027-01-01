import type { Metadata } from 'next'
import MonthlyReportClient from './MonthlyReportClient'
import { getServerLocale } from '@/lib/serverLocale'

// 家長月度報告（D16）：個人練習數據頁，noindex（lib/seoPolicy 亦有列），
// 唔入 sitemap。數據喺 client 由既有紀錄聚合，伺服器唔收唔存。
export async function generateMetadata(): Promise<Metadata> {
  const en = (await getServerLocale()) === 'en'
  return {
    title: en ? 'Monthly report for parents | DSE Level Up' : '家長月度報告 | DSE Level Up', // i18n-exempt: 中文 title（英文版喺三元前半）
    robots: { index: false, follow: false },
  }
}

export default function Page() {
  return <MonthlyReportClient />
}
