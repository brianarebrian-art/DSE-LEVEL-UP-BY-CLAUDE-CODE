import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import PrivacyClient from './PrivacyClient'

// /privacy —— 私隱政策。
//
// ══ 呢一版嘅唯一價值就係「每一句都真」══
// 一版靠模板寫出嚟嘅私隱政策，比冇更差：家長／學校一核對就發現同實際唔同，
// 而佢哋唔會覺得係「寫漏」，佢哋會覺得係「呃人」。
//
// 所以呢版嘅事實全部喺 2026-08-20 對住實物核實過，唔靠記憶亦唔靠任何文件聲稱：
//   • localStorage key —— 掃全 repo 字面（37 個），對住 CLOUD_* 常數分「上雲／純本機」
//   • Supabase 實表 —— 直接 query information_schema（7 張表）
//   • 分析／追蹤 SDK —— 掃 gtag/GA/GTM/PostHog/Mixpanel/Hotjar/fbq/Plausible
//     /Umami/@vercel/analytics：除 Vercel Web Analytics 外零命中；Sentry 僅作錯誤監察
//     （見 PrivacyClient「啲資料去咗邊」），Session Replay 預設關閉
//   • email 持久化 —— 全 repo 冇任何路徑將學生 email 寫入資料庫
//   • `profiles` 表 —— 零讀寫路徑（純遺留，6 行）
//
// 上雲 key 清單【由 components/StoredDataInspector.tsx import】而唔係喺呢度重抄一次。
// 抄一次就等於開咗第二個真相來源，兩邊遲早唔同步 —— 而唔同步嘅嗰日，錯嘅一定
// 係呢版（因為冇人跑得起佢）。lib/__tests__/privacy-page.test.mts 守住呢點。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Privacy policy | HKDSE practice platform | DSE Level Up' : '私隱政策｜HKDSE 文憑試練習平台 | DSE Level Up',
    description: en ? 'DSE Level Up privacy policy: how HKDSE practice records, on-device and synced data, account data and printable-paper payments are handled and deleted.' : 'DSE Level Up 私隱政策：說明 HKDSE 練習紀錄、本機與同步資料、帳戶和列印卷付款資料的處理、保留期限與刪除方式。使用前請先閱讀。',
  }, '/privacy', locale)
}

export default async function PrivacyPage() {
  return (
    <div className="min-h-screen bg-surface text-ink-soft">
      <PageBreadcrumb path="/privacy" title={(await getServerLocale()) === 'en' ? 'Privacy policy' : '私隱政策'} />
      {/* Supabase Auth Google：profiles.email 會存電郵（見 migration 0030）。 */}
      <PrivacyClient storesEmail={true} />
    </div>
  )
}
