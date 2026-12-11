'use client'

import { useLocale } from '@/lib/i18n'

// 緊急熱線橫幅（Sarah — NON-NEGOTIABLE，可以救人一命）。
// 全 relax 區唯一允許帶紅調嘅元素（極淡 danger tint）。
// 號碼為公開官方熱線：香港撒瑪利亞會 2896 0000（24小時）、生命熱線 2382 0000、
// 情緒支援熱線 18288。三條都要清晰可見、唔被任何圖案／浮層遮住。
export default function EmergencyBanner() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="mb-6 p-4 rounded-xl border border-line-strong bg-surface-raised text-center">
      <p className="text-sm text-ink-soft leading-relaxed">
        {en ? "Feeling overwhelmed? You're not alone. The Samaritans 24hr hotline: " : '覺得頂唔順？你唔係一個人。撒瑪利亞會 24hr 熱線：'}
        <a href="tel:28960000" className="text-accent underline underline-offset-2 px-1 min-h-11 inline-flex items-center">2896 0000</a>
        {' | '}{en ? 'Suicide Prevention: ' : '生命熱線：'}
        <a href="tel:23820000" className="text-accent underline underline-offset-2 px-1 min-h-11 inline-flex items-center">2382 0000</a>
        {' | '}{en ? 'Emotional support: ' : '情緒支援熱線：'}
        <a href="tel:18288" className="text-accent underline underline-offset-2 px-1 min-h-11 inline-flex items-center">18288</a>
      </p>
      {/* FIX: [C14] 加醫療免責聲明；[B5] white/50（對比臨界）→ white/70 */}
      <p className="text-xs text-ink-muted mt-1 leading-relaxed">
        {en
          ? 'This platform is not a professional medical service; the information above is for reference only. In an emergency, call 999 immediately or go to the nearest A&E.'
          : '本平台非專業醫療機構，以上資訊僅供參考。如情況緊急，請立即致電 999 或前往就近急症室。'}
      </p>
    </div>
  )
}
