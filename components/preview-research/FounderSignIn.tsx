'use client'

import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import { useLocale } from '@/lib/i18n'
import { COPY, PREVIEW_REVIEW_PATH, showCopy } from '@/lib/preview-research/instrument'

export default function FounderSignIn({ reason }: { reason: 'signin' | 'unbound' | 'denied' }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const lead = reason === 'unbound' ? COPY.unbound : reason === 'denied' ? COPY.denied : COPY.signInLead
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-2xl text-ink">{showCopy(COPY.reviewTitle, en)}</h1>
      <p className="mt-3 text-sm leading-6 text-ink-soft">{showCopy(lead, en)}</p>
      {reason === 'signin' && (
        <div className="mt-6">
          <GoogleSignInButton next={PREVIEW_REVIEW_PATH} />
        </div>
      )}
    </div>
  )
}
