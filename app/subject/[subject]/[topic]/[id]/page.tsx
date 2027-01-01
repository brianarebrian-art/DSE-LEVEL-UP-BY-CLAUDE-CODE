import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getSubject } from '@/data/subjects'
import { getSubjectQuestions } from '@/data/questions'
import { explanationDisplay, PUBLIC_SAMPLE_DISPLAY_IDS, type PublicSampleId } from '@/data/public-samples/batch-1'
import QuestionIdBadge from '@/components/QuestionIdBadge'
import { completeSeoMetadata } from '@/lib/seo'
import { questionSeoDescription } from '@/lib/dynamicSeoDescriptions'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import MathText from '@/components/MathText'
import { TeachingForceDiagram } from '@/components/subject/TeachingForceDiagram'

function optionLabel(opt: unknown): string {
  if (typeof opt === 'string') return opt
  if (opt && typeof opt === 'object') {
    const row = opt as { zh?: unknown; en?: unknown }
    if (typeof row.zh === 'string') return row.zh
    if (typeof row.en === 'string') return row.en
  }
  return ''
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; topic: string; id: string }>
}) {
  const { subject, topic, id } = await params
  const meta = getSubject(subject)
  const question = getSubjectQuestions(subject).find((q) => q.id === id)

  if (!meta || !question) notFound()

  const display = explanationDisplay(id, question)
  // Only the 12 public samples may render an answer/explanation page.
  // Every other bank question 404s here so its correct answer cannot leak
  // through an indexable SEO URL.
  if (display.source !== 'public-sample' || question.topic !== topic) notFound()
  const topicName = display.topicZh || topic
  const title = `DSE ${meta.name} 題目解析 (${topicName}) | DSE Level Up` // i18n-exempt: SEO title
  const description = questionSeoDescription(meta.name, topicName) // i18n-exempt: SEO description

  return completeSeoMetadata(
    {
      title,
      description,
      openGraph: {
        type: 'article',
      },
    },
    `/subject/${subject}/${topic}/${id}`,
  )
}

export default async function QuestionPage({
  params,
}: {
  params: Promise<{ subject: string; topic: string; id: string }>
}) {
  const { subject, topic, id } = await params
  const meta = getSubject(subject)
  const question = getSubjectQuestions(subject).find((q) => q.id === id)

  if (!meta || !question) notFound()

  const display = explanationDisplay(id, question)
  // Only the 12 public samples may render an answer/explanation page.
  // Every other bank question 404s here so its correct answer cannot leak
  // through an indexable SEO URL.
  if (display.source !== 'public-sample' || question.topic !== topic) notFound()
  const topicName = display.topicZh || topic
  const explanationText = display.explanation || '此題目重點考察考生概念理解與細心審題能力。' // i18n-exempt: fallback
  const explanationParts = explanationText.split('\n').map((part) => part.trim()).filter(Boolean)
  const pageUrl = `${SITE_ORIGIN}/subject/${subject}/${topic}/${id}`
  const faq = [
    {
      q: `這題 ${meta.name}（${topicName}）練習考查什麼？`, // i18n-exempt: zh-Hant FAQ
      a: `這是 DSE Level Up 就「${topicName}」編寫的原創改寫練習，用來練習審題與作答，並非香港考試及評核局的試題。`, // i18n-exempt: zh-Hant FAQ
    },
    {
      q: '這些題目與考評局有關係嗎？', // i18n-exempt: zh-Hant FAQ
      a: '沒有。DSE Level Up 與香港考試及評核局沒有從屬關係。題目為獨立改寫，只供練習，不作成績保證。', // i18n-exempt: zh-Hant FAQ
    },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'QAPage',
        '@id': `${pageUrl}#qapage`,
        name: `DSE ${meta.name} ${topicName} 題目解析`, // i18n-exempt: schema
        url: pageUrl,
        mainEntity: {
          '@type': 'Question',
          name: display.content,
          text: display.content,
          answerCount: 1,
          acceptedAnswer: {
            '@type': 'Answer',
            text: display.explanation || '題目詳細解析請參考解題步驟與概念重點。', // i18n-exempt: schema
            url: pageUrl,
          },
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DSE Level Up', item: SITE_ORIGIN },
          { '@type': 'ListItem', position: 2, name: meta.name, item: `${SITE_ORIGIN}/subjects/${subject}` },
          { '@type': 'ListItem', position: 3, name: topicName },
        ],
      },
    ],
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <JsonLd data={jsonLd} />

      <nav aria-label="麵包屑導航 · Breadcrumb" className="mb-6 text-sm text-ink-muted"> {/* i18n-exempt: nav label */}
        <ol className="flex items-center space-x-2">
          <li>
            <Link href="/" className="hover:underline">首頁 · Home</Link> {/* i18n-exempt: bilingual */}
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/subjects/${subject}`} className="hover:underline">{meta.name}</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-ink">{topicName}</li>
        </ol>
      </nav>

      <article
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs dark:border-stone-800 dark:bg-stone-900"
        data-explanation-source={display.source}
      >
        <div className="mb-4 flex items-center gap-2">
        <div className="inline-flex items-center rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-300">
          <span>{meta.name} · {topicName}</span>
          <span className="mx-1.5">·</span>
          <span>難度 · Difficulty：{display.difficulty || 'medium'}</span> {/* i18n-exempt: bilingual */}
        </div>
        <QuestionIdBadge displayId={PUBLIC_SAMPLE_DISPLAY_IDS[id as PublicSampleId]} />
        </div>

        <h1 className="mb-6 text-xl font-bold leading-relaxed text-stone-900 dark:text-stone-50">
          <MathText>{display.content}</MathText>
        </h1>

        {display.diagram ? <TeachingForceDiagram model={display.diagram} /> : null}

        {Array.isArray(display.options) && (
          <div className="mb-6 space-y-3">
            <h2 className="text-sm font-medium text-stone-500 dark:text-stone-400">選項 · Options</h2> {/* i18n-exempt: bilingual */}
            <ul className="space-y-2">
              {display.options.map((opt, idx) => {
                const isCorrect = idx === display.correctIndex
                return (
                  <li
                    key={idx}
                    className={`rounded-xl border p-3 text-sm transition-colors ${
                      isCorrect
                        ? 'border-emerald-300 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-200'
                        : 'border-stone-200 bg-stone-50 text-stone-800 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-200'
                    }`}
                  >
                    <span className="mr-2 font-bold">{String.fromCharCode(65 + idx)}.</span>
                    <MathText>{optionLabel(opt)}</MathText>
                    {isCorrect && (
                      <span className="ml-2 inline-flex items-center text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        (正解 · Correct) {/* i18n-exempt: bilingual */}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-800/60">
          <h2 className="mb-2 text-sm font-bold text-stone-900 dark:text-stone-100">解題思維與分析 · Analysis</h2> {/* i18n-exempt: bilingual */}
          <div className="space-y-2">
            {explanationParts.map((part, index) => (
              <p key={index} className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                <MathText>{part}</MathText>
              </p>
            ))}
          </div>
        </div>
      </article>

      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="mb-4 text-base font-bold text-stone-900 dark:text-stone-100">常見問題 · FAQ</h2> {/* i18n-exempt: bilingual */}
        <div className="space-y-4 text-sm">
          {faq.map((item) => (
            <div key={item.q}>
              <h3 className="font-semibold text-stone-800 dark:text-stone-200">{item.q}</h3>
              <p className="mt-1 text-stone-600 dark:text-stone-400">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 text-center">
        <Link
          href={`/practice?subject=${subject}&topic=${topic}`}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-stone-900 px-6 font-medium text-white shadow-xs transition-colors hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
        >
          立即開始 {meta.name} 練習 · Practice Now {/* i18n-exempt: bilingual */}
        </Link>
      </div>
    </main>
  )
}
