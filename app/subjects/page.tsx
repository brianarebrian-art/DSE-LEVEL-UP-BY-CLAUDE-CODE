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
    title: en ? 'Subjects | DSE Level Up' : '科目總覽 | DSE Level Up',
    description: en ? 'Browse HKDSE subjects on DSE Level Up and open a subject to see its topics and question types. Original practice questions, not HKEAA papers.' : '瀏覽 DSE Level Up 的香港 DSE 學科練習入口，按科目查看課題範圍與可用題型；不同科目的內容和考核形式並不相同，開啟頁面後會確認即時公開題庫，不把未提供的卷別或技能宣稱為已涵蓋。材料均為原創改寫，並非 HKEAA 官方試題或評分安排，應配合課本、課堂與教師指引使用，學生可按自己的溫習需要選科後開始練習。',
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
