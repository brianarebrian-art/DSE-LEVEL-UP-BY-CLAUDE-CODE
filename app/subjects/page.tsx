import { PageBreadcrumb } from '@/components/Seo/SeoNavigation'
import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { getActiveSubjects } from '@/data/subjects'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import SubjectsView from './SubjectsView'

const active = getActiveSubjects()

export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'HKDSE subjects | Diploma subject practice | DSE Level Up' : 'HKDSE 科目總覽｜文憑試科目練習 | DSE Level Up',
    description: en ? 'HKDSE subjects overview: choose original practice by subject and topic and see the question types available. Core features free, no ads; not HKEAA papers.' : 'HKDSE 文憑試科目總覽：按科目與課題選擇原創練習，查看可用題型與課題範圍。基本功能免費、無廣告，並非考評局官方試題，請配合課本與教師指引溫習。',
  }, '/subjects', locale)
}

export default async function SubjectsPage() {
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${SITE_ORIGIN}/subjects#list`,
    name: 'HKDSE subjects on DSE Level Up',
    itemListElement: active.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: s.name,
      url: `${SITE_ORIGIN}/subjects/${s.id}`,
    })),
  }

  return (
    <>
      <PageBreadcrumb path="/subjects" title={(await getServerLocale()) === 'en' ? 'Subjects' : '科目總覽'} />
      <JsonLd data={itemList} />
      <SubjectsView />
    </>
  )
}
