'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { signInWithGoogle } from '@/lib/auth/google-auth'
import { GUEST_FREE_SESSION_QUESTIONS } from '@/lib/guestPracticeQuota'
import { SignInBenefits, GuestStorageNote } from '@/components/SignInBenefits'
import { trackAggregateEvent } from '@/lib/attribution'

/**
 * Shown when an unsigned visitor has used today's free practice set (one per day).
 * Cost control (Fluid Active CPU) — not a paid upgrade wall.
 * 文案同全站統一：試用額度已用完，登入免費繼續；三點好處講實際機制。
 */
export default function GuestSessionGate({ returnPath }: { returnPath: string }) {
  const viewedRef = useRef(false)
  useEffect(() => {
    if (viewedRef.current) return
    viewedRef.current = true
    trackAggregateEvent('signup_prompt_view', { placement: 'guest_gate' })
  }, [])
  const dismiss = (secondary_action: string) => () =>
    trackAggregateEvent('signup_prompt_dismiss', { placement: 'guest_gate', secondary_action })
  const { locale } = useLocale()
  const en = locale === 'en'

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 pb-16 pt-10 text-center">
      <h1 className="text-2xl font-medium text-ink">
        {en ? 'Today’s free set is done — sign in to keep practising, or come back tomorrow' : '今日免費嗰節做完喇，登入免費繼續，或者明日再嚟'}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-muted">
        {en
          ? `Visitors get one free set of ${GUEST_FREE_SESSION_QUESTIONS} questions every day (resets 4am Hong Kong time). Sign in with Google to keep practising for free today — signing in never starts a charge, and basic features are free with no ads.`
          : `訪客每日免費試 1 節 ${GUEST_FREE_SESSION_QUESTIONS} 題（香港時間凌晨 4 點重置）。用 Google 登入就可以今日繼續免費做練習，唔會自動收費；基本功能免費，冇廣告。`}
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
          onClick={dismiss('result')}
          className="inline-flex min-h-12 items-center px-3 text-sm text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en ? 'See this session’s result' : '睇返今節結果'}
        </Link>
        <Link
          href="/notes"
          onClick={dismiss('notes')}
          className="inline-flex min-h-12 items-center px-3 text-sm text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {en ? 'Read subject notes' : '睇學科筆記'}
        </Link>
      </div>
      {/* Peak-End：收尾講清今日已經行咗一步，明日仲有，唔催唔推銷。 */}
      <p className="mt-6 max-w-md text-sm leading-relaxed text-ink-soft">
        {en
          ? 'You finished today’s set. That counts. Rest if you need to — tomorrow brings another free set.'
          : '你做完今日嗰節，呢一步算數。需要就休息，明日又有一節免費練習。'}
      </p>
      <GuestStorageNote en={en} className="mt-6 max-w-md" />
      <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-muted">
        {en
          ? 'No Google account? Sign-in is Google-only for now. Without one you still get one free set every day, and this session’s result and the subject notes stay open. What is synced and how to delete it: '
          : '冇 Google 帳戶？目前登入只支援 Google。唔登入每日都有一節免費練習，今節結果同學科筆記都睇得。會同步咩、點樣刪除：'}
        <Link href="/privacy" className="text-accent underline underline-offset-2">
          {en ? 'privacy policy' : '私隱政策'}
        </Link>
        {en ? '.' : '。'}
      </p>
    </div>
  )
}
