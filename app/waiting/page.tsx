import { completeSeoMetadata } from '@/lib/seo'
import EmergencyBanner from '../relax/components/EmergencyBanner'
import ExitBar from '../relax/components/ExitBar'
import WaitingClient from './WaitingClient'

// 2026-08-21：本版原本淨係一個 client component，冇自己嘅 metadata，所以喺搜尋
// 結果同社交預覽入面同全站其他頁共用同一個泛用標題。老師／家長好多時就係由
// 搜尋結果撳入嚟，泛用標題等於冇講過呢版係咩。
//
// Next.js 只認 server component 嘅 `metadata`，所以呢度拆成「殼（server，帶
// metadata）＋ 內容（client，帶 i18n）」—— 同 /privacy、/community-safety 一致。
//
// 階段 3（平替方案）：URL 唔搬，唔做 redirect；直接 import relax layout 嘅
// ExitBar＋EmergencyBanner，令熱線（2896 0000／2382 0000／18288）喺內容之前、
// 第一屏出現，同 /relax/** 一致。WaitingClient 自帶嘅重複熱線 markup 已刪。
export const metadata = completeSeoMetadata({
  title: '放榜前 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '放榜前的本機緩衝工具，提供每日文字、呼吸練習、時間囊與真實求助方向。', // i18n-exempt: zh-Hant fixed search metadata
}, '/waiting')

export default function Page() {
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <div className="mx-auto max-w-2xl px-4 pt-8">
        <ExitBar />
        <EmergencyBanner />
      </div>
      <WaitingClient />
    </div>
  )
}
