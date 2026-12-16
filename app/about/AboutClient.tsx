'use client'

import { Fragment, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronDown, Mail } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import MathText from '@/components/MathText'
import FAQSection from '@/components/FAQSection'
import GuardianCredits from '@/components/GuardianCredits'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import { OFFICIAL_SOCIAL } from '@/lib/site'
import SpotIcon, { type SpotIconName } from '@/src/components/ui/SpotIcon'
import Illustration from '@/src/components/ui/Illustration'
import { MIN_BAND_EVIDENCE } from '@/lib/practiceBand'
import { lengthBiasedSubjects, OPTION_LENGTH_MEASURED_AT } from '@/lib/optionLengthBias'
import { getSubject } from '@/data/subjects'
import { useHashScrollFocus } from '@/lib/useHashScrollFocus'

// 階段 3 合併（2026-12-11）：/about 改為「關於＋方法」一頁。
// 併入原 /methodology（id="method"）、書寫題自評、適用範圍、
// 原 /prediction-method 表現點計（id="practice-figures"，標題唔用「預測」）、
// FAQ、聯絡、守護者（id="guardians"）。舊 URL 由 next.config.ts redirect 過嚟；
// 舊頁檔案喺 redirect 上線核實後先刪。
// 去重：自動檢查／未經註冊教師審定詳述只留 /transparency；呢度只留一句原創改寫。
// 紅線文案：基本功能免費，冇廣告（唔寫全免費／永久免費）；唔承諾個人化計劃／提醒。

const CORES: { zhTitle: string; enTitle: string; quote: string; quoteEn: string; zh: string; en: string }[] = [
  {
    zhTitle: '因材施教',
    enTitle: 'Teach to the learner',
    quote: '夫子教人，各因其材',
    quoteEn: '“The Master taught each person according to their material.” — Zhu Xi, on Confucius',
    // 2026-10-04（審計 #8，創辦人回覆 3a、草稿「3ok」）：原句「每一種思維陷阱……逆向清錯策略」超出現況
    // （練習頁錯因自診已於 2026-10-02 刪除），改為照實描述。
    // 2026-10-04（審計 #10，創辦人回覆 21a、草稿「21 ok」）：中文改為廣東話，與其餘頁面語氣一致；
    // 刪去「麥當勞式」「貴族壟斷」「最極致的訓練」「100% 純粹降噪、零雜訊」。英文不變。
    zh: '我哋唔想用一套公式教晒所有人。練習按課題分好，你可以揀自己想練嘅課題，答錯嘅題亦可以再做一次。你補嘅係你自己嘅漏洞，唔係人哋嘅範本。',
    en: 'We refuse one-size-fits-all, assembly-line teaching. Practice is organised by topic: you choose what to practise, and questions you got wrong can be done again. You patch your own gaps, not someone else’s template.',
  },
  {
    zhTitle: '有教無類',
    enTitle: 'Education for everyone',
    quote: '有教無類',
    quoteEn: '“In teaching, there are no distinctions of kind.” — Analects 15.39',
    zh: '好嘅練習唔應該只係名校學生先有。唔理你屋企有冇錢、讀邊間學校，只要你想學就可以開始。基本功能免費，冇廣告。',
    en: 'Good practice should not belong only to students at elite schools. Whatever your background or school, you can start if you want to learn. Core features are free, with no ads.',
  },
  {
    zhTitle: '啟發式教學',
    enTitle: 'Learning through struggle',
    quote: '不憤不啟，不悱不發',
    quoteEn: '“Do not open the way for a student who is not already straining to understand; do not supply the words to one who is not already struggling to speak.” — Analects 7.8',
    // 2026-10-02：練習頁的錯因自診已刪除（憲章 §7.2，創辦人決定），答錯後詳解即時打開，
    // 先顯示第一步（StagedExplanation），學生再撳開全部。此段按此改寫。
    zh: '我哋唔會一嘢將答案攤晒出嚟。答錯之後，解析會先畀你第一步；你諗多一步，再撳開全部。咁樣由「靠記」變成「靠諗」，學識舉一反三。',
    en: 'We do not lay the whole answer out at once. After a wrong answer the explanation opens with its first step; think one step further, then open the rest. That pushes you from memorising toward thinking, and toward reasoning by analogy.',
  },
  {
    zhTitle: '仁',
    enTitle: 'Benevolence at the core',
    quote: '己所不欲，勿施於人',
    quoteEn: '“Do not impose on others what you would not want for yourself.” — Analects 15.24',
    zh: '己所不欲，勿施於人。我哋自己都好憎俾廣告同催你課金嘅彈窗煩住，所以全站冇廣告，淨係留一個夜晚都可以靜靜哋專心溫書嘅地方。',
    en: '“Do not impose on others what you would not want for yourself.” We hate being hounded by ads, pop-ups and spending psychology too — so the platform carries no ads, leaving you a quiet space to focus, even late at night.',
  },
]

// Morandi spot icons per framework, zipped by index with t.methodology.frameworks.
const fwIcons: SpotIconName[] = ['adapt', 'spark-step', 'analyze', 'practise']
const flowSteps: SpotIconName[] = ['official', 'analyze', 'rewrite', 'practise']

// 表現點計小節殼（原 /prediction-method Section，標題降為 h3）。
function FiguresSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h3 className="mb-3 text-lg font-medium text-ink">{title}</h3>
      <div className="space-y-3 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  )
}

export default function AboutClient() {
  const { t, locale } = useLocale()
  const m = t.methodology
  const en = locale === 'en'
  // 頁尾「聯絡我們」連去 #contact；client render 後主動捲動＋焦點。
  useHashScrollFocus()
  // Frameworks accordion（原 /methodology）：第一個預設打開，頁面唔會空白。
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]))
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  // 表現點計：選項長度已知問題（原 /prediction-method，文案經創辦人批准，照搬）。
  const biased = lengthBiasedSubjects().map((id) => getSubject(id)).filter((s) => s !== undefined)
  const [y, mo, d] = OPTION_LENGTH_MEASURED_AT.split('-').map(Number)
  const measured = en
    ? new Date(Date.UTC(y, mo - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    : `${y} 年 ${mo} 月 ${d} 日`

  return (
    <div className="min-h-screen px-4 py-12 bg-surface text-ink-soft">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="mb-12">
          <div className="mb-6 flex justify-center text-accent">
            <Illustration name="study-desk" width={200} height={150} className="text-accent" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-medium text-ink mb-4">
            {en ? 'About DSE Level Up, and how it works' : '關於 DSE Level Up，同埋我哋點做'}
          </h1>
          <p className="text-ink-muted text-lg leading-relaxed">
            {en
              ? 'A DSE practice platform for every Hong Kong student. Core features are free, with no ads. Printable practice papers are paid: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10; from 21 to 28 December 2026 the Christmas pack is HK$59 (10 papers, limit 1 pack per account). Paid notes go on sale on 1 January 2027: HK$39 per subject, HK$99 for three subjects. You choose your own subjects and topics; there is no personalised study plan.'
              : '一個畀全港 DSE 考生用嘅練習平台。基本功能免費，冇廣告。列印練習卷收費：每帳戶免費試 1 份，單份 HK$12、10 份套裝 HK$79；2026 年 12 月 21 至 28 日聖誕套裝 HK$59（10 份，每帳戶限 1 套）。付費筆記 2027 年 1 月 1 日開賣：HK$39／科、HK$99 三科。你自己揀科目同課題；我哋冇個人化溫習計劃。'}
          </p>
          <p className="text-ink-muted text-sm mt-4 leading-relaxed">
            {en
              ? 'We turn four ideas from Confucius into the platform’s design: teach to the learner, education for all, learning through struggle, and benevolence at the core. We also hold to people first, value creation, and growing from within. Below that: how the questions are written, what the method does and does not cover, and how the practice figures are worked out.'
              : '我哋將孔子四個教育理念放咗入平台設計入面：因材施教、有教無類、啟發式教學，同埋仁。我哋亦堅持以人為本、價值創造、人間革命。下面仲會講出題方法、呢套方法涵蓋到咩同涵蓋唔到咩，同埋練習表現係點計出嚟。'}
          </p>
        </div>

        {/* Four cores — 直排列表，唔用 icon 圓角方塊／卡 */}
        <div>
          {CORES.map((c) => (
            <div key={c.zhTitle} className="border-t border-line py-6">
              <h2 className="font-medium text-lg leading-tight text-ink">
                {en ? c.enTitle : c.zhTitle}
                <span className="text-gold text-sm font-normal ml-3">
                  {en ? c.quoteEn : `「${c.quote}」`}
                </span>
              </h2>
              <p className="text-ink-soft text-sm leading-relaxed mt-3">
                {en ? c.en : c.zh}
              </p>
            </div>
          ))}
        </div>

        {/* 價值觀：以人為本、價值創造、人間革命。只講做事原則，唔宣教，唔扮官方。 */}
        <div className="border-t border-line py-6">
          <h2 className="font-medium text-lg text-ink mb-3">{en ? 'What we believe' : '我哋相信嘅事'}</h2>
          <div className="space-y-4 text-sm leading-relaxed text-ink-soft">
            <p>
              <strong className="text-ink">{en ? 'People come first. ' : '以人為本。'}</strong>
              {en
                ? 'Every student has worth that no score can measure. We design for the person in front of the screen, including students who need more time, clearer steps, or a quieter space.'
                : '每個學生都有分數量度唔到嘅價值。我哋為螢幕前嗰個人而設計，包括需要多啲時間、清楚啲步驟，或者安靜啲空間嘅同學。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Create value. ' : '價值創造。'}</strong>
              {en
                ? 'Learning is not only about getting an answer right. It is about turning a difficulty into understanding, and using what you learn to help yourself and the people around you.'
                : '學習唔只係答啱一題。係將困難變成理解，再用學到嘅嘢幫助自己同身邊嘅人。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Grow from within. ' : '人間革命。'}</strong>
              {en
                ? 'Real change starts with one person deciding not to give up. One topic, one question, one honest retry at a time, you build a stronger self.'
                : '真正嘅改變，由一個人決定唔放棄開始。一個課題、一條題、一次認真重做，慢慢建立更強嘅自己。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Dialogue, not labels. ' : '對話，唔貼標籤。'}</strong>
              {en
                ? 'A wrong answer starts a conversation, not a judgement. We ask what you were thinking, show the first step, and let you decide what to try next. No one here is a band, a rank, or a weak student.'
                : '答錯係對話嘅開始，唔係判詞。我哋先睇你點諗，畀你第一步，再由你決定下一步試乜。呢度冇人係一個 band、一個排名，或者一個「弱」嘅標籤。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Grow together. ' : '自他共榮。'}</strong>
              {en
                ? 'What you learn can steady you and help someone beside you. That is why the basics stay free with no ads, and why sharing a paper with a friend helps you both.'
                : '你學到嘅嘢，可以穩住自己，亦可以幫到身邊嘅人。所以基本功能免費、冇廣告；同朋友分享一份卷，兩個人一齊得益。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Hope you can act on. ' : '可以行動嘅希望。'}</strong>
              {en
                ? 'Hope is not a slogan here. It is one topic today, one honest retry, one rest taken without guilt. Small steps, taken by you, change what tomorrow can hold.'
                : '希望唔係口號。係今日一個課題、一次認真重做、一次唔帶罪疚嘅休息。你親手行嘅每一小步，都會改變聽日嘅可能。'}
            </p>
            <p>
              <strong className="text-ink">{en ? 'Walking beside you. ' : '陪你同行。'}</strong>
              {en
                ? 'We do not stand above you with answers. Like a senior who has walked this road, we walk beside you, believe in your capacity to grow, and stay for the next step.'
                : '我哋唔企喺上面派答案。我哋好似行過呢條路嘅前輩，陪喺你身邊，相信你可以成長，陪你行下一步。'}
            </p>
            <p className="text-ink-muted">
              {en
                ? 'These values are inspired by Daisaku Ikeda and the Soka Gakkai spirit of humanism, value creation, and human revolution. DSE Level Up is not an official Soka Gakkai website and does not teach religion. Students of every background are welcome here.'
                : '呢啲價值觀受池田大作先生同創價學會以人為本、價值創造、人間革命嘅精神啟發。DSE Level Up 唔係創價學會官方網站，唔會宣教。任何背景嘅學生都歡迎使用。'}
            </p>
          </div>
        </div>

        {/* Promise — 去重後只留三點；自動檢查詳述見 /transparency */}
        <div className="border-t border-line py-6">
          <h2 className="font-medium text-lg text-ink mb-3">{en ? 'Our promise' : '我們的承諾'}</h2>
          <ul className="space-y-2.5 text-sm text-ink-soft list-disc pl-5">
            <li>{en ? 'Original rewrites only — no reproduction of HKEAA past-paper content.' : '全部題目獨立改寫，絕對唔會抄考評局試題。'}</li>
            <li>{en ? 'No ads, no selling your data, no fabricated statistics or score guarantees.' : '冇廣告、唔賣你嘅資料、唔會作假成績統計或者保證分數。'}</li>
            <li>{en ? 'Core features are free, with no ads. Printable practice papers are paid: one free trial paper per account, then HK$12 for a single paper or HK$79 for a pack of 10; from 21 to 28 December 2026 the Christmas pack is HK$59 (10 papers, limit 1 pack per account). Paid notes go on sale on 1 January 2027: HK$39 per subject, HK$99 for three subjects.' : '基本功能免費，冇廣告。列印練習卷收費：每帳戶免費試 1 份，單份 HK$12、10 份套裝 HK$79；2026 年 12 月 21 至 28 日聖誕套裝 HK$59（10 份，每帳戶限 1 套）。付費筆記 2027 年 1 月 1 日開賣：HK$39／科、HK$99 三科。'}</li>
          </ul>
          <p className="text-sm text-ink-muted mt-3">
            {en ? 'How questions are checked, and the dated withdrawal records, are on the ' : '題目點樣檢查、同附日期退回紀錄，喺'}
            <Link href="/transparency" className="font-medium text-accent-strong underline underline-offset-2">
              {en ? 'Trust and transparency' : '信任與透明'}
            </Link>
            {en ? ' page.' : '頁。'}
          </p>
        </div>

        {/* 出題方法（原 /methodology） */}
        <section id="method" aria-labelledby="method-title" className="scroll-mt-20 border-t border-line pt-10 mt-4">
          <h2 id="method-title" className="text-2xl font-medium text-ink mb-4">
            {m.title1}{en ? ' ' : ''}<span className="text-accent">{m.title2}</span>
          </h2>
          <p className="text-ink-muted leading-relaxed mb-10">{m.intro}</p>
        {/* The core insight */}
        <div className="border-t border-line pt-8 mb-16">
 <h3 className="text-xl font-medium mb-4 text-ink">{m.insightTitle}</h3>
 <p className="text-ink-soft leading-relaxed mb-4">
            {m.insightP1Pre}<strong className="text-gold">{m.insightP1Strong}</strong>{m.insightP1Post}
          </p>
 <p className="text-ink-muted text-sm">
            {m.insightP2}
          </p>
 </div>

        {/* 4 Frameworks */}
        <h3 className="text-xl font-medium mb-3 text-ink">{m.fwSectionTitle}</h3>

        {/* Methodology flow — how every framework gets turned into practice */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-10 flex-wrap">
          {[
            { icon: flowSteps[0], label: m.officialLabel },
            { icon: flowSteps[1], label: m.analysisLabel },
            { icon: flowSteps[2], label: m.rewrittenLabel },
            { icon: flowSteps[3], label: en ? 'Your turn' : '你嚟做' },
          ].map((step, i, arr) => (
            <Fragment key={i}>
              <div className="flex flex-col items-center gap-1.5 w-20 text-center">
                <SpotIcon name={step.icon} size={22} className="text-accent" />
                <span className="text-[11px] text-ink-muted leading-tight">{step.label}</span>
              </div>
              {i < arr.length - 1 && <ArrowRight className="text-ink-muted shrink-0" size={16} />}
            </Fragment>
          ))}
        </div>

 <div className="space-y-4">
          {m.frameworks.map((f, i) => {
            const isOpen = open.has(i)
            return (
              <div key={i} className="bg-surface-raised border border-line rounded-2xl overflow-hidden">
                {/* Framework header — click to expand/collapse */}
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-6 py-5 flex items-center gap-4 hover:bg-surface-sunken border border-gold/40 transition-colors"
                >
                  <SpotIcon name={fwIcons[i]} size={24} className="shrink-0 text-accent" />
 <div className="min-w-0">
 <h4 className="text-lg font-medium text-ink">{f.name}</h4>
 <p className="text-ink-muted text-sm">{f.tagline}</p>
 </div>
 <div className="ml-auto hidden md:flex gap-2 flex-wrap justify-end max-w-[40%]">
                    {f.topics.map((tp) => (
 <span key={tp} className="text-xs text-ink-muted">
                        {tp}
                      </span>
 ))}
 </div>
 <ChevronDown
                    size={18}
                    className={`text-ink-muted shrink-0 ml-2 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
 </button>

                {isOpen && (
                  <>
                    {/* Description */}
                    <div className="px-6 py-4 text-ink-muted text-sm leading-relaxed border-y border-line">
                      {f.description}
                    </div>

                    {/* 3-column breakdown */}
                    <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line">
                      {/* Official */}
                      <div className="p-5">
 <div className="text-sm text-ink mb-3 font-medium">{m.officialLabel}</div>
 <p className="text-ink-soft text-sm leading-relaxed mb-3">
 <MathText>{f.content}</MathText>
 </p>
 <div className="text-xs text-ink-muted">
                          {m.answerLabel}<MathText>{f.answer}</MathText>
 </div>
 </div>

                      {/* Analysis */}
                      <div className="p-5 bg-gold/[0.05]">
 <div className="text-sm text-ink mb-3 font-medium">{m.analysisLabel}</div>
 <p className="text-ink-muted text-sm leading-relaxed">
 <MathText>{f.analysis}</MathText>
 </p>
 </div>

                      {/* Rewritten */}
                      <div className="p-5 bg-accent/[0.05]">
 <div className="text-sm text-ink mb-3 font-medium">{m.rewrittenLabel}</div>
 <p className="text-ink-soft text-sm leading-relaxed mb-3">
 <MathText>{f.rwContent}</MathText>
 </p>
 <div className="text-xs text-ink-muted mb-4">
                          {m.answerLabel}<MathText>{f.rwAnswer}</MathText>
 </div>
 <Link
                          href="/subjects"
                          className="text-xs text-accent bg-surface-sunken hover:bg-surface-raised border border-accent/20 px-3 py-1.5 rounded-lg transition-colors inline-block"
                        >
                          {m.practiseSimilar}
                        </Link>
 </div>
 </div>
 </>
 )}
 </div>
 )
 })}
 </div>

        {/* 誠實披露：書寫題永不機器批改，自評唔計入任何數字。
            擺喺 CTA 之前 —— 學生撳去練習之前就應該知呢件事，而唔係做完先發現。 */}
        <div className="mt-16 border-t border-line pt-8">
          <h3 className="text-base font-medium text-ink mb-2 flex items-center gap-2">
            <SpotIcon name="rewrite" size={18} className="text-accent" />
            {locale === 'en' ? 'About written questions' : '關於書寫題'}
          </h3>
 <p className="text-sm text-ink-muted leading-relaxed">
            {locale === 'en'
              ? 'Short answers and long/structured responses are never machine-marked. After you submit, we reveal a reference answer (and a marking scheme for long questions) and you mark yourself on a three-level scale. Your self-assessment is yours alone — it does not feed the accuracy figure and does not move the practice performance estimate. Those two numbers come from multiple-choice answers only, so they stay honest.'
              : '短答題同長題／結構式題永遠唔會由機器批改。你交卷之後，我哋攤開參考答案（長題另有評分準則），由你自己三級自評。你嘅自評淨係你自己嘅事 —— 唔會計入準確率，亦唔會郁到練習表現估算。嗰兩個數字只由選擇題得出，咁先誠實。'}
          </p>
 </div>

        {/* 適用範圍與限制 —— 信譽審核明確要求：「/methodology 不應只解釋『為何有效』，
            更要解釋『在哪些情況未必有效』。」

            一版只講自己方法幾好嘅方法論頁，讀落同宣傳單張冇分別。老師同家長評估
            一個平台嗰陣，最想知嘅正正係「佢做唔到啲乜」—— 因為肯講嗰啲，先信得過
            佢講做得到嘅嘢。 */}
        <div className="mt-16 border-t border-line pt-8">
          <h3 className="text-base font-medium text-ink mb-3 flex items-center gap-2">
            <SpotIcon name="analyze" size={18} className="text-accent" />
            {locale === 'en' ? 'What this method does and does not cover' : '呢套方法涵蓋到咩、涵蓋唔到咩'}
          </h3>

 <p className="text-sm text-ink-soft leading-relaxed mb-4">
            {locale === 'en' ? 'Rewritten MC practice trains a specific and narrow set of things well:' : '改寫 MC 練習訓練到嘅嘢好specific，亦都好窄：'}
          </p>
 <ul className="text-sm text-ink-muted leading-relaxed space-y-1.5 list-disc pl-5 mb-5">
 <li>{locale === 'en' ? 'Recognising a question type fast, and knowing which method it wants' : '快速認出題型，知道佢想你用邊個方法'}</li>
 <li>{locale === 'en' ? 'Spotting the trap wording that distinguishes near-identical options' : '睇穿分辨相近選項嗰個陷阱字眼'}</li>
 <li>{locale === 'en' ? 'Getting the arithmetic right under time pressure' : '喺時間壓力下計得啱'}</li>
 <li>{locale === 'en' ? 'Finding out which concepts you only think you understand' : '搵出邊啲概念你只係以為自己識'}</li>
 </ul>

 <p className="text-sm text-ink-soft leading-relaxed mb-4">
            {locale === 'en' ? 'It does not train these at all, and no amount of MC practice will:' : '佢完全訓練唔到以下呢啲，而且做幾多 MC 都訓練唔到：'}
          </p>
 <ul className="text-sm text-ink-muted leading-relaxed space-y-1.5 list-disc pl-5 mb-5">
 <li>
              {locale === 'en'
                ? 'Building an argument across several paragraphs — essays, DBQ answers, extended responses'
                : '喺幾段之內砌一個論證 —— 作文、資料題長答、論述題'}
            </li>
 <li>{locale === 'en' ? 'Speaking: fluency, turn-taking, responding to what someone just said' : '口試：流暢度、輪流發言、接住對方啱啱講嗰句'}</li>
 <li>{locale === 'en' ? 'Practical and lab work, fieldwork, and coursework' : '實驗、實地考察同校本評核'}</li>
 <li>{locale === 'en' ? 'Handwriting speed and managing a three-hour paper' : '寫字速度，同埋捱三個鐘一份卷嘅節奏'}</li>
 </ul>

 <p className="text-sm text-ink-soft leading-relaxed mb-2">
            {locale === 'en' ? 'So for those, use something else:' : '所以嗰啲要用第二啲方法：'}
          </p>
 <ul className="text-sm text-ink-muted leading-relaxed space-y-1.5 list-disc pl-5 mb-5">
 <li>
              {locale === 'en'
                ? 'Written papers: write full answers by hand, timed, then compare against a marking scheme — a teacher or a study partner reading it is worth more than any tool.'
                : '書寫卷：計時、手寫足本答案，之後對評分準則。搵老師或者同學睇一睇，價值高過任何工具。'}
            </li>
 <li>
              {locale === 'en'
                ? 'Speaking: practise out loud with other people. There is no substitute.'
                : '口試：同真人出聲練。冇替代品。'}
            </li>
 <li>
              {locale === 'en'
                ? 'Past papers: the HKEAA’s own papers are the real thing. We are practice between them, not a replacement for them.'
                : '歷屆試題：考評局自己嗰啲先係真嘢。我哋係佢哋之間嘅練習，唔係佢哋嘅替代品。'}
            </li>
 </ul>

 <p className="text-sm text-ink-soft leading-relaxed border-t border-line pt-4">
            {locale === 'en'
              ? 'And on the human/AI line: AI drafts and classifies, questions go live after automated checks, and we withdraw or fix any that turn out to be wrong.'
              : '至於人同 AI 嘅分工：AI 出初稿同分類，經自動檢查之後上線；發現有錯，我哋會落架或者修正。'}
          </p>
 </div>

        </section>

        {/* 練習表現點計（原 /prediction-method；標題唔用「預測」） */}
        <section id="practice-figures" aria-labelledby="practice-figures-title" className="scroll-mt-20 border-t border-line pt-10 mt-4">
          <h2 id="practice-figures-title" className="text-2xl font-medium text-ink mb-4">
            {en ? 'How the practice figures are worked out' : '練習表現係點計出嚟'}
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted mb-8">
            {en
              ? 'This is not a DSE grade prediction. Saying “for reference only” is a disclaimer, not an explanation — this section is the explanation, including the parts that are rough.'
              : '呢個唔係 DSE 成績預測。講「僅供參考」係一句免責，唔係一個解釋。呢一節係嗰個解釋 —— 包括佢粗糙嘅地方。'}
          </p>
      {/* 2026-09-30（改進循環 2）：結果頁不再顯示 DSE 等級。原本的「本節表現等級」分界線表
          （5** 92% … 1 12%）及 Wilson 區間一節隨之刪除。 */}
      <FiguresSection title={en ? 'Two different things' : '兩樣唔同嘅嘢'}>
        <ul className="ml-4 list-disc space-y-1.5">
          <li>
            <span className="font-medium text-ink">{en ? 'This session (result page)' : '本節表現（結果頁）'}</span>
            {en
              ? ' — how the set you just finished went, in plain words. No DSE level.'
              : ' —— 你啱啱做完嗰一節點樣，用普通字眼講。冇 DSE 等級。'}
          </li>
          <li>
            <span className="font-medium text-ink">{en ? 'Practice performance (estimate)' : '練習表現估算'}</span>
            {en
              ? ' — a cumulative range across every valid session in a subject, compared with the HKEAA’s published share of candidates at each level. Described further down.'
              : ' —— 累計本科所有有效練習，對照考評局公布嘅各級考生比例計出。下面另有一節專講。'}
          </li>
        </ul>
      </FiguresSection>

      <FiguresSection title={en ? 'This session: how the words are chosen' : '「本節表現」點樣揀字'}>
        <p>
          {en
            ? 'Only one thing goes in: how many multiple-choice questions you got right in the set you just finished, on this device. Written answers are never scored by machine here.'
            : '只計一樣嘢：你啱啱做完嗰一節答啱咗幾多條選擇題，喺你呢部機。書寫題喺呢度永遠唔由機器批改。'}
        </p>
        <ul className="ml-4 list-disc space-y-1.5">
          <li>{en ? `Fewer than ${MIN_BAND_EVIDENCE} questions: “Not enough evidence”.` : `少過 ${MIN_BAND_EVIDENCE} 題：「證據不足」。`}</li>
          <li>{en ? 'Under half right: “Needs consolidating”.' : '答對少過一半：「需要鞏固」。'}</li>
          <li>{en ? 'Half to under 80% right: “Developing”.' : '答對一半至八成以下：「發展中」。'}</li>
          <li>{en ? '80% or more right: “Fairly steady”.' : '答對八成或以上：「相對穩定」。'}</li>
        </ul>
        <p>
          {en
            ? 'These describe one session, not you, and none of them means “mastered”. Ten questions cannot say that.'
            : '呢啲字眼描述嘅係一節練習，唔係你本人；冇一個代表「已經掌握」—— 十條題講唔到呢樣嘢。'}
        </p>
      </FiguresSection>

      <FiguresSection title={en ? 'Three kinds of uncertainty — we can only measure one' : '三層不確定性 —— 我哋只量得到一層'}>
        <ol className="ml-4 list-decimal space-y-2">
          <li>
            <span className="font-medium text-ink">{en ? 'Sample size.' : '樣本大細。'}</span>{' '}
            {en
              ? 'Measurable — this is why the estimate shows a range.'
              : '量得到 —— 所以估算顯示一個範圍。'}
          </li>
          <li>
            <span className="font-medium text-ink">{en ? 'The boundaries themselves.' : '分界線本身。'}</span>{' '}
            {en
              ? 'For the cumulative range: now measured — see below. (This page said “not measurable” until 23 Aug 2026; that stopped being true when the ten-year series went in.)'
              : '對「累積估算」而言：而家量得到 —— 見下文。（呢版一直寫住「量唔到」，直至 2026-08-23 十年數據入庫為止；嗰句已經唔啱。）'}
          </li>
          <li>
            <span className="font-medium text-ink">{en ? 'The questions are rewrites.' : '題目係改寫版本。'}</span>{' '}
            {en
              ? 'Their difficulty mix will never match a real paper exactly. Also not measurable.'
              : '佢哋嘅難度分佈唔會同真卷完全一致。同樣量唔到。'}
          </li>
        </ol>
        <p className="rounded-xl border border-gold/25 bg-gold/[0.06] p-3">
          {en
            ? 'So a narrow range does not mean the estimate is accurate. It only means your accuracy on this platform has stopped wobbling. Layer 3 stays unmeasured no matter how many questions you do — and it is the one that matters most.'
            : '所以範圍窄唔等於準。佢只等於「你喺呢個平台嘅答對率唔再飄」。無論你做幾多題，第 3 層都仍然量唔到 —— 而佢係最要緊嗰層。'}
        </p>
        <p>
          {en
            ? 'On layer 2 we can now put a number on it. Across 2016–2025 the Level 5 boundary in biology moved between 18.0% and 20.9% of candidates; in mathematics it sat between 13.8% and 15.4%. DSE is standards-referenced — the cut is set each year after marking, so there is no fixed line to aim at. The cumulative range is widened by that year-to-year spread.'
            : '第 2 層而家有得畀個數你。2016 至 2025 年之間，生物科「5 級或以上」嘅界線由 18.0% 郁到 20.9%；數學必修由 13.8% 到 15.4%。DSE 用水平參照，條線每年評卷之後先訂 —— 根本冇一條固定嘅線畀你瞄。累積估算會按呢個逐年幅度自動加闊。'}
        </p>
      </FiguresSection>

      {biased.length > 0 && (
        <FiguresSection title={en ? 'Known issue: option length' : '已知問題：選項長短'}>
          <p>
            {en
              ? `On ${measured} we tested this ourselves: in the subjects below, picking the longest option gets the answer right more than half the time (guessing at random should give about one in four), so the practice estimate for these subjects may be too high: ${biased.map((m) => m.nameEn).join(', ')}. An automatic check now stops new questions from having this problem. Cumulative level ranges stay hidden for these subjects, and for any subject whose 2027 paper has no multiple-choice. Practice is still saved.`
              : `${measured}我哋自己測試過：喺以下科目，揀最長嗰個選項有超過一半機會答中（亂揀應該只有大約四分之一），所以呢啲科目嘅練習表現估算可能偏高：${biased.map((m) => m.name).join('、')}。新題目已經有自動檢查擋住呢個問題。呢啲科目，以及 2027 年考卷冇選擇題嘅科目，累積等級範圍暫時唔顯示。練習紀錄仍然保存。`}
          </p>
        </FiguresSection>
      )}

      <FiguresSection title={en ? 'The cumulative range: how it is worked out' : '「累積估算」係點計出嚟'}>
        <p>
          {en
            ? 'It works in percentile space, because that is the only space in which the HKEAA has actually published anything.'
            : '佢喺百分位空間做嘢，因為考評局真正公布過嘅嘢，就只有喺呢個空間入面。'}
        </p>
        <ol className="ml-4 list-decimal space-y-2">
          <li>
            {en
              ? 'Each difficulty tier is guess-corrected: (observed − 0.25) ÷ 0.75, floored at zero. Four-option guessing scores 25%, so pure guessing corrects to nothing.'
              : '逐個難度層做猜測校正：（觀察正確率 − 0.25）÷ 0.75，下限截於零。四選一亂撳嘅期望係 25%，所以純粹靠估校正之後乜都冇。'}
          </li>
          <li>
            {en
              ? 'The three tiers are combined 3 : 5 : 2 — the same basic : intermediate : hard mix the question bank is written to.'
              : '三層按 3 : 5 : 2 合成 —— 同題庫出題嘅基礎:標準:較難比例一致。'}
          </li>
          <li>
            {en
              ? 'That figure is read as a candidate percentile, and the level is looked up in the HKEAA’s published cumulative percentages for that subject (2025, day-school candidates).'
              : '嗰個數當作考生百分位，再喺考評局公布嘅該科累積百分率（2025 年，日校考生）查返等級。'}
          </li>
        </ol>
        <p className="rounded-xl border border-accent/25 bg-accent/[0.06] p-3">
          {en
            ? 'The point of step 3 is that the boundaries stop being ours. English needs the top 10.1% for Level 5; physics needs the top 26.3%. That difference comes from the published data, not from a parameter we chose.'
            : '第 3 步嘅意義係：界線唔再係我哋定嘅。英文要全港前 10.1% 先係 5 級，物理前 26.3% 就已經係。呢個差異來自公布咗嘅數據，唔係我哋揀嘅參數。'}
        </p>
        <p>
          {en
            ? 'Step 2 of the old approach used seven hand-picked thresholds. Those are gone. Nothing in the cumulative estimate is a number we invented, apart from the 3 : 5 : 2 weighting and the assumption in step 3 — both stated here.'
            : '舊做法第 2 步用咗七個人手揀嘅門檻。嗰七個數已經剷走。累積估算入面冇一個數係我哋作嘅，除咗 3 : 5 : 2 個權重同第 3 步嗰個假設 —— 兩樣都寫咗喺呢度。'}
        </p>
      </FiguresSection>

      <FiguresSection title={en ? 'When we refuse to show anything' : '幾時我哋乜都唔顯示'}>
        <p>
          {en
            ? 'A range that spans three levels tells you nothing, but it reads like an answer. So there are three points at which the cumulative estimate refuses to speak:'
            : '一個跨三個等級嘅範圍對你冇任何用，但佢讀落好似係個答案。所以累積估算有三個位會直接唔講：'}
        </p>
        <ul className="ml-4 list-disc space-y-1.5">
          <li>
            {en
              ? 'If we cannot statistically rule out that you were guessing (99% interval, deliberately stricter than the 95% used for display).'
              : '如果我哋喺統計上排除唔到「你係喺度估」（用 99% 區間，刻意嚴過顯示用嘅 95%）。'}
          </li>
          <li>
            {en
              ? 'If the resulting range would span more than two adjacent levels. We say how many more questions would narrow it instead.'
              : '如果個範圍會跨過兩個相鄰等級以上。我哋改為講「仲要做幾多題先收窄到講得出嘢」。'}
          </li>
          <li>
            {en
              ? 'Below 30 questions in the subject, and for Citizenship and Social Development, which is reported as attained / not attained only.'
              : '本科少過 30 題；以及公民與社會發展科 —— 該科只設達標／未達標。'}
          </li>
        </ul>
        <p>
          {en
            ? 'This does mean the estimate stays quiet longer for very strong candidates: the top three levels together occupy about 17 percentage points in economics, while Levels 3 and 4 are 25 points apart. Telling 5 from 5* genuinely needs far more evidence.'
            : '呢個做法對表現較高嘅同學嚟講會靜耐啲：經濟科頂三級加埋先約 17 個百分點，而 3 級同 4 級之間有 25 個。分辨 5 同 5* 本來就需要多好多證據。'}
        </p>
      </FiguresSection>

      <FiguresSection title={en ? 'Four things the HKEAA has never published' : '四句必須講清楚嘅嘢'}>
        <ol className="ml-4 list-decimal space-y-2">
          <li>
            {en
              ? 'The HKEAA has never published a cut-off score for any subject. Any figure claiming to be an “official cut-off” is not official.'
              : '考評局從來冇公布過任何一科嘅分數線。任何聲稱係「官方 cut-off」嘅數字都唔係官方嘅。'}
          </li>
          <li>
            {en
              ? 'Our level boundaries use the HKEAA’s published share of candidates at each level, per subject, for 2025 day-school candidates.'
              : '我哋嘅等級界線，用嘅係考評局公布嘅各級考生百分比，逐科獨立，數據年份 2025（日校考生）。'}
          </li>
          <li>
            {en
              ? 'We give you a range, not a number, because the sampling error on a short set really is that large. More questions narrows it on its own.'
              : '我哋畀你一個範圍，唔係一個數字，因為短卷嘅抽樣誤差真係好大。做多啲題，範圍會自己收窄。'}
          </li>
          <li>
            {en
              ? 'This is worked out from this platform’s own rewritten questions. It is not an HKEAA grade and the two cannot be compared directly.'
              : '呢個估算按本平台自己改寫嘅練習題推算，唔係考評局嘅評級，兩者唔可以直接比較。'}
          </li>
        </ol>
      </FiguresSection>

      <FiguresSection title={en ? 'What it does not mean' : '佢唔代表咩'}>
        <ul className="ml-4 list-disc space-y-1.5">
          <li>{en ? 'It is not a DSE grade prediction.' : '佢唔係 DSE 成績預測。'}</li>
          <li>{en ? 'It does not account for written papers, orals or practicals at all.' : '佢完全冇計算書寫卷、口試或者實作。'}</li>
          <li>{en ? 'It is not calibrated against anyone’s real DSE results — we hold no such data.' : '佢冇對照過任何人嘅真實 DSE 成績校準 —— 我哋手上冇呢啲數據。'}</li>
          <li>{en ? 'It should not be used to decide which subjects to drop.' : '唔應該攞佢嚟決定放棄邊科。'}</li>
        </ul>
        <p>
          {en ? 'Official results come from the HKEAA. Past papers are on the ' : '正式成績以香港考試及評核局公布為準。歷屆試題請前往'}
          <ExternalLinkGate
            href="https://www.hkeaa.edu.hk/"
            platform={en ? 'HKEAA' : '香港考試及評核局'}
            className="font-medium text-accent-strong underline underline-offset-2"
          >
            {en ? 'HKEAA website' : '考評局網站'}
          </ExternalLinkGate>
          {en ? '.' : '下載。'}
        </p>
      </FiguresSection>

      <FiguresSection title={en ? 'If you want to check our arithmetic' : '想核我哋條數'}>
        <p>
          {en
            ? 'The whole calculation is in the open-source repository. This session’s words: lib/practiceBand.ts. The cumulative range: lib/mastery.ts, with the published figures in data/dse-2025-level-distribution.json and the ten-year series in data/dse-level-drift.json — both extracted straight from the HKEAA PDFs by scripts you can re-run.'
            : '成條數都喺開源倉庫入面。本節表現：lib/practiceBand.ts。累積估算：lib/mastery.ts，公布數字喺 data/dse-2025-level-distribution.json，十年序列喺 data/dse-level-drift.json —— 兩份都由考評局 PDF 直接抽出，抽取腳本你自己跑得返。'}
        </p>
        <p>
          {en ? 'Related: ' : '相關：'}
          <Link href="/transparency" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'Trust and transparency' : '信任與透明'}
          </Link>
          {en ? ' · ' : '、'}
          <Link href="/about#method" className="font-medium text-accent-strong underline underline-offset-2">
            {en ? 'how questions are written' : '出題方法'}
          </Link>
        </p>
      </FiguresSection>
        </section>

        {/* FAQ（精選 8 條；完整 20 條見 content/community/faq.md） */}
        <FAQSection />

        {/* Contact */}
        <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className="scroll-mt-20 border-t border-line py-6 mt-5 focus:outline-none">
          <h2 id="contact-title" className="font-medium text-lg mb-3 text-ink">{en ? 'Get in touch' : '聯絡我們'}</h2>
          <p className="text-ink-muted mb-4 text-sm leading-relaxed">
            {en
              ? 'Spotted a mistake in a question, or want a subject prioritised? Tell us — accuracy depends on it.'
              : '發現題目有錯，或者想我哋優先處理某一科？歡迎話我哋知，準確度要靠大家一齊把關。'}
          </p>
          <a
            href="mailto:dselevelup@gmail.com"
            className="inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 rounded-xl text-sm text-ink-soft transition-colors hover:bg-surface-sunken"
          >
            <Mail size={16} className="text-gold" /> dselevelup@gmail.com
          </a>
          <p className="text-ink-muted mt-4 mb-2 text-sm">
            {en ? 'Official accounts (study tips and updates):' : '官方帳戶（溫書貼士及更新）：'}
          </p>
          <div className="flex flex-wrap gap-2">
            {OFFICIAL_SOCIAL.map((s) => (
              <ExternalLinkGate
                key={s.platform}
                href={s.href}
                platform={s.platform}
                className="inline-flex min-h-11 items-center border border-line-strong px-4 py-2.5 rounded-xl text-sm text-ink-soft transition-colors hover:bg-surface-sunken"
              >
                {s.platform} {s.handle}
              </ExternalLinkGate>
            ))}
          </div>
        </section>

        {/* 守護者致謝名單（原 /credits 同一份名單，保留呢份） */}
        <section id="guardians" aria-labelledby="guardians-title" className="scroll-mt-20 mt-5">
          <GuardianCredits />
        </section>

        {/* Legal — 一句免責；詳述見上面表現點計同 /transparency */}
        <p className="border-t border-line pt-5 text-xs text-ink-muted leading-relaxed mt-5">
          <strong className="text-ink-muted font-medium">{en ? 'Disclaimer: ' : '免責聲明：'}</strong>
          {en
            ? 'All questions are independently rewritten practice items, not official HKEAA papers. Practice performance estimates are indicative only; final results are determined by the HKEAA.'
            : '本平台所有試題均為獨立改寫版本，並非香港考試及評核局（HKEAA）官方試題。練習表現估算僅供參考，最終成績以 HKEAA 公布為準。'}
        </p>

        {/* CTA */}
        <div className="mt-10">
          <Link
            href="/#quick-start"
            className="inline-flex items-center gap-2 bg-accent-strong hover:bg-accent-hover text-on-accent font-medium px-6 py-3 rounded-xl transition-colors"
          >
            {en ? 'Start practising' : '開始練習'}
          </Link>
        </div>
      </div>
    </div>
  )
}
