import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumb, InternalLinkCard } from '@/components/Seo/SeoNavigation'
import EditorialBilingual from '@/components/EditorialBilingual'
import { createSeoMetadata } from '@/lib/seo'

export const metadata: Metadata = createSeoMetadata({
  title: 'DSE English 英文學習路線：寫作格式、閱讀與自評 | DSE Level Up', // i18n-exempt: zh-Hant SEO metadata
  description: 'HKDSE 英國語文學習路線：由寫作格式、閱讀理解到寫作自評，配合英文課題筆記和原創練習，掌握讀者、目的與語氣的作答邏輯。本站不提供 AI 作文評分。', // i18n-exempt: zh-Hant SEO metadata
  path: '/dse-english', type: 'website',
})

export default function DseEnglishPage() {
  const topics = [
    { href: '/dse-english/writing-format', title: 'Letter、Article、Report 與 Speech 格式指南', description: '比較讀者、語氣、段落目的及原創寫作大綱。' }, // i18n-exempt: zh-Hant editorial content
    { href: '/writing', title: '英文寫作自評工具', description: '按內容、組織及語言表達自行檢查；不是 AI 作文評分。' }, // i18n-exempt: zh-Hant editorial content
    { href: '/notes/english', title: 'English 課題筆記', description: '整理現有字詞、文法及閱讀課題，配合練習核對理解。' }, // i18n-exempt: zh-Hant editorial content
    { href: '/subjects/english', title: '英文按課題練習', description: '揀課題做原創練習，錯題可以收藏再練。' }, // i18n-exempt: zh-Hant editorial content
    { href: '/reading', title: '閱讀材料與詞彙學習', description: '閱讀時核對句子語境，而不是只背單字中文解釋。' }, // i18n-exempt: zh-Hant editorial content
  ]
  const topicsEn = [
    { href: '/dse-english/writing-format', title: 'Letter, Article, Report and Speech format guide', description: 'Compare readers, tone and paragraph purposes, with an original writing outline.' },
    { href: '/writing', title: 'English writing self-assessment tool', description: 'Check content, organisation and language yourself; this is not AI essay marking.' },
    { href: '/notes/english', title: 'English topic notes', description: 'Existing vocabulary, grammar and reading topics, with practice to check understanding.' },
    { href: '/subjects/english', title: 'English topic practice', description: 'Choose a topic, practise original questions, and revisit saved mistakes.' },
    { href: '/reading', title: 'Reading material and vocabulary learning', description: 'Check sentence context while reading, rather than only memorising Chinese meanings of words.' },
  ]
  return <>
    <Breadcrumb items={[{ name: '首頁', path: '/' }, { name: 'DSE English', path: '/dse-english' }]} /> {/* i18n-exempt: zh-Hant editorial content */}
      <EditorialBilingual
        zh={
      <section lang="zh-Hant" data-editorial-content className="mx-auto max-w-5xl px-4 py-10">
      <article className="max-w-3xl">
        <header><p className="text-sm font-medium text-accent">HKDSE English Language</p><h1 className="mt-3 text-4xl font-medium leading-tight text-ink sm:text-5xl">DSE English 英文學習路線：寫作、閱讀與自評</h1><p className="mt-5 text-lg leading-8 text-ink-muted">先辨認題目要求你向誰說話、達到什麼目的，再處理文體和語言。華麗詞彙不能取代清楚的意思。</p></header> {/* i18n-exempt: zh-Hant editorial content */}
        <section className="mt-10" aria-labelledby="english-start"><h2 id="english-start" className="text-2xl font-medium">先決定你需要練習什麼</h2><div className="mt-5 overflow-x-auto"><table className="w-full text-left leading-7"><caption className="mb-3 text-left text-ink-muted">從常見困難選擇學習入口</caption><thead><tr><th scope="col" className="p-3">目前困難</th><th scope="col" className="p-3">可操作的下一步</th></tr></thead><tbody><tr><td className="p-3">不懂作文格式</td><td className="p-3">圈出角色、讀者、文體及目的，再閱讀文體比較表。</td></tr><tr><td className="p-3">段落只有立場，沒有說明</td><td className="p-3">每段寫一個觀點，補原因、具體例子及它如何支持目的。</td></tr><tr><td className="p-3">閱讀只會抄原文</td><td className="p-3">判斷問題要主旨、細節還是推論，再選相關證據。</td></tr><tr><td className="p-3">同類文法錯誤反覆出現</td><td className="p-3">一次集中檢查時態、主謂一致或代詞指向中的一項。</td></tr></tbody></table></div></section> {/* i18n-exempt: zh-Hant editorial content */}
        <section className="mt-10" aria-labelledby="audience-example"><h2 id="audience-example" className="text-2xl font-medium">原創示例：同一個主題，兩種讀者</h2><p className="mt-4 leading-8">主題是學校增設閱讀角。若向校長提出建議，先說明目的和可行安排；若在學生刊物寫文章，則先用學生熟悉的情境引入。不要因為主題相同就沿用同一套開頭。</p><p lang="en" className="mt-4 rounded-xl bg-surface-sunken p-5 leading-8">Letter: I am writing to suggest setting up a reading corner in the library, where students can exchange books during lunch breaks.</p><p lang="en" className="mt-4 rounded-xl bg-surface-sunken p-5 leading-8">Article: Looking for a quiet place to read at lunch? A student-run reading corner could make books easier to share.</p><p className="mt-4 leading-8">第一句直接提出建議，語氣較正式；第二句以讀者問題切入，語氣較親切。這些是原創教學例子，不是官方範文或保證高分句式。</p></section> {/* i18n-exempt: zh-Hant editorial content */}
        <section className="mt-10" aria-labelledby="revision"><h2 id="revision" className="text-2xl font-medium">三步修改一篇文章</h2><ol className="mt-4 list-decimal space-y-3 pl-6 leading-8"><li>核對內容：題目要求的每個重點有沒有真正回答？</li><li>核對組織：每段是否有單一主要目的，例子是否支持觀點？</li><li>核對語言：語氣是否適合讀者，時態是否一致，連接詞是否表達正確關係？</li></ol><p className="mt-4 leading-8">先解決漏答或偏題，再修小型文法錯誤。本站寫作工具協助你自評，不會提供教師評分、官方分數或 AI 作文批改。</p><Link href="/writing" className="mt-5 inline-flex rounded-xl bg-accent-strong px-5 py-3 font-medium text-on-accent">使用英文寫作自評清單</Link></section> {/* i18n-exempt: zh-Hant editorial content */}
        <section className="mt-10" aria-labelledby="instructions"><h2 id="instructions" className="text-2xl font-medium">格式慣例必須服從題目</h2><p className="mt-4 leading-8">題目若指定刊物、收信人、演講場合或資料來源，先按指定要求處理。地址、日期或標題並非所有情境都必須出現，不能只背一張格式表。請配合當年評核要求與教師回饋核對。</p></section> {/* i18n-exempt: zh-Hant editorial content */}
      </article>
      <section className="mt-12" aria-labelledby="english-links"><h2 id="english-links" className="mb-4 text-2xl font-medium">英文寫作與閱讀入口</h2><div className="grid gap-4 sm:grid-cols-2">{topics.map(topic => <InternalLinkCard key={topic.href} {...topic} />)}</div></section> {/* i18n-exempt: zh-Hant editorial content */}
    </section>
        }
        en={
      <section lang="en" data-editorial-content className="mx-auto max-w-5xl px-4 py-10">
      <article className="max-w-3xl">
        <header><p className="text-sm font-medium text-accent">HKDSE English Language</p><h1 className="mt-3 text-4xl font-medium leading-tight text-ink sm:text-5xl">DSE English study routes: writing, reading and self-assessment</h1><p className="mt-5 text-lg leading-8 text-ink-muted">First work out who the question asks you to speak to and what you need to achieve; only then deal with text type and language. Fancy vocabulary cannot replace a clear meaning.</p></header>
        <section className="mt-10" aria-labelledby="english-start"><h2 id="english-start" className="text-2xl font-medium">First decide what you need to practise</h2><div className="mt-5 overflow-x-auto"><table className="w-full text-left leading-7"><caption className="mb-3 text-left text-ink-muted">Choose a study entrance from common difficulties</caption><thead><tr><th scope="col" className="p-3">Current difficulty</th><th scope="col" className="p-3">A next step you can act on</th></tr></thead><tbody><tr><td className="p-3">Do not know writing formats</td><td className="p-3">Circle the role, reader, text type and purpose, then read the text-type comparison table.</td></tr><tr><td className="p-3">Paragraphs have a stance but no explanation</td><td className="p-3">Write one point per paragraph, then add a reason, a concrete example and how it supports the purpose.</td></tr><tr><td className="p-3">Reading answers only copy the original text</td><td className="p-3">Decide whether the question asks for the main idea, a detail or an inference, then choose the relevant evidence.</td></tr><tr><td className="p-3">The same grammar errors keep coming back</td><td className="p-3">Check one thing at a time: tense, subject–verb agreement or pronoun reference.</td></tr></tbody></table></div></section>
        <section className="mt-10" aria-labelledby="audience-example"><h2 id="audience-example" className="text-2xl font-medium">Original example: same topic, two readers</h2><p className="mt-4 leading-8">The topic is adding a reading corner at school. If you are suggesting it to the principal, explain the purpose and a workable arrangement first; if you are writing an article for a student publication, open with a situation students recognise. Do not reuse the same opening just because the topic is the same.</p><p lang="en" className="mt-4 rounded-xl bg-surface-sunken p-5 leading-8">Letter: I am writing to suggest setting up a reading corner in the library, where students can exchange books during lunch breaks.</p><p lang="en" className="mt-4 rounded-xl bg-surface-sunken p-5 leading-8">Article: Looking for a quiet place to read at lunch? A student-run reading corner could make books easier to share.</p><p className="mt-4 leading-8">The first sentence puts the suggestion directly and sounds more formal; the second opens with a question to the reader and sounds friendlier. These are original teaching examples, not official model answers or sentence patterns guaranteed to score highly.</p></section>
        <section className="mt-10" aria-labelledby="revision"><h2 id="revision" className="text-2xl font-medium">Revise a piece of writing in three steps</h2><ol className="mt-4 list-decimal space-y-3 pl-6 leading-8"><li>Check the content: has every point the question asks for actually been answered?</li><li>Check the organisation: does each paragraph have a single main purpose, and do the examples support the point?</li><li>Check the language: does the tone suit the reader, are tenses consistent, and do connectives express the right relationship?</li></ol><p className="mt-4 leading-8">Deal with missing points or going off-topic first, then fix small grammar errors. The writing tool on this site helps you assess your own work; it does not provide teacher marking, official scores or AI essay marking.</p><Link href="/writing" className="mt-5 inline-flex rounded-xl bg-accent-strong px-5 py-3 font-medium text-on-accent">Use the English writing self-assessment checklist</Link></section>
        <section className="mt-10" aria-labelledby="instructions"><h2 id="instructions" className="text-2xl font-medium">Format conventions must follow the question</h2><p className="mt-4 leading-8">If the question specifies a publication, a recipient, a speaking occasion or source material, handle those requirements first. Addresses, dates and headings do not have to appear in every situation, so do not just memorise one format table. Check against the assessment requirements for your exam year and your teacher&apos;s feedback.</p></section>
      </article>
      <section className="mt-12" aria-labelledby="english-links"><h2 id="english-links" className="mb-4 text-2xl font-medium">English writing and reading entrances</h2><div className="grid gap-4 sm:grid-cols-2">{topicsEn.map(topic => <InternalLinkCard key={topic.href} {...topic} />)}</div></section>
    </section>
        }
      />
  </>
}
