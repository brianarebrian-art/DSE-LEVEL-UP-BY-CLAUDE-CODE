import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import BreathingExercise from '../components/BreathingExercise'

// /relax/breathing — 全屏 4-7-8 呼吸（語音引導）。

// description 長度跟 html lang 標準：中文 65-80、英文 140-160 code points。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Breathing exercise | DSE Level Up' : '呼吸練習 | DSE Level Up',
    description: en ? 'Follow a 4-7-8 breathing animation and voice rhythm you can stop at any time, and settle your pace before study or an exam. No health data is collected.' : '跟隨可隨時停止的 4-7-8 呼吸動畫與語音節奏，在溫習或考前需要短暫停頓時自行調整步伐。本工具不收集情緒或健康資料，亦不作醫療診斷。',
  }, '/relax/breathing', locale)
}

export default function RelaxBreathingPage() {
  return <BreathingExercise />
}
