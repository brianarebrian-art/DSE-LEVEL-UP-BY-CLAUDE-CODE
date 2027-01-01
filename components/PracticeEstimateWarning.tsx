'use client'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
export default function PracticeEstimateWarning() {
  const { locale } = useLocale(); const en = locale === 'en'
  return <p className="text-xs leading-relaxed text-ink-muted" role="note">{en
    ? 'Platform practice estimate only — not a DSE grade prediction. It is worked out from multiple-choice answers on this site, has not been calibrated against real DSE results, and does not cover written papers, listening, speaking, practical work or school-based assessment. '
    : '平台內練習估算，不是 DSE 成績預測。估算只按你喺本站嘅選擇題作答計算，未用真實 DSE 成績校準，亦不涵蓋書寫卷、聆聽、口試、實作或校本評核。'}
    <Link href="/about#practice-figures" className="text-accent hover:underline">{en ? 'How it is worked out' : '點計同有咩限制'}</Link></p>
}
