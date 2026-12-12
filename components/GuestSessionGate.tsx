'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { signInWithGoogle } from '@/lib/auth/google-auth'
import { GUEST_FREE_SESSION_QUESTIONS } from '@/lib/guestPracticeQuota'
import { SignInBenefits, GuestStorageNote } from '@/components/SignInBenefits'

/**
 * Shown when an unsigned visitor has used their one free practice set.
 * Cost control (Fluid Active CPU) — not a paid upgrade wall.
 * 文案同全站統一：試用額度已用完，登入免費繼續；三點好處講實際機制。
 */
export default function GuestSessionGate({ returnPath }: { returnPath: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 pb-16 pt-10 text-center">
      <h1 className="text-2xl font-medium text-ink">
        {en ? 'Trial set used up — sign in to keep practising for free' : '試用額度已用完，登入免費繼續'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-muted">
        {en
          ? `Visitors can finish one free set of ${GUEST_FREE_SESSION_QUESTIONS} questions. Sign in with Google to keep practising for free — signing in never starts a charge, and basic features are free with no ads.`
          : `訪客免費試 1 節 ${GUEST_FREE_SESSION_QUESTIONS} 題。用 Google 登入就可以繼續免費做練習，唔會自動收費；基本功能免費，冇廣告。`}
      </p>
      <SignInBenefits en={en} className="mt-5 w-full max-w-md" />
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => void signInWithGoogle(returnPath)}
          className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-control)] bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en ? 'Continue with Google' : '用 Google 繼續'}
        </button>
        <Link
          href="/result"
          className="inline-flex min-h-12 items-center px-3 text-sm text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en ? 'See this session’s result' : '睇返今節結果'}
        </Link>
        <Link
          href="/notes"
          className="inline-flex min-h-12 items-center px-3 text-sm text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en ? 'Read subject notes' : '睇學科筆記'}
        </Link>
      </div>
      <GuestStorageNote en={en} className="mt-6 max-w-md" />
      <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-muted">
        {en
          ? 'No Google account? Sign-in is Google-only for now, so practice needs a Google account to continue; this session’s result and the subject notes stay open without one. What is synced and how to delete it: '
          : '冇 Google 帳戶？目前登入只支援 Google，繼續做練習需要 Google 帳戶；今節結果同學科筆記唔登入都睇得。會同步咩、點樣刪除：'}
        <Link href="/privacy" className="text-accent underline underline-offset-2">
          {en ? 'privacy policy' : '私隱政策'}
        </Link>
        {en ? '.' : '。'}
      </p>
    </div>
  )
}
