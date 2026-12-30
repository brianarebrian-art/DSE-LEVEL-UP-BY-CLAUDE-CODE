import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import GapRepairPreviewClient from './GapRepairPreviewClient'

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Form preview | DSE Level Up' : '題型預覽 | DSE Level Up',
    description: en
      ? 'Local preview of original fixture forms, coverage cards, and module shells. Fixture data is not the live bank.'
      : '本機預覽原創示範題型、覆蓋卡與模組外殼。示範資料不是正式題庫。',
    robots: { index: false, follow: false },
  }, '/preview/gap-repair', locale)
}

export default function GapRepairPreviewPage() {
  return <GapRepairPreviewClient />
}
