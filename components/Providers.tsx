'use client'

import { useEffect } from 'react'
import { autoFixLegacyIcons } from '@/src/lib/auto-fix-icons'
import { LanguageProvider } from '@/lib/i18n'
import SyncProvider from '@/components/SyncProvider'
import SettingsSync from '@/components/SettingsSync'
import ThemeProvider from '@/components/ThemeProvider'
import { AuthProvider } from '@/lib/auth/session'
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister'
import OfflineBanner from '@/components/OfflineBanner'

// LanguageProvider wraps everything so the whole UI can switch 中/EN client-side.
// AuthProvider mounts Supabase Auth session listener and exposes useAuthSession()
// app-wide. Login UI stays opt-in via NEXT_PUBLIC_AUTH_ENABLED inside AuthButton.
export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    autoFixLegacyIcons()
  }, [])

  return (
    // ThemeProvider 與 LanguageProvider 平行、互不巢狀依賴：主題用 `dse-theme`、
    // 語言用自己的鍵，切換其中一樣完全唔會觸碰另一樣（Brian 要求「語言轉換隔離」）。
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
        {/* SyncProvider = 進度／做緊嘅卷（/api/progress snapshot）
            SettingsSync = SEN 偏好設定（/api/sync/settings）—— 兩者數據唔重疊，
            所以唔會出現「兩條通道爭同一份數據」嘅時間戳競賽。 */}
          <SyncProvider>
            <SettingsSync>{children}</SettingsSync>
            {/* 離線層登記（唔 render 任何嘢）—— 見 components/ServiceWorkerRegister.tsx */}
            <ServiceWorkerRegister />
            {/* 站內離線提示＋重試（唔掂 SW／PWA 開關） */}
            <OfflineBanner />
          </SyncProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}
