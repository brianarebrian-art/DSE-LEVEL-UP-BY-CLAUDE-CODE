import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { notFound } from 'next/navigation'
import { Rubric100GradePreview, type Rubric100PreviewSummary } from '@/components/loop/Rubric100GradePreview'
import { BANK_DISCLOSURE_ZH, DIFFICULTY_DISCLOSURE_ZH, PREVIEW_ITEM_LABEL_ZH } from '@/lib/loop-engineering/disclosure'
import { isRubric100GradeRouteHidden } from '@/lib/loop-engineering/rubric-100-v1'
import { completeSeoMetadata } from '@/lib/seo'

// 100 分預覽分級。正式環境回 404，不進入學生練習、目錄或批改。
export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata({
  title: '在練題 100 分預覽分級 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '只供預覽環境檢視未經核實的 100 分分級。正式環境不提供，亦不改變學生練習。', // i18n-exempt: zh-Hant fixed search metadata
}, '/dev/rubric-100-grades')

export default function Rubric100GradesPage() {
  if (isRubric100GradeRouteHidden()) notFound()
  const summary = JSON.parse(
    readFileSync(join(process.cwd(), 'data/loop-engineering/rubric-100-v1/summary.json'), 'utf8'),
  ) as Rubric100PreviewSummary
  return (
    <Rubric100GradePreview
      summary={summary}
      bankDisclosure={BANK_DISCLOSURE_ZH}
      difficultyDisclosure={DIFFICULTY_DISCLOSURE_ZH}
      previewLabel={PREVIEW_ITEM_LABEL_ZH}
    />
  )
}
