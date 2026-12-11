'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, BookOpen, Target, AlertTriangle, Lightbulb, Check, SlidersHorizontal } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import { isIdentityQuestion, IDENTITY_ANSWER, AI_BADGE } from '@/lib/sensei/identity'
import { rankCards, type Match } from '@/lib/sensei/intent'
import { loadPrefs, savePrefs, pickGreeting, orderSections, DEFAULT_PREFS, type TonePrefs, type SectionKey } from '@/lib/sensei/tone'
import { loadSenseiCards } from '@/data/sensei/load'
import { SENSEI_SUBJECTS } from '@/data/sensei/types'
import { SENSEI_STARTERS } from '@/lib/sensei/starters'

// 知識卡查概念（前 SENSEI，階段 3 併入筆記頁 /notes#concept-search）。
// 零模型版。學生問一句，我哋【檢索】一張真人簽過名嘅卡，【唔生成】任何內容。
// app/sensei 檔案保留唔刪，/sensei 由 next.config redirect 去 /notes。
//
// 三個狀態，全部都要老實：
//   identity —— 問身份 → 逐字答憲章 §16.B 嗰段，唔繞開、唔打哈哈
//   hit      —— 搵到卡 → 四段式攤開，附上命中咗邊幾個詞
//   miss     —— 搵唔到 → 老實講搵唔到，唔准砌一個答案出嚟
//
// 呈現選項一律【用做法命名】，唔用病名 —— 理由見 lib/sensei/tone.ts 檔頭。

type Result =
  | { kind: 'identity' }
  | { kind: 'hit'; matches: Match[]; question: string }
  | { kind: 'miss' }

const SECTION_META: Record<SectionKey, { Icon: typeof Lightbulb; zh: string; en: string }> = {
  concept: { Icon: Lightbulb, zh: '概念', en: 'Concept' },
  example: { Icon: BookOpen, zh: '例子', en: 'Example' },
  examTechnique: { Icon: Target, zh: '考試技巧', en: 'Exam technique' },
  commonTrap: { Icon: AlertTriangle, zh: '常見陷阱', en: 'Common trap' },
}

export default function KnowledgeCardSearch() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [prefs, setPrefs] = useState<TonePrefs>(DEFAULT_PREFS)
  const [showPrefs, setShowPrefs] = useState(false)
  const [revealed, setRevealed] = useState<Record<string, number>>({})

  useEffect(() => { setPrefs(loadPrefs()) }, [])

  function togglePref(key: keyof TonePrefs) {
    setPrefs((p) => { const next = { ...p, [key]: !p[key] }; savePrefs(next); return next })
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault()
    await run(input)
  }

  async function run(raw: string) {
    const q = raw.trim()
    if (!q) return

    // 身份問題最優先 —— 喺任何檢索之前處理，確保永遠答得到。
    if (isIdentityQuestion(q)) { setResult({ kind: 'identity' }); return }

    setBusy(true)
    try {
      const banks = await Promise.all(SENSEI_SUBJECTS.map((s) => loadSenseiCards(s)))
      const matches = rankCards(q, banks.flat())
      setRevealed({})
      setResult(matches.length ? { kind: 'hit', matches, question: q } : { kind: 'miss' })
    } finally {
      setBusy(false)
    }
  }

  const order = orderSections(prefs)
  const prefRows: { key: keyof TonePrefs; zh: string; en: string }[] = [
    { key: 'oneAtATime', zh: '一次讀一段', en: 'One section at a time' },
    { key: 'conclusionFirst', zh: '先講點答，後講原理', en: 'How to answer first, theory after' },
    { key: 'showChecklist', zh: '附核對清單', en: 'Show a checklist' },
    { key: 'greeting', zh: '顯示開場白', en: 'Show opening line' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-medium text-ink mb-1">{en ? 'Look up a concept' : '查概念'}</h2>
      {/* 憲章 §16.B 執行要求 1：永遠顯示、唔遮得住嘅 AI 標示。
          唔可以摺埋、唔可以只喺首次出現。形態改一行普通文字，內容原封保留。 */}
      <p className="text-xs text-ink-muted mb-2">{en ? AI_BADGE.en : AI_BADGE.zh}</p>
      <p className="text-ink-muted text-sm leading-relaxed mb-6">
        {en
          ? 'Answers come only from knowledge cards on this site that a named person has checked. Ask about a concept and the matching card is shown; nothing new is written. If there is no card, it says so.'
          : '答案只來自本站已由具名真人審核的知識卡。問一個概念，就會展示對應的卡；不會自行寫新答案。沒有卡片時，會直接說沒有。'}
      </p>

      <form onSubmit={ask} className="mb-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={en ? 'e.g. why do public goods have a free-rider problem?' : '例如：點解共用品會有搭便車問題？'}
            aria-label={en ? 'Search knowledge cards' : '搜尋知識卡'}
            className="min-h-11 flex-1 min-w-0 rounded-lg bg-ink/[0.04] border border-ink/15 px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-accent/50"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-surface-sunken border border-accent/40 px-4 py-2 text-sm text-accent disabled:opacity-50"
          >
            <Search size={14} aria-hidden="true" /> {en ? 'Ask' : '問'}
          </button>
          {(input || result) && (
            <button
              type="button"
              onClick={() => { setInput(''); setResult(null); setRevealed({}) }}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-ink/15 px-4 py-2 text-sm text-ink-muted hover:text-ink"
            >
              {en ? 'Clear' : '清除'}
            </button>
          )}
        </div>
      </form>

      {/* 起手問題：每條都保證找到一張已批准的卡（lib/sensei/starters.ts）。 */}
      <ul className="mb-4 divide-y divide-line border-y border-line" aria-label={en ? 'Try asking' : '可以咁問'}>
        {(en ? SENSEI_STARTERS.en : SENSEI_STARTERS.zh).map((s) => (
          <li key={s.q}>
            <button
              type="button"
              disabled={busy}
              onClick={() => { setInput(s.q); void run(s.q) }}
              className="flex min-h-11 w-full items-center py-2 text-left text-sm text-ink-soft transition-colors hover:text-accent disabled:opacity-50"
            >
              {s.q}
            </button>
          </li>
        ))}
      </ul>

      {/* 呈現選項：一律用做法命名，唔用病名。冇「ADHD 模式」呢類標籤 ——
          一個 ADHD 學生同一個焦慮學生可能揀同一組設定，我哋唔需要知佢係邊種。
          全部只存 localStorage，唔上雲。 */}
      <button
        type="button"
        onClick={() => setShowPrefs((v) => !v)}
        aria-expanded={showPrefs}
        className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-accent mb-6 min-h-11"
      >
        <SlidersHorizontal size={13} /> {en ? 'Reading options' : '閱讀方式'}
      </button>

      {showPrefs && (
        <div className="mb-6 rounded-xl border border-ink/15 bg-ink/[0.03] p-4">
          <p className="text-[11px] text-ink-muted mb-3">
            {en
              ? 'Your choice, changeable any time. Stored on this device only — nothing is uploaded, and nothing here records anything about you.'
              : '由你自己揀，隨時可以改。只存喺呢部機，唔會上載，亦唔會記錄任何關於你嘅嘢。'}
          </p>
          <div className="flex flex-col gap-1">
            {prefRows.map(({ key, zh, en: enLabel }) => (
              <button
                key={key}
                type="button"
                onClick={() => togglePref(key)}
                aria-pressed={prefs[key]}
                className="flex items-center gap-2 text-sm text-ink-soft min-h-11 text-left"
              >
                <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${prefs[key] ? 'bg-surface-sunken border-accent/60 text-accent' : 'border-ink/30'}`}>
                  {prefs[key] && <Check size={11} />}
                </span>
                {en ? enLabel : zh}
              </button>
            ))}
          </div>
        </div>
      )}

      <div aria-live="polite">
      {busy && <p className="text-sm text-ink-muted">{en ? 'Searching knowledge cards…' : '搜尋知識卡中…'}</p>}
      {result?.kind === 'identity' && (
        <div className="rounded-xl border border-accent/30 bg-accent/[0.06] p-4 text-sm leading-relaxed text-ink-soft">
          {en ? IDENTITY_ANSWER.en : IDENTITY_ANSWER.zh}
        </div>
      )}

      {result?.kind === 'miss' && (
        <div className="rounded-xl border border-ink/15 bg-ink/[0.03] p-4 text-sm leading-relaxed text-ink-muted">
          {/* 官方吉祥物拎放大鏡（六項大改④）：搵唔到都唔砌答案 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/mascot-search.svg" alt="" aria-hidden width={640} height={427} loading="lazy" className="mascot mb-3 w-40 rounded-xl object-cover" />
          {en
            ? 'No knowledge card covers that yet. Nothing will be made up — a card only appears here after a person has written and approved it.'
            : '暫時沒有知識卡涵蓋這一題。這裡不會自行編一個出來 —— 卡片必須經真人撰寫並批准後才會在此出現。'}
        </div>
      )}

      {result?.kind === 'hit' && (
        <div className="space-y-4">
          {prefs.greeting && (
            <p className="text-sm text-accent/90">
              {en ? pickGreeting(result.question).en : pickGreeting(result.question).zh}
            </p>
          )}
          {result.matches.map(({ card, hits }) => {
            const shown = prefs.oneAtATime ? (revealed[card.id] ?? 1) : order.length
            return (
              <article key={card.id} className="rounded-xl border border-ink/15 bg-ink/[0.03] p-4">
                <header className="mb-3">
                  <h3 className="text-base font-medium text-ink">{card.topic}</h3>
                  <p className="text-[11px] text-ink-muted mt-1">
                    {en ? 'Matched: ' : '命中：'}{hits.join('、')}
                    {' · '}
                    {en ? 'reviewed by ' : '審核人 '}{card.reviewer}（{card.reviewedAt}）
                  </p>
                </header>
                <dl className="space-y-3">
                  {order.slice(0, shown).map((key) => {
                    const { Icon, zh, en: enLabel } = SECTION_META[key]
                    return (
                      <div key={key}>
                        <dt className="flex items-center gap-1.5 text-xs text-accent mb-1">
                          <Icon size={12} /> {en ? enLabel : zh}
                        </dt>
                        <dd className="text-sm leading-relaxed text-ink-soft">
                          {(en && card[`${key}En` as const]) || card[key]}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
                {prefs.oneAtATime && shown < order.length && (
                  <button
                    type="button"
                    onClick={() => setRevealed((r) => ({ ...r, [card.id]: shown + 1 }))}
                    className="mt-3 min-h-11 text-sm text-accent hover:underline"
                  >
                    {en ? `Next section (${shown}/${order.length})` : `下一段（${shown}/${order.length}）`}
                  </button>
                )}
                <p className="mt-4">
                  <Link href={`/notes/${card.subject}`} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm font-medium text-ink hover:border-brand/50 hover:text-brand">
                    {en ? 'Read this subject’s notes' : '睇呢科筆記'}
                  </Link>
                </p>
                {/* 核對清單由四段式結構直接得出，唔係生成出嚟嘅新內容。 */}
                {prefs.showChecklist && shown >= order.length && (
                  <ul className="mt-4 border-t border-ink/10 pt-3 space-y-1">
                    {order.map((key) => (
                      <li key={key} className="flex items-center gap-2 text-xs text-ink-muted">
                        <span className="inline-block h-3 w-3 shrink-0 rounded-sm border border-ink/30" />
                        {en ? `Read: ${SECTION_META[key].en}` : `已讀：${SECTION_META[key].zh}`}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            )
          })}
        </div>
      )}
      </div>
    </div>
  )
}
