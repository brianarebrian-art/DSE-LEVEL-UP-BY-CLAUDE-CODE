'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import { COPY, PREVIEW_SURVEY_PATH, showCopy } from '@/lib/preview-research/instrument'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function PreviewHome() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-muted">{showCopy(COPY.homeKicker, en)}</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl">{showCopy(COPY.homeTitle, en)}</h1>
      <p className="mt-3 text-base leading-7 text-ink-soft">{showCopy(COPY.homeLead, en)}</p>
      <p className="mt-3 text-sm leading-6 text-ink-muted">{showCopy(COPY.storageRule, en)}</p>
      <section className="mt-8 rounded-2xl border border-line bg-surface-raised p-6" aria-labelledby="preview-link-heading">
        <h2 id="preview-link-heading" className="text-lg font-medium text-ink">{showCopy(COPY.linkLabel, en)}</h2>
        <p className="mt-2 break-all font-mono text-sm text-ink">{PREVIEW_SURVEY_PATH}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/dev/research/s/practice-flow"
            className={`inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent ${focusRing}`}
          >
            {showCopy(COPY.openForm, en)}
          </Link>
          <Link
            href="/dev/research/review"
            className={`inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 text-sm text-ink-soft ${focusRing}`}
          >
            {showCopy(COPY.reviewLink, en)}
          </Link>
        </div>
      </section>
    </div>
  )
}
