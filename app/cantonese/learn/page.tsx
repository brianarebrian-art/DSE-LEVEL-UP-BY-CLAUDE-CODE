import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import LearnView from './LearnView'

// 「點樣學廣東話」（/cantonese/learn）。
//
// ══ 點解要有呢一版 ══
// 十六個場景教嘅係【講咩】。但一個識普通話嘅學生睇住 `caap3 sou1` 照讀，
// 讀出嚟係普通話腔 —— 因為佢用緊普通話嘅音系去讀一套唔同嘅音。
// 呢版教嘅係【點讀、點記、點由普通話推過去】。
//
// ⚠️ 靜態 segment `learn` 喺 Next.js 會贏過同級嘅動態 `[sceneId]`，所以
//    呢條 route 攔唔到任何場景。但反過嚟講：如果將來有人開一個 id 叫
//    `learn` 嘅場景，嗰個場景就會永遠入唔到而且【唔會有任何錯誤】——
//    測試鎖住咗呢點（冇場景 id 可以撞正保留字）。
//
// 內容正本喺 data/cantoneseLearn.ts。

// 2026-12-12 雙語收尾：metadata 按伺服器語言出中／英版（lib/serverLocale.ts）。
// 2026-12-16 P3：中文 description 65–80 字元、HKDSE 關鍵字前置；英文 140–160 字元，聲稱同步。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en
      ? 'How to learn Cantonese | Everyday Cantonese | DSE Level Up'
      : '點樣學廣東話｜新來港・香港日常廣東話 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺上面三元）
    description: en ? 'How to learn Cantonese if you know Putonghua: six tones, checked syllables and sound correspondences, common traps, and scene-by-scene speaking practice.' : '廣東話學習方法：為熟悉普通話的新來港學生講解六個聲調、入聲與讀音對應，整理常見陷阱，配合日常場景句子逐步練習。並非文憑試備試教材。', // i18n-exempt: 中文 SEO description（英文版喺上面三元）
  }, '/cantonese/learn', locale)
}

export default function LearnPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${SITE_ORIGIN}/cantonese/learn#resource`,
        url: `${SITE_ORIGIN}/cantonese/learn`,
        name: '點樣學廣東話 — 新來港・香港日常廣東話', // i18n-exempt: JSON-LD 中文名，alternateName 係英文名
        alternateName: 'How to learn Cantonese — Everyday Cantonese for newcomers',
        description:
          '廣東話六個聲調、由普通話推導廣東話讀音的對應規律，以及最常見的用詞陷阱。', // i18n-exempt: 同上
        learningResourceType: 'Study guide',
        inLanguage: ['zh-HK', 'en-HK'],
        isAccessibleForFree: true,
        audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        isFamilyFriendly: true,
        isPartOf: { '@id': `${SITE_ORIGIN}/cantonese#resource` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_ORIGIN}/cantonese/learn#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DSE Level Up', item: SITE_ORIGIN },
          {
            '@type': 'ListItem',
            position: 2,
            name: '香港日常廣東話', // i18n-exempt: JSON-LD 中文名，alternateName 係英文名
            alternateName: 'Everyday Cantonese for newcomers',
            item: `${SITE_ORIGIN}/cantonese`,
          },
          { '@type': 'ListItem', position: 3, name: '點樣學廣東話', alternateName: 'How to learn Cantonese' }, // i18n-exempt: JSON-LD 中文名，alternateName 係英文名
        ],
      },
    ],
  }

  return (
    <>
 <JsonLd data={jsonLd} />
 <LearnView />
 </>
  )
}
