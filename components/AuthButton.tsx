'use client'

import Link from 'next/link'
import { LogIn, LogOut } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useAuthSession, authSignOut } from '@/lib/auth/session'

const AUTH_ENABLED = process.env.NEXT_PUBLIC_AUTH_ENABLED === 'true'

// Inner component calls useSession — only mounted when auth is enabled (so the
// SessionProvider is guaranteed to wrap it).
//
// G-A3：未登入去 /sign-in（Google＋可選電郵），唔喺 navbar 直接只開 Google，
// 方便多種登入；已有 session cookie 嘅學生返嚟會自動顯示已登入（「自動登入」）。
function AuthButtonInner({ onAction }: { onAction?: () => void }) {
  const { user, status } = useAuthSession()
  const t = useT()

  if (status === 'loading') {
    return (
      <div className="grid min-h-11 min-w-11 place-items-center" aria-hidden>
        <div className="w-7 h-7 rounded-full bg-black/10 animate-pulse" />
      </div>
    )
  }

  if (user) {
    const label = user.name ?? user.email ?? t.auth.user
    const initial = label.charAt(0).toUpperCase()
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/account"
          onClick={() => onAction?.()}
          aria-label={label}
          title={user.email ?? label}
          className="grid min-h-11 min-w-11 place-items-center rounded-full"
        >
          <span className="w-7 h-7 rounded-full bg-accent-strong text-on-accent grid place-items-center text-xs font-medium">
            {initial}
          </span>
        </Link>
        <button
          onClick={() => {
            onAction?.()
            authSignOut()
          }}
          className="btn-text text-sm"
        >
          <LogOut size={14} /> {t.auth.signOut}
        </button>
      </div>
    )
  }

  return (
    <Link
      href="/sign-in"
      onClick={() => onAction?.()}
      // whitespace-nowrap：橫向導航條擠迫時「登入」會斷成兩行，令掣高度
      // 不一致。同 2026-07-28 導航條修正一致，一律唔准喺條 bar 入面斷行。
      className="btn-secondary !min-h-[44px] text-sm whitespace-nowrap"
    >
      <LogIn size={14} /> {t.auth.signIn}
    </Link>
  )
}

export default function AuthButton({ onAction }: { onAction?: () => void }) {
  if (!AUTH_ENABLED) return null
  return <AuthButtonInner onAction={onAction} />
}
