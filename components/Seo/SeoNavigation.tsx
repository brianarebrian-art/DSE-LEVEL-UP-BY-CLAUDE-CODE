'use client'

import Link from 'next/link'
import { breadcrumbJsonLd } from '@/lib/seo'
import { JsonLd } from '@/components/Seo/JsonLd'
import { useLocale } from '@/lib/i18n'

type Crumb = { name: string; nameEn?: string; path: string }

// 2026-12-12 全站雙語審計：麵包屑原本係 server component，標題由中文
// metadata 傳入，英文介面之下仍然顯示中文。改為 client component 跟
// locale 顯示；JSON-LD 維持 server 傳入嘅中文名（結構化資料唔跟介面）。
const PAGE_TITLE_EN: Record<string, string> = {
  '/subjects': 'Subjects',
  '/notes': 'Subject revision notes',
  '/about': 'About & method',
  '/privacy': 'Privacy policy',
  '/terms': 'Terms of use',
  '/transparency': 'Trust & transparency',
  '/feedback': 'Feedback',
  '/reading': 'English reading practice',
  '/writing': 'English writing self-assessment',
  '/source-lab': 'Source Lab',
  '/cantonese': 'Everyday Cantonese for newcomers to Hong Kong',
  '/dse-maths': 'DSE Maths',
  '/dse-english': 'DSE English',
  '/': 'Home',
}

export function PageBreadcrumb({ path, title, titleEn }: { path: string; title: string; titleEn?: string }) {
  return <Breadcrumb items={[{ name: 'DSE Level Up', path: '/' }, { name: title, nameEn: titleEn ?? PAGE_TITLE_EN[path], path }]} />
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const label = (item: Crumb) => (en ? item.nameEn ?? PAGE_TITLE_EN[item.path] ?? item.name : item.name)
  return (
    <>
      <nav aria-label={en ? 'Breadcrumb' : '麵包屑導航'} className="mx-auto max-w-5xl px-4 pt-6 text-sm text-ink-muted">
        <ol className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === items.length - 1 ? <span aria-current="page">{label(item)}</span> : <Link className="underline underline-offset-4 hover:text-accent" href={item.path}>{label(item)}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(items)} />
    </>
  )
}

export function InternalLinkCard({ href, title, description }: { href: string; title: string; description: string }) {
  return <Link href={href} className="group block rounded-2xl border border-line bg-surface-raised p-5 transition hover:border-accent hover:shadow-sm">
    <h3 className="font-medium text-ink group-hover:text-accent">{title}</h3>
    <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
  </Link>
}

export function RelatedTopics({ topics }: { topics: Array<{ href: string; title: string; description: string }> }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return <section aria-labelledby="related-topics" className="mx-auto max-w-5xl px-4 py-10">
    <h2 id="related-topics" className="mb-4 text-2xl font-medium text-ink">{en ? 'Related learning' : '相關學習內容'}</h2>
    <div className="grid gap-4 sm:grid-cols-3">{topics.map((topic) => <InternalLinkCard key={topic.href} {...topic} />)}</div>
  </section>
}

export function NextPrevChapter({ previous, next }: { previous?: Crumb; next?: Crumb }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const label = (item: Crumb) => (en ? item.nameEn ?? PAGE_TITLE_EN[item.path] ?? item.name : item.name)
  return <nav aria-label={en ? 'Chapter navigation' : '章節導航'} className="mx-auto flex max-w-5xl justify-between gap-4 px-4 py-8 text-sm">
    {previous ? <Link href={previous.path} className="max-w-[45%] underline underline-offset-4">← {label(previous)}</Link> : <span />}
    {next ? <Link href={next.path} className="max-w-[45%] text-right underline underline-offset-4">{label(next)} →</Link> : <span />}
  </nav>
}

export function RelatedPastPapers({ href = '/dse-maths/question-types/quadratic-discriminant' }: { href?: string }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  return <section className="mx-auto max-w-5xl px-4 py-8">
    <div className="rounded-2xl bg-surface-sunken p-6">
      <h2 className="text-xl font-medium text-ink">{en ? 'Further practice' : '延伸題型解析與練習'}</h2>
      {en ? (
        <p lang="en" className="mt-2 text-ink-muted">These links lead to original question-type explanations or practice, not official HKEAA questions or marking references. Learn the concepts, then check papers obtained through legitimate channels.</p>
      ) : (
        <p lang="zh-Hant" className="mt-2 text-ink-muted">以下是本站原創題型解析或練習入口，並非考評局原題或官方評分參考。先理解概念，再自行核對合法取得的試卷。</p>
      )}
      <Link href={href} className="mt-4 inline-flex font-medium text-accent underline underline-offset-4">{en ? 'Read question-type explanations' : '閱讀題型解析'}</Link>
    </div>
  </section>
}
