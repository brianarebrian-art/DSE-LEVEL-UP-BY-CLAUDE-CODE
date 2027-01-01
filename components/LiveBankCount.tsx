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
  // 預留固定闊度：數字到達時唔令卡片/句子跳版。載入中用同闊度骨架小方塊，
  // 唔扮 0、唔出假數字；讀屏由 role="status" 交代載入狀態。
  return (
    <span className="inline-block min-w-[4ch] text-center tabular-nums">
      {value === null ? (
        <span role="status" aria-label="題數載入中 · Loading question count" className="skeleton inline-block h-[1em] w-full align-[-0.15em]" />
      ) : (
        value.toLocaleString()
      )}
    </span>
  )
}
