import {
  subjectComingSoonDescriptionEn,
  subjectNotesDescription,
  subjectPracticeDescription,
  subjectPracticeDescriptionEn,
} from '@/lib/dynamicSeoDescriptions'
import { completeSeoMetadata } from '@/lib/seo'
import type { SubjectMeta } from '@/data/subjects'
import type { Locale } from '@/lib/dictionary'

// 2026-12-16 P3 SEO：中文 description 65–80 字元、HKDSE 關鍵字前置、
// 唔寫題數（cached metadata 數字會過時）。模板正本喺
// lib/dynamicSeoDescriptions.ts，呢度只做科目頁入口。
export function subjectDescription(name: string, comingSoon = false): string {
  if (comingSoon) {
    const description = `HKDSE ${name}科目練習暫未開放：本頁先說明課題範圍，開放後會在此公佈。現時本站未有此科練習題，請勿當作已提供。`
    return Array.from(description).length < 65
      ? `${description}只供溫習參考。請配合課本溫習。`
      : description
  }
  return subjectPracticeDescription(name)
}

// 英文版 metadata（伺服器語言係英文嗰陣用）：聲稱同中文版同步，140–160 字元。
export function subjectDescriptionEn(nameEn: string, comingSoon = false): string {
  return comingSoon
    ? subjectComingSoonDescriptionEn(nameEn)
    : subjectPracticeDescriptionEn(nameEn)
}

export function notesDescription(name: string): string {
  return subjectNotesDescription(name)
}

// 創辦人 2026-12-12 確認嘅指定頁 SEO override（增長組草稿，對準查詢詞）。
// 2026-12-16 P3：description 同步精簡至 65–80 字元，聲稱不變。
// 只影響列明嗰頁，其他科目照用上面 template。
export const SUBJECT_METADATA_OVERRIDES: Record<string, { title: string; description: string; titleEn: string; descriptionEn: string }> = {
  math: {
    title: 'HKDSE 數學科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 數學（必修部分）按課題練習：揀課題做原創題，睇解析學方法，錯題收藏再練。基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
    titleEn: 'HKDSE Mathematics practice | Practice by topic | DSE Level Up',
    descriptionEn: 'HKDSE Mathematics (Compulsory) practice by topic: original questions, explanations and mistake review. Core features free, no ads; not HKEAA papers.',
  },
  english: {
    title: 'HKDSE 英國語文科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 英國語文按課題練習：閱讀、寫作同文法原創題，作答語言係英文，睇解析學方法。基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
    titleEn: 'HKDSE English Language practice | Practice by topic | DSE Level Up',
    descriptionEn: 'HKDSE English Language practice by topic: original reading, writing and grammar questions, answered in English. Core features free, no ads. For revision only.',
  },
  chinese: {
    title: 'HKDSE 中國語文科目練習 | 指定文言按篇練習 | DSE Level Up',
    description: 'HKDSE 中國語文按課題練習，十二篇指定文言可以逐篇練，睇解析掌握答題方法。原創題目，基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
    titleEn: 'HKDSE Chinese Language practice | Set texts by passage | DSE Level Up',
    descriptionEn: 'HKDSE Chinese Language practice by topic, including the twelve set classical texts. Original questions; core features free, no ads. For revision only.',
  },
  chemistry: {
    title: 'HKDSE 化學科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 化學按課題練習：中英兩版原創題，睇解析掌握概念同計算邏輯，錯題收藏再練。基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
    titleEn: 'HKDSE Chemistry practice | Practice by topic | DSE Level Up',
    descriptionEn: 'HKDSE Chemistry practice by topic in Chinese and English: original questions, explanations and mistake review. Core features free, no ads. For revision only.',
  },
  'ethics-religious': {
    title: 'HKDSE 倫理與宗教科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 倫理與宗教科目練習：按課題做書寫題，並以選擇題溫習概念。2027 年此科考卷沒有選擇題，題目並非考評局官方試題，只供溫習參考。',
    titleEn: 'HKDSE Ethics & Religious Studies practice | Practice by topic | DSE Level Up',
    descriptionEn: 'HKDSE Ethics & Religious Studies practice by topic: written questions and concept checks. The 2027 paper has no multiple choice; not HKEAA papers.',
  },
}


// Metadata 按伺服器語言出中／英版（同 /subjects 總覽、/about 一致）。
// 純函數放喺呢度，唔放 page.tsx：Next page 檔只准 export 規定名，
// 多 export 會喺 build type check 判錯。generateMetadata 讀 cookies，
// 測試喺 request scope 之外直接驗呢個函數嘅中英兩版。
export function subjectPageMetadata(meta: SubjectMeta, locale: Locale) {
  const en = locale === 'en'
  const override = SUBJECT_METADATA_OVERRIDES[meta.id]
  const comingSoon = meta.status === 'coming-soon'
  return completeSeoMetadata({
    title: en
      ? override?.titleEn ?? `HKDSE ${meta.nameEn} practice | DSE Level Up`
      : override?.title ?? `HKDSE ${meta.name}科目練習 | DSE Level Up`,
    description: en
      ? override?.descriptionEn ?? subjectDescriptionEn(meta.nameEn, comingSoon)
      : override?.description ?? subjectDescription(meta.name, comingSoon),
    openGraph: { type: 'article' },
  }, `/subjects/${meta.id}`, locale)
}

export const NOTES_METADATA_OVERRIDES: Record<string, { title: string; description: string }> = {
  pe: {
    title: 'HKDSE 體育筆記 | DSE PE Notes，可列印 PDF | DSE Level Up',
    description: 'HKDSE 體育科筆記：按課題整理核心概念、必記要點、考試技巧與常見陷阱，可免費閱讀、列印或儲存 PDF，再做相關科目練習。只供溫習參考。',
  },
}

export function subjectGeneralFaq(en: boolean) {
  return [
    {
      q: en ? 'Are these HKDSE past-paper questions?' : '題目係咪 DSE 歷屆試題？',
      a: en ? 'No. These are original rewritten practice questions, not official HKEAA past papers. Use them alongside textbooks and teacher guidance.' : '唔係。呢啲係原創改寫練習題，並非考評局官方歷屆試題，請配合課本同教師指引使用。',
    },
    {
      q: en ? 'Is it free? Do I need an account?' : '使唔使錢？要唔要登入？',
      a: en ? 'Basic practice is free with no ads. Without signing in you can do one set of 10 questions first; sign in (free) for unlimited practice; progress syncs across devices only after you sign in and agree, and mood records are never uploaded.' : '基本練習免費、冇廣告。未登入可以先做一節 10 題；登入（免費）之後無限練習；登入並同意後先跨裝置同步進度，情緒記錄唔上雲。',
    },
  ]
}
