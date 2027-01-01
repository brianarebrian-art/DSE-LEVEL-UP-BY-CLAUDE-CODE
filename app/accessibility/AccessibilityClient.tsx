'use client'

import Link from 'next/link'
import { A11yButton } from '@/components/A11yButton'
import { useLocale } from '@/lib/i18n'

// 無障礙說明（D13，2026-12-16）：講清目標、已有功能、已知限制同求助方法。
// 唔聲稱「完全符合 WCAG」——自動檢查（axe）查唔到全部，人工讀屏測試亦未做齊。
// axe 結果寫明日期、範圍同違規數，查到幾多寫幾多。

const CONTACT = 'dselevelup@gmail.com'

// 最近一次 axe-core 自動檢查（scripts/axe-check.mjs，WCAG 2.0/2.1 A+AA 標籤）。
// 更新呢度之前必須真係重跑一次，唔好改日期扮新檢查。
export const AXE_CHECK = {
  date: '2026-12-16',
  tool: 'axe-core 4.14.1',
  pages: ['/', '/subjects', '/guardians', '/transparency', '/accessibility', '/guardians/report'],
  violations: 0,
} as const

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-6">
      <h2 className="mb-3 text-lg font-medium text-ink">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  )
}

export default function AccessibilityClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-medium text-ink">
        {en ? 'Accessibility statement' : '無障礙說明'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {en
          ? 'We want every student to be able to practise here, including students who use a screen reader, keyboard only, enlarged text, or reduced motion. Last updated 16 December 2026.'
          : '我哋想每位學生都用到呢度，包括用讀屏、只用鍵盤、放大字體，或者需要減少動態效果嘅學生。最後更新：2026 年 12 月 16 日。'}
      </p>
      <div className="mt-4">
        <A11yButton />
      </div>

      <Section title={en ? 'Our target, stated honestly' : '我哋嘅目標，照實講'}>
        <p>
          {en
            ? 'We aim for WCAG 2.1 level AA. We do not claim full conformance: automated checks cannot catch everything, and we have not yet completed manual testing with every screen reader. Where we know something falls short, it is listed below rather than hidden.'
            : '我哋以 WCAG 2.1 AA 級為目標。我哋唔會聲稱完全符合：自動檢查查唔到全部問題，人工讀屏測試亦未做齊。已知做得唔夠嘅地方會列喺下面，唔會收埋。'}
        </p>
      </Section>

      <Section title={en ? 'What you can adjust' : '你可以調校嘅嘢'}>
        <ul className="ml-4 list-disc space-y-1">
          <li>{en ? 'Reading settings (button above, also in the header and footer): text size, line spacing, letter spacing, easy-read font, reading ruler, higher contrast, reduced motion, hidden practice timer, and a one-tap comfort mode.' : '閱讀設定（上面粒掣，頁頂同頁尾都有）：字級、行距、字距、易讀字體、閱讀尺、加強對比、減少動態、隱藏練習計時器，同埋一鍵舒適模式。'}</li>
          <li>{en ? 'Light and dark themes, following Hong Kong daylight if you choose Auto.' : '淺色同深色主題；揀「自動」會跟香港日照切換。'}</li>
          <li>{en ? 'The whole interface is available in Chinese and English. Single-language subjects keep their questions in the answering language, and the interface says so.' : '成個介面有中文版同英文版。單一語言科目嘅題目保留作答語言，介面會講明。'}</li>
          <li>{en ? 'Keyboard: a skip-to-content link is the first Tab stop, focus is visible, and interactive elements are reachable without a mouse.' : '鍵盤：第一下 Tab 就有「跳至主要內容」連結，焦點睇得見，互動元素唔用滑鼠都去到。'}</li>
          <li>{en ? 'Your settings stay on your device and apply across pages.' : '你嘅設定留喺自己裝置，全站頁面都適用。'}</li>
        </ul>
      </Section>

      <Section title={en ? 'Automated check results' : '自動檢查結果'}>
        <p>
          {en
            ? `On ${AXE_CHECK.date} we ran ${AXE_CHECK.tool} (WCAG 2.0 and 2.1, levels A and AA) on ${AXE_CHECK.pages.length} pages: ${AXE_CHECK.pages.join(', ')}. Violations found: ${AXE_CHECK.violations}. This is a floor, not a guarantee: axe cannot judge whether alt text is meaningful, whether focus order makes sense, or whether a question is understandable.`
            : `${AXE_CHECK.date} 我哋用 ${AXE_CHECK.tool}（WCAG 2.0 同 2.1，A 同 AA 級）檢查咗 ${AXE_CHECK.pages.length} 版：${AXE_CHECK.pages.join('、')}。發現違規：${AXE_CHECK.violations} 項。呢個只係底線，唔係保證：axe 判斷唔到替代文字有冇意思、焦點次序合唔合理，或者條題目明唔明白。`}
        </p>
      </Section>

      <Section title={en ? 'Known limits' : '已知限制'}>
        <ul className="ml-4 list-disc space-y-1">
          <li>{en ? 'Drawing questions are self-assessed against a reference answer. We do not pretend a machine can mark your drawing, and the canvas may be hard to use with some assistive technology.' : '繪圖題係對住參考答案自評。我哋唔會扮機器識批你幅圖；畫布用某啲輔助科技可能比較難操作。'}</li>
          <li>{en ? 'Music practice here is written knowledge questions without audio. It is not listening practice, and the subject page says so.' : '呢度嘅音樂練習係冇音頻嘅筆試知識題，唔係聆聽練習，科目頁有講明。'}</li>
          <li>{en ? 'Printable papers and notes PDFs are generated files; if a PDF does not work with your reader, email us and we will provide the content another way.' : '列印練習卷同筆記 PDF 係生成檔案；如果 PDF 同你嘅閱讀器唔夾，電郵我哋，我哋會用其他方式提供內容。'}</li>
          <li>{en ? 'Payment is handled by Stripe on its own pages, which we do not control.' : '付款由 Stripe 喺佢自己嘅頁面處理，我哋控制唔到嗰邊。'}</li>
          <li>{en ? 'Maths notation is rendered as text where possible, but complex formulae may still read awkwardly in some screen readers.' : '數學符號盡量以文字呈現，但複雜公式喺某啲讀屏可能仍然讀得唔順。'}</li>
        </ul>
      </Section>

      <Section title={en ? 'Tell us what blocks you' : '話我哋知邊度卡住你'}>
        <p>
          {en
            ? 'If anything on this site blocks you, email '
            : '如果呢度有任何嘢卡住你，電郵 '}
          <a href={`mailto:${CONTACT}`} className="font-medium text-accent-strong underline underline-offset-2">
            {CONTACT}
          </a>
          {en
            ? ' with the page and what happened. A real person reads it. Target: a reply within 7 days, sooner if you cannot practise at all. You can also use the '
            : '，講明邊一版、發生咩事。會有真人睇。目標：7 日內回覆；如果你完全練唔到，我哋會盡快。亦可以用'}
          <Link href="/feedback" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'feedback page' : '意見頁'}
          </Link>
          {en ? '.' : '。'}
        </p>
      </Section>
    </div>
  )
}
