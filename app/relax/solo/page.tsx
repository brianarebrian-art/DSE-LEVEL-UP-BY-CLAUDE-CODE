import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import SoloPageClient from './SoloPageClient'

// 拆殼原因見 app/about/page.tsx —— Next.js 只認 server component 嘅 `metadata`。
// description 長度跟 html lang 標準：中文 65-80、英文 140-160 code points。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Quiet recharge | DSE Level Up' : '獨處充電 | DSE Level Up',
    description: en ? 'Use lo-fi radio, rain sounds, binaural beats and a focus timer to arrange quiet study time you can start or stop yourself. Effects vary by person.' : '使用 lo-fi 電台、雨聲白噪音、雙耳節拍與番茄鐘，為自己安排一段可自行開始或停止的安靜溫習時間。不同聲音的感受因人而異，可隨時關閉。',
  }, '/relax/solo', locale)
}

export default function Page() {
  return <SoloPageClient />
}
