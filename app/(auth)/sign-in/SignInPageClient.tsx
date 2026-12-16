'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import { SignInBenefits, GuestStorageNote } from '@/components/SignInBenefits'

export default function SignInPageClient({ error, next = '/dashboard?sync=ok' }: { error?: string | null; next?: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const err = error || null

  return (
    <div className="min-h-[70vh] grid place-items-center px-4">
      <div className="w-full max-w-sm bg-surface-raised border border-line rounded-2xl p-6">
        <h1 className="text-xl font-bold text-ink mb-1">
          {en ? 'Sign in' : '登入'}
        </h1>
        <p className="text-sm text-ink-muted mb-5">
          {en
            ? 'Visitors get one free set of 10 questions every day; sign in to keep practising for free today. Basic features are free with no ads, and signing in never starts a charge.'
            : '訪客每日免費試 1 節 10 題；登入今日免費繼續。基本功能免費，冇廣告，登入唔會自動收費。'}
        </p>

        <SignInBenefits en={en} className="mb-4" />
        <GuestStorageNote en={en} className="mb-4" />
        <p className="text-xs text-ink-muted mb-4">
          {en
            ? 'No Google account? Sign-in is Google-only for now, so continuing practice needs a Google account; your latest result and the subject notes stay open without one.'
            : '冇 Google 帳戶？目前登入只支援 Google，繼續做練習需要 Google 帳戶；今節結果同學科筆記唔登入都睇得。'}
        </p>
        <p className="text-xs text-ink-muted mb-4">
          {en
            ? 'If you opened this inside Instagram, Facebook, WeChat or LINE, use your system browser (Safari / Chrome) to sign in.'
            : '若你喺 Instagram、Facebook、WeChat 或 LINE 內置瀏覽器打開，請改用系統瀏覽器（Safari／Chrome）登入。'}
        </p>

        {err && (
          <p className="text-sm text-rose mb-3" role="alert">
            {err === 'cancelled'
              ? en
                ? 'Sign-in was cancelled. You can still practise without an account.'
                : '已取消登入。你仍然可以唔登入繼續練習。'
              : en
                ? 'Google sign-in failed. Please try again, or practise without signing in.'
                : 'Google 登入失敗。請再試，或者唔登入繼續練習。'}
          </p>
        )}

        <GoogleSignInButton next={next} />

        <p className="text-sm text-ink-muted mt-4 text-center">
          {en ? 'New here? ' : '第一次嚟？'}
          <Link href={`/sign-up?next=${encodeURIComponent(next)}`} className="btn-text">
            {en ? 'Create account' : '建立帳戶'}
          </Link>
        </p>
      </div>
    </div>
  )
}
