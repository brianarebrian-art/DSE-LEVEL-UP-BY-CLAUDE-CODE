'use client'

import { useEffect, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import {
  EXTRA_TIME_FACTORS,
  extraTimeLabel,
  readExtraTimeFactor,
  writeExtraTimeFactor,
  type ExtraTimeFactor,
} from '@/lib/gap-repair/extra-time'

export default function ExtraTimeControl() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [factor, setFactor] = useState<ExtraTimeFactor>(1)

  useEffect(() => {
    setFactor(readExtraTimeFactor())
  }, [])

  return (
    <fieldset className="rounded-xl border border-line p-3">
      <legend className="px-1 text-sm font-medium text-ink">{en ? 'Extra time' : '額外時間'}</legend>
      <p className="mb-2 text-xs text-ink-muted">
        {en ? 'Lengthens timers on this device. It does not change the task.' : '只延長此裝置上的計時，不改變題目。'}
      </p>
      <div className="flex flex-wrap gap-2">
        {EXTRA_TIME_FACTORS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={factor === value}
            className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-sm ${
              factor === value ? 'border-accent bg-accent/10 text-ink' : 'border-line text-ink-soft'
            }`}
            onClick={() => {
              writeExtraTimeFactor(value)
              setFactor(value)
            }}
          >
            {extraTimeLabel(value, en)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
