'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { CheckCircle, Lightbulb, Brain } from 'lucide-react'
import { readingPassages } from '@/data/reading'
import { useLocale } from '@/lib/i18n'
import { optionsHaveFixedLabels } from '@/lib/optionNotes'

// Light-first migration (Kate/Leo 2026-07-21, task #97): 清晨圖書館 palette.
// English accent = purple #7C3AED; part badge gold #B8860B; correct = teal #008B84,
// wrong = rose #C2185B (never 鮮紅). Weight 400/500 only.

const LETTERS = ['A', 'B', 'C', 'D']

// ── 2026-08-23 第 4 週端到端 QA 修正：hydration 不匹配 ──────────────────────
//
// 原本用 Math.random() 洗牌，而呢個係一個【會喺伺服器渲染一次】嘅 client component，
// 於是伺服器洗出一個次序、瀏覽器洗出另一個次序，React hydration 直接失敗：
//   "Hydration failed because the server rendered text didn't match the client"
// 後果係成棵樹喺客戶端重繪一次 —— 用戶會見到選項跳一跳，而 console 每次都報錯。
//
// 改為【由題目 key 導出嘅決定性洗牌】：同一條題永遠洗出同一個次序，
// 所以兩邊一定一致，唔會有不匹配，亦唔會有「先出原次序再跳」嘅閃動。
//
// 決定性洗牌喺呢度係合適嘅：本頁得三篇固定文章，正確答案喺資料入面永遠係
// options[0]，洗牌只係為咗唔好次次都揀 A。次序穩定反而令學生重做嗰陣
// 唔使重新搵返自己上次揀邊個。
//
// （/practice 唔會撞到呢個問題 —— 佢經 next/dynamic ssr:false 純客戶端載入。）
function hashSeed(key: string): number {
  // FNV-1a：短、無依賴、分佈夠散
  let h = 0x811c9dc5
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

function seededShuffle<T>(arr: T[], key: string): T[] {
  const a = [...arr]
  let s = hashSeed(key)
  const next = () => {
    // mulberry32
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

interface Prepared {
  key: string
  options: { text: string; correct: boolean }[]
}

export default function ReadingClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, eng: string) => (en ? eng : zh)

  // Shuffle each question's options once (correct answer is options[0] in the data).
  const prepared = useMemo<Record<string, Prepared['options']>>(() => {
    const map: Record<string, Prepared['options']> = {}
    for (const p of readingPassages) {
      p.questions.forEach((q, i) => {
        const key = `${p.id}-${i}`
        const mapped = q.options.map((text, idx) => ({ text, correct: idx === 0 }))
        map[key] = optionsHaveFixedLabels(q.options) ? mapped : seededShuffle(mapped, key)
      })
    }
    return map
  }, [])

  // Which option text the student picked, per question key.
  const [picked, setPicked] = useState<Record<string, string>>({})

  // 完成狀態：全部題答晒先計分，唔預測等級，只講揀中幾多題同下一步。
  const allQuestions = readingPassages.flatMap((p) => p.questions.map((q, i) => ({ key: `${p.id}-${i}`, answer: q.options[0] })))
  const answeredCount = allQuestions.filter(({ key }) => picked[key] !== undefined).length
  const correctCount = allQuestions.filter(({ key, answer }) => picked[key] === answer).length
  const finished = answeredCount === allQuestions.length && allQuestions.length > 0
  const resultRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!finished) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    resultRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }, [finished])

  return (
    <div className="min-h-screen px-4 py-12 bg-surface text-ink-soft">
 <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
 <p className="text-sm text-ink-muted mb-2">{tr('英文卷一・閱讀理解', 'English Paper 1 · Reading')}</p>
 <h1 className="text-2xl sm:text-3xl font-medium text-ink mb-2">
            {tr('原創平行對齊閱讀篇章', 'Original Parallel Reading Passages')}
          </h1>
 <p className="text-ink-muted text-sm leading-relaxed">
            {tr(
              '三篇 100% 原創篇章，主題、句式與底層考核技能平行對齊 DSE 卷一甲／乙部（非官方試題複本）。',
              'Three 100%-original passages, parallel-aligned to the underlying skills of DSE Paper 1 Parts A & B — not reproductions of any HKEAA text.',
            )}
          </p>
 </div>

        <p className="mb-6 text-sm text-ink-muted" role="status">
          {tr(`已答 ${answeredCount} / ${allQuestions.length} 題`, `Answered ${answeredCount} / ${allQuestions.length}`)}
        </p>

 <div className="space-y-8">
          {readingPassages.map((p) => (
 <article key={p.id} className="bg-surface-raised border border-line rounded-2xl p-6 sm:p-8">
              {/* Passage meta */}
              <p className="text-sm text-ink-muted mb-3">
                {tr(p.partZh, p.part)} · {tr(p.skillZh, p.skill)}
              </p>
 <h2 className="text-xl font-medium text-ink mb-4">{p.title}</h2>

              {/* Passage body */}
              <div className="space-y-3 text-[15px] leading-relaxed text-ink-soft mb-7 border-l-2 border-line-strong pl-4">
                {p.body.map((para, i) => (
 <p key={i}>{para}</p>
 ))}
 </div>

              {/* Questions */}
              <div className="space-y-6">
                {p.questions.map((q, qi) => {
                  const key = `${p.id}-${qi}`
                  const opts = prepared[key]
                  const chosen = picked[key]
                  const answered = chosen !== undefined
                  return (
                    <div key={key} className="border-t border-line pt-5">
 <p className="font-medium text-ink mb-3 text-sm sm:text-base">
 <span className="text-violet mr-1">{qi + 1}.</span> {q.q}
                      </p>
 <div className="space-y-2">
                        {opts.map((opt, oi) => {
                          let style = 'border-line-strong bg-surface-raised hover:bg-surface-sunken cursor-pointer'
                          if (answered) {
                            if (opt.correct) style = 'border-accent bg-accent/[0.10]'
                            // 2026-08-23 第 4 週情緒安全審核：呢版係另一個練習介面，
                            // 第 1 週改答錯回饋嗰陣淨係改咗 /practice，漏咗呢度。
                            // 憲章第 7 條禁大紅交叉，規格書 §4.2 要求答錯不出現紅色。
                            else if (opt.text === chosen) style = 'border-gold bg-gold/[0.08]'
                            else style = 'border-line bg-surface-sunken opacity-60'
                          }
                          return (
                            <button
                              key={oi}
                              disabled={answered}
                              onClick={() => setPicked((s) => ({ ...s, [key]: opt.text }))}
                              className={`w-full text-left flex items-start gap-3 border rounded-xl px-4 py-2.5 transition-all ${style}`}
                            >
 <span className="shrink-0 w-6 h-6 rounded-md bg-surface-sunken flex items-center justify-center text-xs font-medium text-ink-muted mt-0.5">
                                {LETTERS[oi]}
                              </span>
 <span className="text-sm leading-relaxed text-ink-soft">{opt.text}</span>
                              {answered && opt.correct && <CheckCircle size={16} className="text-accent ml-auto shrink-0 mt-1" />}
                              {answered && !opt.correct && opt.text === chosen && <Lightbulb size={16} className="text-gold ml-auto shrink-0 mt-1" />}
 </button>
 )
 })}
 </div>

                      {answered && (
                        <div className="mt-3 rounded-xl p-4 bg-surface-sunken border border-gold/25 animate-slide-up">
 <div className="flex items-center gap-2 mb-1">
 <Brain size={15} className="text-gold" />
 <span className="text-gold font-medium text-xs">
                              {tr('解析 · 干擾項致命剖析', 'Explanation · Distractor autopsy')}
                            </span>
 </div>
 <p className="text-sm text-ink-soft leading-relaxed">{q.explanation}</p>
 </div>
 )}
 </div>
 )
 })}
 </div>
 </article>
 ))}
 </div>

        {finished && (
          <section
            ref={resultRef}
            aria-labelledby="reading-result-heading"
            className="animate-slide-up no-print mt-8 rounded-2xl border border-accent/30 bg-surface-raised p-6 text-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/mascot-celebrate.svg" alt="" aria-hidden width={640} height={515} loading="lazy" className="mascot mx-auto mb-3 w-52 rounded-2xl object-cover" />
            <h2 id="reading-result-heading" className="font-serif text-2xl font-bold text-ink">
              {tr('閱讀完成', 'Reading complete')}
            </h2>
            <p className="mt-3 text-4xl font-semibold text-ink" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {correctCount} / {allQuestions.length}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {tr('呢個只係今次練習嘅結果，唔係等級預測。', 'This is just this practice result, not a grade prediction.')}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPicked({})
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className="inline-flex min-h-12 items-center rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {tr('再做一次', 'Do it again')}
              </button>
              <Link
                href="/subjects/english"
                className="inline-flex min-h-12 items-center px-3 text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {tr('返英文科', 'Back to English')}
              </Link>
              <Link
                href="/writing"
                className="inline-flex min-h-12 items-center px-3 text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {tr('去寫作自評', 'Writing self-assessment')}
              </Link>
            </div>
          </section>
        )}

 <div className="no-print mt-8">
 <Link href="/subjects/english" className="text-violet hover:text-violet-strong text-sm inline-flex min-h-11 items-center gap-1">
            {tr('← 返回英文科', '← Back to English')}
          </Link>
 </div>
 </div>
 </div>
  )
}
