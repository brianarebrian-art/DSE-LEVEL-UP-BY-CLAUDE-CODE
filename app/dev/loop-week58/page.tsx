import { notFound } from 'next/navigation'
import { LoopWeek58Preview } from '@/components/loop/LoopWeek58Preview'
import { isLoopDisclosureRouteHidden } from '@/lib/loop-engineering/disclosure'
import { loadWeek58PreviewModel } from '@/lib/loop-engineering/week58-batch'
import { completeSeoMetadata } from '@/lib/seo'

// 第 5–8 星期草稿的內部預覽。正式環境回 404。學生練習經題庫 loader，不經此頁。
export const dynamic = 'force-dynamic'

export const metadata = completeSeoMetadata({
  title: '升級草稿預覽 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: '內部預覽必修數學升級草稿。正式環境不提供此頁。學生練習經題庫載入，不經此頁。', // i18n-exempt: zh-Hant fixed search metadata
}, '/dev/loop-week58')

export default function LoopWeek58Page() {
  if (isLoopDisclosureRouteHidden()) notFound()
  return <LoopWeek58Preview model={loadWeek58PreviewModel()} />
}
