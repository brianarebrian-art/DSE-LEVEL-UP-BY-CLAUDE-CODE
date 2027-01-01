'use client'

// 知識概念網 —— 中國語文指定文言範文十二篇（第 2 週 · 引擎三）
//
// 規格書 §4.4：「概念網係知識地圖而唔係收集圖鑑，強調『連接』而唔係『擁有』。」
// 所以呢一頁刻意冇：完成度百分比、解鎖動畫、成就彈窗、稀有度標籤。
// 撳節點出嘅係【該篇嘅題目同解析】—— 係學習材料，唔係分數。

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Network, Sparkles } from 'lucide-react'
import ConceptNet from '@/components/ConceptNet'
import MathText from '@/components/MathText'
import { useLocale } from '@/lib/i18n'
import type { ConceptNode } from '@/lib/conceptNet'
import { setTextPracticeHref } from '@/lib/setTexts'

type PreviewItem = { id: string; content: string; explanation: string }

export default function ConceptNetView() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [selected, setSelected] = useState<ConceptNode | null>(null)
  const [related, setRelated] = useState<PreviewItem[]>([])
  const [previewState, setPreviewState] = useState<'idle' | 'loading' | 'ready'>('idle')

  // The full Chinese bank stays on the server. Opening a text asks for at most four previews.
  useEffect(() => {
    if (!selected) {
      setRelated([])
      setPreviewState('idle')
      return
    }
    let alive = true
    setPreviewState('loading')
    fetch(`/api/concept-net/preview?text=${encodeURIComponent(selected.id)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('concept')
        const body = (await res.json()) as { items?: PreviewItem[] }
        if (!alive) return
        setRelated(body.items ?? [])
        setPreviewState('ready')
      })
      .catch(() => {
        if (!alive) return
        setRelated([])
        setPreviewState('ready')
      })
    return () => { alive = false }
  }, [selected])

 return (
 <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
 <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink-soft mb-6 transition-colors"
      >
 <ArrowLeft size={15} /> {en ? 'Back to progress' : '返回我的進度'}
      </Link>

 <h1 className="flex items-center gap-2.5 text-2xl font-medium text-ink mb-1">
 <Network size={22} aria-hidden className="text-accent shrink-0" />
        {en ? 'Concept map' : '知識概念網'}
      </h1>
 <p className="text-sm text-ink-muted mb-1">
        {en
          ? 'The twelve prescribed classical texts, Chinese Language.'
          : '中國語文・指定文言經典學習材料十二篇。'}
      </p>
 <p className="text-xs text-ink-muted mb-8 leading-relaxed">
        {en
          ? 'A text lights up once you have answered a question on it correctly. This is a map of what you already hold — not a collection to complete.'
          : '揀中一條該篇嘅題目，佢就會著。呢度畫嘅係你已經揸得穩嘅版圖，唔係一套要儲齊嘅嘢。'}
      </p>

 <div className="bg-surface-raised border border-line rounded-2xl p-5 sm:p-7 mb-8">
 <ConceptNet onSelect={setSelected} selectedId={selected?.id ?? null} />
 </div>

      {selected ? (
        <div className="bg-surface-raised border border-line rounded-2xl p-6">
 <h2 className="text-lg font-medium text-ink mb-0.5">
            {en ? selected.en : selected.zh}
          </h2>
 <p className="text-xs text-ink-muted mb-4">
            {selected.author}
            {' · '}
            {selected.explored
              ? en
                ? `${selected.hits} answered correctly so far`
                : `至今揀中 ${selected.hits} 條`
              : en
                ? 'waiting to be discovered'
                : '等待發現'}
          </p>

          {previewState === 'loading' ? (
            <p className="text-sm text-ink-muted">{en ? 'Loading this text…' : '載入呢篇…'}</p>
          ) : related.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {en
                ? 'No questions on this text are live yet.'
                : '呢篇暫時未有題目上線。'}
            </p>
 ) : (
 <div className="space-y-4">
              {related.map((q) => (
 <div key={q.id} className="border-t border-line pt-4 first:border-t-0 first:pt-0">
 <p className="text-sm text-ink-soft leading-relaxed mb-2">
 <MathText>{q.content as string}</MathText>
 </p>
 <details className="text-xs text-ink-muted leading-relaxed">
 <summary className="cursor-pointer text-ink-soft hover:text-ink">{en ? 'Show explanation' : '睇解析'}</summary>
 <p className="mt-1"><MathText>{q.explanation as string}</MathText></p>
 </details>
 </div>
 ))}
 </div>
 )}

 <Link
            href={setTextPracticeHref(selected.id, 'mixed')}
            className="mt-5 inline-flex items-center gap-2 text-sm bg-accent-strong hover:bg-accent-hover text-on-accent font-medium px-4 py-2.5 rounded-xl transition-colors"
          >
 <Sparkles size={15} /> {en ? 'Practise this text (mixed)' : '練呢篇（混合題型）'}
          </Link>
 </div>
 ) : (
 <p className="text-sm text-ink-muted text-center">
          {en ? 'Tap a node to read its questions and explanations.' : '撳一個節點，睇返嗰篇嘅題目同解析。'}
        </p>
 )}
 </main>
  )
}
