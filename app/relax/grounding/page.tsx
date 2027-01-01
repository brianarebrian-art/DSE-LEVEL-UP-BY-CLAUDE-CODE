import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import GroundingExercise from '../components/GroundingExercise'

// /relax/grounding — 5-4-3-2-1 五官落地練習（SEN-07 靜態安全網）。
// layout 已常駐 ExitBar + EmergencyBanner（真熱線 + 醫療免責），呢頁只放練習本身。

// description 長度跟 html lang 標準：中文 65-80、英文 140-160 code points。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Grounding exercise | DSE Level Up' : '接地練習 | DSE Level Up',
    description: en ? 'Use 5-4-3-2-1 sensory grounding steps to bring attention back to what you can see, hear and feel, as a short self-help pause during revision.' : '使用 5-4-3-2-1 感官接地步驟，把注意力帶回眼前可看見、聽見和感受到的事物，作為讀書期間短暫停下來、重新安頓自己的自助練習。',
  }, '/relax/grounding', locale)
}

export default function RelaxGroundingPage() {
  return <GroundingExercise />
}
