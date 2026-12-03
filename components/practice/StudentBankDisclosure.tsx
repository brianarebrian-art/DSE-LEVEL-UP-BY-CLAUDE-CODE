'use client'

import { useLocale } from '@/lib/i18n'
import {
  BANK_DISCLOSURE_EN,
  BANK_DISCLOSURE_ZH,
  DIFFICULTY_DISCLOSURE_EN,
  DIFFICULTY_DISCLOSURE_ZH,
  PREDICTION_DISCLOSURE_EN,
  PREDICTION_DISCLOSURE_ZH,
} from '@/lib/loop-engineering/disclosure'

/** Student-facing disclosure. Copy comes only from disclosure.ts. */
export function StudentBankDisclosure() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <aside
      aria-label={en ? 'About this question bank' : '關於本題庫'}
      className="rounded-2xl border border-line bg-surface-raised px-4 py-3 text-sm leading-relaxed text-ink"
    >
      <p>{en ? BANK_DISCLOSURE_EN : BANK_DISCLOSURE_ZH}</p>
      <p className="mt-2">{en ? DIFFICULTY_DISCLOSURE_EN : DIFFICULTY_DISCLOSURE_ZH}</p>
      <p className="mt-2">{en ? PREDICTION_DISCLOSURE_EN : PREDICTION_DISCLOSURE_ZH}</p>
    </aside>
  )
}
