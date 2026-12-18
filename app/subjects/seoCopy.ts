import { subjectNotesDescription, subjectPracticeDescription } from '@/lib/dynamicSeoDescriptions'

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

export function notesDescription(name: string): string {
  return subjectNotesDescription(name)
}

// 創辦人 2026-12-12 確認嘅指定頁 SEO override（增長組草稿，對準查詢詞）。
// 2026-12-16 P3：description 同步精簡至 65–80 字元，聲稱不變。
// 只影響列明嗰頁，其他科目照用上面 template。
export const SUBJECT_METADATA_OVERRIDES: Record<string, { title: string; description: string }> = {
  math: {
    title: 'HKDSE 數學科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 數學必修部分按課題練習：揀課題做原創題，睇解析學方法，錯題可以收藏再練。基本功能免費，冇廣告，非考評局試題。',
  },
  english: {
    title: 'HKDSE 英國語文科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 英國語文按課題練習：閱讀、寫作同文法原創題，作答語言係英文。基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
  },
  chinese: {
    title: 'HKDSE 中國語文科目練習 | 指定文言按篇練習 | DSE Level Up',
    description: 'HKDSE 中國語文按課題練習，十二篇指定文言可以逐篇練。原創題目，基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
  },
  chemistry: {
    title: 'HKDSE 化學科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 化學按課題練習：中英兩版原創題，睇解析掌握概念同計算邏輯。基本功能免費，冇廣告，非考評局試題，只供溫習參考。',
  },
  'ethics-religious': {
    title: 'HKDSE 倫理與宗教科目練習 | 按課題練習 | DSE Level Up',
    description: 'HKDSE 倫理與宗教科目練習：按課題做書寫題，並以選擇題溫習概念。2027 年此科考卷沒有選擇題，題目並非考評局官方試題，只供溫習參考。',
  },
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
      a: en ? 'Basic practice is free with no ads. Without signing in you can do one set of 10 questions first; sign in (free) to keep practising without limit and sync progress across devices.' : '基本練習免費、冇廣告。未登入可以先做一節 10 題；登入（免費）之後無限練習，仲可以跨裝置同步進度。',
    },
  ]
}
