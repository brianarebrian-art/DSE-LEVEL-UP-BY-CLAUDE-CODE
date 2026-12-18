import { NextResponse } from 'next/server'
import { CONCEPT_TEXTS, TITLE_PATTERN_SOURCES, textsInQuestion } from '@/lib/conceptNet'
import { conceptPreview } from '@/lib/practice/conceptPreview'
import { loadSampledBank } from '@/lib/practice/bankCache'
import type { MCQuestion } from '@/data/questions/types'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const TEXT_ID = /^[a-z0-9-]{1,40}$/

/**
 * GET /api/concept-net/preview?text=lunyu
 * At most four stems and explanations, after the student opens that text.
 * No options and no correctIndex.
 */
export async function GET(request: Request) {
  const text = new URL(request.url).searchParams.get('text') ?? ''
  if (!TEXT_ID.test(text) || !CONCEPT_TEXTS.some((t) => t.id === text)) {
    return NextResponse.json({ error: 'invalid_text' }, { status: 400 })
  }
  // DB 內按篇名 pattern 抽 4 題，唔載入成科中文池（egress 減量 2026-12-18）。
  // seed 固定，同一篇每次預覽同一組題；conceptPreview 再確認篇名命中。
  const bank = (await loadSampledBank('chinese', {
    types: ['mc'],
    limit: 4,
    seed: `concept-preview:${text}`,
    contentPattern: TITLE_PATTERN_SOURCES[text] ?? null,
    accept: (q) => q.type === 'mc' && textsInQuestion(q.content, q.topicZh).includes(text),
  })) as MCQuestion[]
  const items = conceptPreview(bank, text)
  for (const item of items) {
    if ('correctIndex' in item || 'options' in item || 'referenceAnswer' in item) {
      return NextResponse.json({ error: 'answer_leak_guard' }, { status: 500 })
    }
  }
  return NextResponse.json({ text, items }, { headers: { 'cache-control': 'no-store' } })
}
