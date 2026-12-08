'use client'

import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'

/** Never keep a server snapshot as a fallback after the browser starts refreshing. */
export default function LiveBankCount({ subject, field = 'total' }: {
  subject?: string
  field?: 'total' | 'mc' | 'written'
}) {
  const counts = useLiveBankCounts()
  const value = counts
    ? subject ? counts.subjects[subject]?.[field] ?? 0 : counts[field]
    : null
  return <>{value === null ? '—' : value.toLocaleString()}</>
}
