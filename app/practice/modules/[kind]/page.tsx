import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { isShellFlag } from '@/lib/gap-repair/flags'
import { notFound } from 'next/navigation'
import ModuleGate from './ModuleGate'

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Practice module | DSE Level Up' : '練習模組 | DSE Level Up',
    description: en
      ? 'A flagged practice shell. Default off. Not school assessment and not AI marking.'
      : '受開關控制的練習外殼。預設關閉。不是校本評核，也不是 AI 批改。',
    robots: { index: false, follow: false },
  }, '/practice/modules', locale)
}

export default async function PracticeModulePage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params
  if (!isShellFlag(kind)) notFound()
  return <ModuleGate kind={kind} />
}
