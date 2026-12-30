'use client'

import { useLocale } from '@/lib/i18n'

// 緊急熱線橫幅（Sarah — NON-NEGOTIABLE，可以救人一命）。
// 全 relax 區唯一允許帶紅調嘅元素（極淡 danger tint）。
// 號碼為公開官方熱線：香港撒瑪利亞會 2896 0000（24小時）、生命熱線 2382 0000、
// 情緒支援熱線 18288。三條都要清晰可見、唔被任何圖案／浮層遮住。
export default function EmergencyBanner() {
  const { locale } = useLocale()
  const en = locale === 'en'
  // sticky + z-[120]：高過感官菜單彈窗（z-50）同全站浮層，彈窗開住
  // 熱線照見到照撳到（2026-12-30 P0 修復，何善恒 Brian 第二關批准）。
  return (
    <div className="hotline-card sticky top-[max(0.5rem,env(safe-area-inset-top))] z-[120] mb-6 p-4 rounded-xl border border-line-strong bg-surface-raised text-center shadow-lg">
      <p className="text-sm text-ink-soft leading-relaxed">
        {en ? "Feeling overwhelmed? You're not alone. The Samaritans 24hr hotline: " : '覺得頂唔順？你唔係一個人。撒瑪利亞會 24hr 熱線：'}
        <a href="tel:28960000" className="hotline-link text-[var(--btn-primary)]">2896 0000</a>
        {' | '}{en ? 'Suicide Prevention: ' : '生命熱線：'}
        <a href="tel:23820000" className="hotline-link text-[var(--btn-primary)]">2382 0000</a>
        {' | '}{en ? 'Emotional support: ' : '情緒支援熱線：'}
        <a href="tel:18288" className="hotline-link text-[var(--btn-primary)]">18288</a>
      </p>
      {/* FIX: [C14] 加醫療免責聲明；[B5] white/50（對比臨界）→ white/70 */}
      <p className="text-xs text-ink-muted mt-1 leading-relaxed">
        {en
          ? 'This platform is not a professional medical service; the information above is for reference only. In an emergency, call '
          : '本平台非專業醫療機構，以上資訊僅供參考。如情況緊急，請立即致電 '}
        <a href="tel:999" className="hotline-link text-[var(--btn-primary)]">999</a>
        {en ? ' immediately or go to the nearest A&E.' : ' 或前往就近急症室。'}
      </p>
    </div>
  )
}
