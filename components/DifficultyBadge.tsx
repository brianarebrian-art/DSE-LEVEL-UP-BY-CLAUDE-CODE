'use client'

import type { Difficulty } from '@/data/questions'
import { difficultyTier } from '@/lib/difficulty'
import { useLocale } from '@/lib/i18n'

// Minimal difficulty chip (UI 降噪). HARD renders NOTHING — its difficulty is felt
// through the question itself, not announced. Single render path for every label.
export default function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const t = difficultyTier(difficulty)
  const label = en ? t.labelEn : t.label
  if (!label) return null
  return (
    <span
      className={`ds-badge badge-keep shrink-0 ${t.badgeClass}`}
    >
      {label}
    </span>
  )
}
