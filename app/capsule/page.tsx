import { completeSeoMetadata } from '@/lib/seo'
import EmergencyBanner from '../relax/components/EmergencyBanner'
import ExitBar from '../relax/components/ExitBar'
import CapsuleClient from './CapsuleClient'

// /capsule —— 時間囊。接替已刪除嘅「影子溫書室」。
//
// 見 docs/DECISION-no-interaction.md：本平台永久唔提供任何用戶對用戶互動。
// 舊功能真正服務緊嘅唔係「有人回覆你」，而係「有人明白你」—— 呢度將嗰件事
// 由「陌生人明白你」換成「幾個月後嘅你，會睇返幾個月前嘅你講過乜」。
//
// 零 server、零同步、零互動。內容一律留喺學生部機。
//
// 階段 3（平替方案）：URL 唔搬，唔做 redirect；直接 import relax layout 嘅
// ExitBar＋EmergencyBanner，令熱線（2896 0000／2382 0000／18288）喺內容之前、
// 第一屏出現 —— CapsuleClient 載入中（localStorage 未讀）嗰陣熱線一樣見到。
export const metadata = completeSeoMetadata({
  title: '時間囊 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '把想留給未來自己的文字在本機封存，到指定日期再開啟的個人時間囊工具。', // i18n-exempt: zh-Hant fixed search metadata
}, '/capsule')

export default function CapsulePage() {
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <div className="mx-auto max-w-2xl px-4 pt-8">
        <ExitBar />
        <EmergencyBanner />
      </div>
      <CapsuleClient />
    </div>
  )
}
