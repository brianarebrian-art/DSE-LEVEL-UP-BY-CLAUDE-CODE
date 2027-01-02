'use client'

import { ExternalLink } from 'lucide-react'
import ExternalLinkGate from './ExternalLinkGate'
import { useLocale } from '@/lib/i18n'

// 守護者致謝名單（2026-07-30）。調性：謙遜、社群感 —— 唔係「贊助商名單」，
// 而係「一齊砌出嚟嘅同路人」。低調，唔搶上方內容風頭。
//
// ── 對規格嘅三處修正（規格所寫嘅唔存在／同全站唔一致）─────────────────────────
// 1. 規格點名要用 `dse-border-divider`／`dse-text-secondary`／`dse-text-tertiary`／
//    `dse-bg-surface-muted`／`dse-text-accent` 五個 token —— 本 repo 【一個都冇】。
//    Tailwind 對未定義嘅 utility 唔會報錯，只會唔生成 class，結果就係「冇色」→
//    繼承父層色 —— 即係今日修足一日嘅同一類 bug。已按規格列出嘅意圖對應到真 token：
//      divider → border-line · secondary → ink-soft · tertiary → ink-muted
//      surface-muted → surface-sunken · accent → accent
// 2. 規格寫 Light accent = `#0066CC`（藍）。全站 accent 係青 `#006B65`；用藍會同
//    全站色系斷裂。已用真 token（Cyber 值 `#00F5D4` 同規格一致）。
// 3. 規格要求上下各一條分隔線。下面嗰條【刻意唔加】：Footer 嘅 Trust 層緊接住
//    已經有 `border-t border-line`，兩條線相距 8px 會變成視覺缺陷。
//
// 對比度（實測值見 app/globals.css）：ink-soft 落卡底 12.59／10.65；
// ink-muted 落 surface-sunken 5.82／7.71；accent 落 surface-sunken 4.76／13.99。
//
// 金句中文版保留原文廣東話；英文版出英文譯文（2027-01-02 英文殘留修復，
// 取代舊「兩個語言都保留原文」做法）。

interface Guardian {
  name: string
  /** 貢獻項目。zh 為原文（不可改），en 為譯文，供英文版讀者理解。 */
  contributions: { zh: string; en: string }[]
  /** 原文金句，中文版照樣顯示。 */
  quoteZh: string
  /** 金句英文譯文，英文版顯示。 */
  quoteEn: string
  github: string
  githubLabel: string
}

// 日後加人只需喺呢度 append，卡片會自動循環渲染。
const guardians: Guardian[] = [
  {
    name: 'HugoWong',
    contributions: [
      { zh: '發現數學科微積分題分類錯誤', en: 'Spotted the misclassified calculus questions in Mathematics' },
      { zh: '協助驗證 Supabase 性能架構', en: 'Helped verify the Supabase performance headroom' },
      { zh: '提出 localStorage 篡改防禦方案', en: 'Proposed a localStorage tamper-defence approach' },
    ],
    quoteZh: '掌握邏輯，唔係背答案。寫 code 同溫書，其實都係同一個道理。',
    quoteEn: 'Master the logic, not memorised answers. Writing code and revising are really the same principle.',
    github: 'https://github.com/hugow0528',
    githubLabel: 'github.com/hugow0528',
  },
]

export default function GuardianCredits() {
  const { locale } = useLocale()
  const en = locale === 'en'

  return (
    <div className="py-8">
 <div className="border-t border-line mb-8" />

      {/* h2：2026-09-30 起只用於 /about，與該頁其他段落同一層級。 */}
      <h2 id="guardians-title" className="text-lg font-medium text-ink-soft mb-4">
        {en ? 'Guardians — with thanks' : '守護者致謝名單'}
      </h2>

 <p className="text-sm text-ink-muted mb-6 leading-relaxed">
        {en
          ? 'DSE Level Up is built to make revision easier for every Hong Kong DSE candidate. Core features are free with no ads; printable papers are paid, and paid notes are not on public sale yet. Below are the technical fellow travellers who chose to give their time to students —'
          : 'DSE Level Up 係為咗幫全港 DSE 考生輕鬆溫書而做。基本功能免費，冇廣告；列印練習卷收費，付費筆記未公開開賣。以下係願意為學生付出嘅技術同路人——'}
      </p>

      {guardians.map((g) => (
 <div key={g.name} className="bg-surface-sunken rounded-xl p-6 mb-6">
          {/* 2026-09-18：名由 16px/500 ink-soft 升做 18px/600 ink，貢獻項由 14px
              升做 16px，行距 1.8，卡內距 16→24px。呢張卡淨係得一個真人，
              而佢係全站唯一一個具名致謝 —— 用最細嗰級字去寫，同要表達嘅嘢相反。
              ⚠️ 加大字級唔等於加人：名單維持一個人，虛構 persona 唔上榜
              （憲章 §8 假見證、§16.C 虛擬 persona 唔可以做驗收人）。 */}
          <p className="text-lg font-semibold text-ink mb-3">{g.name}</p>
 <ul className="text-base text-ink-muted mb-4 space-y-1 leading-[1.8]">
            {g.contributions.map((c) => (
 <li key={c.zh}>· {en ? c.en : c.zh}</li>
 ))}
 </ul>
 <p className="text-base text-ink-muted italic mb-4 leading-[1.8]">{en ? `“${g.quoteEn}”` : `「${g.quoteZh}」`}</p>
 <ExternalLinkGate
            href={g.github}
            platform="GitHub"
            className="min-h-11 inline-flex items-center gap-1 text-sm text-accent hover:underline"
          >
            {/* 規格寫用 lucide 嘅 `Github` icon —— 本 repo lucide-react 1.20.0 冇呢個
                export（品牌 icon 已因商標理由移除，只剩 GitBranch／GitFork 等通用 git
                圖示）。用 ExternalLink 代替：既存在，語意亦準確（開新分頁去外站）。 */}
            <ExternalLink size={14} aria-hidden />
            {g.githubLabel}
          </ExternalLinkGate>
 </div>
      ))}

      {/* 免責 —— 「協助驗證 Supabase 性能架構」「提出 localStorage 篡改防禦方案」
          呢類字眼好容易被讀成第三方資安審計或品質認證。呢度係致謝，唔係認證，
          必須喺名單緊接住講清楚，唔可以留白等人自己詮釋。 */}
      <p className="text-xs text-ink-muted leading-relaxed mb-6 border border-line rounded-xl p-3 bg-surface-sunken">
        {en
          ? 'This list is a thank-you, not an endorsement. It does not represent a third-party audit, a security certification, or any warranty as to the accuracy of the content. Everyone above contributed voluntarily in their own time, and none of them is responsible for the platform as a whole.'
          : '以上名單純屬感謝，並非背書。它不代表第三方審計、資訊保安認證，亦不構成對內容準確性的任何保證。各位均為義務貢獻，不對平台整體承擔責任。'}
      </p>

 <p className="text-sm text-ink-muted leading-relaxed">
        {en
          ? 'If you have found a bug, a vulnerability or anything that worries you security-wise, do get in touch. We have no bug bounty, no cash prize and no swag — but we would like to offer you one thing: a permanent, public place on this Guardians list.'
          : '如果你都發現咗 Bug、漏洞，或者有安全疑慮，歡迎 DM 我哋。我哋冇 Bug Bounty、冇獎金、冇禮品，但想送你一份心意：永久公開嘅「守護者致謝名單」。'}
      </p>

      <p className="text-sm text-ink-muted leading-relaxed mt-4">
        {en ? (
          <>
            Found a problem with a question? Email us at{' '}
            <a href="mailto:dselevelup@gmail.com" className="text-accent hover:underline">dselevelup@gmail.com</a>{' '}
            with the question number shown at the top right. If we confirm the problem and fix it, we will add you to the Guardian thank-you list with your consent.
          </>
        ) : (
          <>
            發現題目有問題，可以電郵我哋：
            <a href="mailto:dselevelup@gmail.com" className="text-accent hover:underline">dselevelup@gmail.com</a>
            。請附題目右上角編號，講明邊度有問題。我哋內部確認係真問題，修好之後，經你同意，會登上守護者致謝名單。
          </>
        )}
      </p>
 </div>
  )
}
