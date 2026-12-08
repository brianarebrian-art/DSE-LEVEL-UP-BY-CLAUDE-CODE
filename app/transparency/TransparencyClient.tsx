'use client'

import { ShieldCheck, Database, AlertTriangle } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import type { WithdrawalBatch } from '@/data/questions/repair-stats'

// Transparency page — deliberately HONEST. It does NOT claim "not AI-generated" or
// "reviewed by frontline tutors"; the content is alumni + AI co-authored and passes
// automated checks, and we say exactly that. No fabricated provenance.
//
// 2026-09-25: the named review records (decisions.json) were deleted on Yuna's
// instruction, together with the batch table and the "N questions carry a named
// review record" figure that were generated from them. Nothing on this page may
// claim human, line-by-line review again unless new records back it.
//
// 2026-09-29 (Yuna): "follow the style and reasoning of 2012–2025 past papers" was removed.
// Until a lawyer or the HKEAA confirms it, no public text links AI to past papers
// (the HKEAA copyright notice bars use of its publications with AI tools).
// Plain-words labels for the withdrawal log. Every key of WITHDRAW_CODES
// (data/questions/hidden-topics.ts) needs a case here (withdrawal-log.test.mts); free-text
// reasons arrive as OTHER and are shown only as the generic label.
function reasonLabel(code: string, en: boolean): string {
  switch (code) {
    case 'POSITIONAL_RATIONALE_REFERENCE':
      return en ? 'The explanation points at an option by its position' : '解析用位置講選項，洗牌之後會指錯'
    case 'IMPOSSIBLE_PREMISE':
      return en ? 'The question’s set-up is scientifically wrong' : '題目設定唔符合科學事實'
    // Founders' reply 55a (2026-10-09): their sentence, word for word.
    case 'PURE_RECALL':
      return en
        ? 'Could be answered by recalling a name, definition or year alone, which does not fit this site’s focus on understanding and reasoning; replaced by an applied question'
        : '題目只需背誦名稱、定義或年份即可作答，不符合本平台重理解、重推理的方向；已由情境應用題取代'
    case 'DUPLICATE_STEM':
      return en
        ? 'The stem duplicates another practice item, so it is left out of student practice. The question is kept in storage and this is not an answer error'
        : '題幹與另一條練習題重複，已從學生練習收起。題目仍留在倉庫，這不是答案錯誤'
    default:
      return en ? 'A fault was found in the question' : '題目發現有錯'
  }
}

export default function TransparencyClient({ withdrawals }: { withdrawals: WithdrawalBatch[] }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const counts = useLiveBankCounts()
  const total = counts === null ? '—' : counts.total.toLocaleString()

  const sections = [
    {
      icon: ShieldCheck,
      title: en ? 'How we keep the questions sound' : '我哋點樣確保題目質素',
      points: en
        ? [
            'Every question is co-authored by DSE alumni with AI, then passes automated checks before it goes live. The questions have not been reviewed by registered teachers.',
            'All items are original rewrites written to DSE question types and assessment points — they are NOT official HKEAA questions, and no official content is copied.',
            'Numeric / calculation questions are verified by parametric brute-force checking.',
            'Spotted a mistake? Tell us and we’ll fix it as soon as we can.',
          ]
        : [
            '每一條題目都由 DSE 舊生 + AI 協作編寫，上線前要通過自動檢查。題目未經註冊教師審定。',
            '全部都係原創改寫，按 DSE 題型同考核重點撰寫 —— 並非 HKEAA 官方試題，亦無複製任何官方內容。',
            '數值／計算題以參數化方式 brute-force 驗算。',
            '發現錯誤？話我哋知，我哋會盡快修正。',
          ],
    },
    {
      icon: Database,
      title: en ? 'How we handle your data' : '我哋點樣處理你嘅數據',
      points: en
        ? [
            'Your practice records stay in your own browser (localStorage) by default — our server can’t read them.',
            'If you sign in with Google, it’s ONLY to sync progress across devices. It unlocks nothing — the platform is 100% free for everyone.',
            'We never sell user data to anyone.',
          ]
        : [
            '你嘅練習記錄預設只存喺你部裝置嘅瀏覽器（localStorage），我哋伺服器讀唔到。',
            '如果你用 Google 登入，純粹係為咗跨裝置同步進度。佢唔解鎖任何嘢 —— 平台對所有人 100% 免費。',
            '我哋永遠唔會將用戶數據賣俾任何人。',
          ],
    },
    {
      icon: AlertTriangle,
      title: en ? 'Known limits (we won’t overstate)' : '已知限制（唔會誇大）',
      points: en
        ? [
            'These are rewritten practice questions, not official papers. For real past papers, go to the HKEAA website.',
            'The practice performance estimate is worked out from your answers on this site only. It is not a prediction of your HKEAA grade — the HKEAA result is the only one that counts.',
            'Written questions (short answers, long/structured responses) are never machine-marked. You compare your work against a reference answer and mark yourself. Nothing you self-mark counts towards the accuracy figure or the practice performance estimate — those come from multiple-choice answers only.',
            'AI-assisted writing can occasionally slip; if something looks off, please report it.',
          ]
        : [
            '呢啲係改寫練習題，唔係官方試題。要官方歷屆試題，請去 HKEAA 網站。',
            '練習表現估算只根據你喺本站嘅作答計算，唔係考評局成績預測，僅供參考 —— 最終成績以 HKEAA 公布為準。',
            '書寫題（短答、長題／結構式）永遠唔會由機器批改。你對住參考答案自己評，而自評結果【唔會計入】準確率同練習表現估算 —— 嗰兩個數字只由選擇題得出。',
            'AI 協作或會偶有手民之誤；見到有問題，麻煩話我哋知。',
          ],
    },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
        {en ? 'Transparency' : '透明度報告'}
      </h1>
      {/* light-first 遷移漏網：實測 text-ink-muted 落 #FAFAF8 得 2.52:1。
          呢段係全頁引言，改用 --color-ink-soft（12.59）而非 ink-muted —— 佢係正文，
          唔係註腳。頁內嗰幾張 bg-surface-raised 深色卡本身對比正常（12–16），另行處理。 */}
      <p className="text-ink-soft mb-10 leading-relaxed">
        {en
          ? 'We’d rather be honest about how this is built than oversell it. Here’s exactly how the questions are made, how your data is handled, and where the limits are.'
          : '我哋寧願老老實實講清楚係點整出嚟，都唔想誇大。以下係題目點樣製作、你嘅數據點樣處理、同埋邊度有限制。'}
      </p>

      <div className="space-y-8">
        {sections.map((s) => {
          const Icon = s.icon
          return (
            <section
              key={s.title}
              className="bg-surface-raised border border-line rounded-2xl p-6"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <Icon size={20} className="text-gold shrink-0" />
                <h2 className="text-lg font-bold text-ink">{s.title}</h2>
              </div>
              <ul className="space-y-2.5">
                {s.points.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-ink-soft leading-relaxed">
                    <span className="text-gold/70 mt-0.5 shrink-0">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      {/* Where the questions come from. The disclosure link under every practice
          question points here. */}
      <section id="provenance" className="mt-12 scroll-mt-20">
        <h2 className="text-2xl font-extrabold mb-3">
          {en ? 'Where the questions come from' : '啲題目點嚟'}
        </h2>
        <p className="text-ink-soft leading-relaxed mb-5">
          {en
            ? 'Every question passes automated gates before it goes live: terminology and written-register checks, structural and difficulty-mix validation, and a format gate that refuses anything with missing materials. These are machine checks, not a person signing off on each question, and we do not claim otherwise.'
            : '每一條題目上線前都要通過自動閘：術語同書面語檢查、結構同難度比例驗證、以及一個材料唔齊就唔畀過嘅格式閘。呢啲係機器檢查，唔係有人逐題簽名 —— 我哋唔會扮有。'}
        </p>
        {/* 2026-09-30（UX 循環 LOOP 12）：講清楚每題有咩、冇咩資料，冇嘅就唔標示。 */}
        <p className="text-ink-soft leading-relaxed mb-5">
          {en
            ? 'Every question has an ID, shown under the explanation after you answer; quote it when you report a problem. Our question records do not store, question by question, which syllabus year a question was checked against or when it was last revised, so we do not show either.'
            : '每條題目都有題號，答完之後喺解析底部見到；報錯時引用題號就得。題目紀錄冇逐題記低對照邊一年嘅課綱、幾時最後修訂，所以題目度唔會標示呢兩樣。'}
        </p>
        <h3 className="text-base font-bold text-ink mb-2">{en ? 'Live published inventory' : '即時已上線題數'}</h3>
        <dl className="mb-3 rounded-xl border border-line bg-surface-raised p-4">
          <div>
            <dt className="text-xs text-ink-muted">{en ? 'Published practice questions' : '已上線練習題'}</dt>
            <dd className="text-2xl font-medium tabular-nums text-ink">{total}</dd>
          </div>
        </dl>
        <p className="text-ink-muted text-sm leading-relaxed mb-5">
          {en
            ? 'This figure comes only from the live published-bank count service. Offline or unavailable counts are shown as —, never a local or generated fallback. Current withdrawn, held-topic, pending-review and program-recomputed totals are not available from this service, so no figures are shown for them. Program-recomputed items without individual review stay out of practice. Withdrawal does not always mean an answer error: reasons also include pure-recall replacement and duplicate stems.'
            : '呢個數只取自即時已上線題庫統計。離線或服務未能提供數字時顯示 —，唔會用本機或生成檔補上。服務未提供目前已收起、課題暫緩、待核同程式重算題數，所以唔展示呢啲總數。程式重算後未經逐題人手覆核嘅題目唔會放入練習。收起唔一定代表答案錯誤，亦包括替換純背誦題同重複題幹。'}
        </p>
        {/* 最近退回紀錄（審計 #7，創辦人 2026-10-04 回覆 A7-3 A）：只列日期、原因、科目及條數，不列題目。 */}
        {withdrawals.length > 0 && (
          <>
            <h3 className="text-base font-bold text-ink mb-2">{en ? 'Dated withdrawal records' : '附日期退回紀錄'}</h3>
            <p className="text-ink-muted text-sm leading-relaxed mb-3">
              {en
                ? 'These dated records describe withdrawal reasons and affected subjects, not current inventory totals. The questions themselves are not listed.'
                : '呢啲附日期紀錄只說明退回原因同涉及科目，唔係目前題庫總數。唔會列出題目本身。'}
            </p>
            <ul className="mb-6 space-y-3">
              {withdrawals.map((w) => (
                <li key={`${w.date}-${w.reason}`} className="rounded-xl border border-line bg-surface-raised p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-sm font-medium text-ink">
                      <time dateTime={w.date} className="tabular-nums">{w.date}</time> · {reasonLabel(w.reason, en)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {w.subjects.map((x) => en ? x.en : x.zh).join(en ? ', ' : '、')}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}

      </section>
    </div>
  )
}
