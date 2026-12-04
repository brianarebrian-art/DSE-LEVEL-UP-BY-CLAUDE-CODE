'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { COPY, PREVIEW_SURVEY_PATH, showCopy } from '@/lib/preview-research/instrument'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function ThanksNote() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-muted">{showCopy(COPY.homeKicker, en)}</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-ink">{showCopy(COPY.thanksTitle, en)}</h1>
      <p className="mt-3 text-base leading-7 text-ink-soft">{showCopy(COPY.thanksBody, en)}</p>
      <Link href={PREVIEW_SURVEY_PATH} className={`mt-6 inline-flex min-h-11 items-center text-sm text-ink underline ${focusRing}`}>
        {showCopy(COPY.backToForm, en)}
      </Link>
    </div>
  )
}
