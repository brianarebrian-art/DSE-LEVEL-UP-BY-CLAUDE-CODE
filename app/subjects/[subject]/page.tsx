import { completeSeoMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import { getSubject, getActiveSubjects } from '@/data/subjects'
import SubjectDetailView from './SubjectDetailView'
import { SITE_ORIGIN } from '@/lib/site'
import { faqPageSchema } from '@/lib/faq'
import { JsonLd } from '@/components/Seo/JsonLd'
import { TOPIC_LABELS } from '../topicCatalog'
import { subjectDescription, subjectGeneralFaq, SUBJECT_METADATA_OVERRIDES } from '../seoCopy'

// Cached shells contain labels and count-free descriptions, never inventory snapshots.
export function generateStaticParams() {
  return getActiveSubjects().map((s) => ({ subject: s.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()
  const override = SUBJECT_METADATA_OVERRIDES[subject]
  return completeSeoMetadata({
    title: override?.title ?? `HKDSE ${meta.name}科目練習 | DSE Level Up`,
    description: override?.description ?? subjectDescription(meta.name, meta.status === 'coming-soon'),
    openGraph: { type: 'article' },
  }, `/subjects/${subject}`)
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params
  const meta = getSubject(subject)
  if (!meta) notFound()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${SITE_ORIGIN}/subjects/${subject}#resource`,
        url: `${SITE_ORIGIN}/subjects/${subject}`,
        name: `${meta.name} — DSE Level Up`,
        description: SUBJECT_METADATA_OVERRIDES[subject]?.description ?? subjectDescription(meta.name, meta.status === 'coming-soon'),
        // 未上線科唔宣稱有練習題。
        learningResourceType: meta.status === 'coming-soon' ? 'Subject overview' : 'Practice questions',
        educationalLevel: 'Hong Kong Diploma of Secondary Education (HKDSE)',
        inLanguage: 'zh-HK',
        isAccessibleForFree: true,
        audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        isFamilyFriendly: true,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_ORIGIN}/subjects/${subject}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DSE Level Up', item: SITE_ORIGIN },
          { '@type': 'ListItem', position: 2, name: 'Subjects', item: `${SITE_ORIGIN}/subjects` },
          { '@type': 'ListItem', position: 3, name: meta.name },
        ],
      },
      faqPageSchema(subjectGeneralFaq(false), `${SITE_ORIGIN}/subjects/${subject}`),
    ],
  }
  return <><JsonLd data={jsonLd} /><SubjectDetailView meta={meta} topicLabels={TOPIC_LABELS[subject] ?? []} /></>
}
