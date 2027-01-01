import Link from 'next/link'
import { breadcrumbJsonLd } from '@/lib/seo'
import { JsonLd } from '@/components/Seo/JsonLd'
import { BreadcrumbView, PAGE_TITLE_EN, type Crumb } from '@/components/Seo/SeoNavigationView'

export { RelatedTopics, NextPrevChapter, RelatedPastPapers } from '@/components/Seo/SeoNavigationView'
export type { Crumb } from '@/components/Seo/SeoNavigationView'

export function PageBreadcrumb({ path, title, titleEn }: { path: string; title: string; titleEn?: string }) {
  return <Breadcrumb items={[{ name: 'DSE Level Up', path: '/' }, { name: title, nameEn: titleEn ?? PAGE_TITLE_EN[path], path }]} />
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <>
      <BreadcrumbView items={items} />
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
