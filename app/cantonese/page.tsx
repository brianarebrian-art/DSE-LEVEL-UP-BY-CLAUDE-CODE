import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import { CANTONESE_TOPICS, type CantoneseTopic } from '@/data/cantonese'
import { SITE_ORIGIN } from '@/lib/site'
import { JsonLd } from '@/components/Seo/JsonLd'
import CantoneseView from './CantoneseView'

// 新來港 · 香港日常廣東話 —— 獨立非正規生活支援課程，唔屬中文科。
//
// ══ 範圍 ══
// 十六個場景 × 六句 = 九十六句，另加每個場景一張詞語表，全部係香港人平時出街真係會講嘅話。
// 2026-09-19 由 Yuna 定案：唔係校園／考試綁課題。所以【十六個全部冇 topicId】，
// 一個練習掣都冇。
//
// ⚠️ 呢個 0/16 令「呢版係 DSE 產品一部分」冇咗任何結構上嘅支撐。
//    範圍同憲章 §1.2 之間嘅缺口未補，草案喺
//    docs/charter-amendment-2026-09-19-DRAFT.md（⬜ 未簽署），三個選項由創辦人揀。
//    詳細理由見 data/cantonese.ts 檔頭。
//
// ⚠️ 本版【刻意冇】任何 DSE 卷別說明。上一版有卷三／卷四嗰段，因為當時呢版
//    綁住中文科；而家唔綁，喺一版教買嘢搭車嘅頁度講卷別，只會令人以為呢度
//    係試前溫習。
//
// ══ 2026-09-19：真人簽名閘剷除 ══
// 舊版要 data/cantonese.ts 嘅 `REVIEW.reviewer` 有真人名先 render。
// Yuna 裁決改為由 Claude Code 校對，內容即時出街。
//
// ⚠️ 換咗嘅係【邊個校對】，唔係【校對到幾深】。term-guard／i18n-guard／
//    copy-guard 一條都唔識粵拼，所以補返一個真係跑得到嘅檢查：
//    lib/jyutping.ts 逐個音節對返粵拼嘅封閉集合。佢證明到「冇唔存在嘅音節」，
//    證明唔到「個音讀得啱」—— 兩句唔同意思，頁面文案亦係咁寫。
//
// ══ 入口 ══
// 2026-09-26 起曾由「不考之地」（/off-syllabus）進入，首頁當眼卡已移走。
// 2026-11-20 創辦人刪除該區。本頁保留為獨立路由，不放首頁當眼卡，
// 頁內不再連回已刪除的區。直接網址、場景頁返回與 sitemap 仍可到達。
// ⚠️ 2026-09-19 之前入口曾經在 /subjects/chinese 頂部，已刪 —— 這不屬於任何一科。

// 2026-12-12 雙語收尾：metadata 按伺服器語言出中／英版（lib/serverLocale.ts）。
// 中文版逐字不變；英文 description 同樣 150–160 字元。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en
      ? 'Everyday Cantonese for newcomers | DSE Level Up'
      : '新來港・香港日常廣東話 | DSE Level Up', // i18n-exempt: 中文 SEO title（英文版喺上面三元）
    description: en
      ? 'Everyday Cantonese for students new to Hong Kong: sixteen scenes here with Jyutping, Putonghua and English, word lists and usage notes. Not a DSE subject.'
      : '為新來港學生整理香港日常廣東話的生活情境，提供常用粵語、粵拼、普通話及英文對照、溝通目的與詞語表；這是獨立生活支援課程，不屬中國語文科或任何 DSE 考試科目，協助學生在校園與社區溝通時理解常用說法和文化提示。各場景均配有文化提示，讓學習者可按自己的日常需要選擇並反覆閱讀，再熟習實際用法。可隨時選讀。', // i18n-exempt: 中文 SEO description（英文版喺上面三元）
  }, '/cantonese', locale)
}

/**
 * 十六個場景。現版全部冇 `topicId`，所以下面個檢查而家空轉 —— 留住佢，
 * 係因為日後若果加返綁課題嘅主題，個檢查即刻生效，唔使記得返嚟補。
 */
const TOPICS: CantoneseTopic[] = CANTONESE_TOPICS

export default function CantonesePage() {
  // Independent language content remains readable regardless of bank connectivity.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LearningResource',
        '@id': `${SITE_ORIGIN}/cantonese#resource`,
        url: `${SITE_ORIGIN}/cantonese`,
        // JSON-LD 喺 server render，唔跟 client locale：中英兩名一齊申報
        // （name + alternateName），inLanguage 列晒兩種，唔使揀邊個係正名。
        name: '新來港・香港日常廣東話 — DSE Level Up', // i18n-exempt: JSON-LD 中文名，alternateName 係英文名
        alternateName: 'Everyday Cantonese for newcomers — DSE Level Up',
        description:
          '為新來港學生而設的獨立非正規生活支援課程，提供日常生活場景、實用表達及詞語表。與任何科目課程無關。', // i18n-exempt: JSON-LD 中文 description
        learningResourceType: 'Supplementary reference',
        educationalLevel: 'Hong Kong Diploma of Secondary Education (HKDSE)',
        teaches: TOPICS.map((t) => t.zh),
        inLanguage: ['zh-HK', 'en-HK'],
        isAccessibleForFree: true,
        audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        isFamilyFriendly: true,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_ORIGIN}/cantonese#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DSE Level Up', item: SITE_ORIGIN },
          { '@type': 'ListItem', position: 2, name: '新來港・香港日常廣東話', alternateName: 'Everyday Cantonese for newcomers' }, // i18n-exempt: JSON-LD 中文名，alternateName 係英文名
        ],
      },
    ],
  }

  return (
    <>
 <JsonLd data={jsonLd} />
 <CantoneseView topics={TOPICS} />
 </>
  )
}
