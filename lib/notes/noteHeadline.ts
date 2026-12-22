/**
 * 筆記頁 H1 同 JSON-LD headline 嘅唯一來源（2026-12-22 SEO smoke 修復）。
 *
 * SSR 預設中文介面：科目頁可見 H1 係「{中文科名}筆記」，課題頁可見
 * H1 係課題名加 sr-only 後綴。headline 必須同 SSR 可見 H1 逐字一致，
 * 唔可以再寫中英並列版，否則結構化資料同可見標題分叉。
 *
 * 單一語言科目跟內容語言：英文、英語文學用英文標題加
 * 「 revision notes」後綴；中文、中史、中國文學用中文。
 * 其餘科目 SSR 跟中文介面，標題同後綴都用中文。
 */

export const SINGLE_LANGUAGE_NOTES: Record<string, 'zh' | 'en'> = {
  chinese: 'zh',
  english: 'en',
  'chinese-history': 'zh',
  'chinese-literature': 'zh',
  'english-literature': 'en',
}

/** 科目筆記頁 H1／headline：「{中文科名}筆記」。 */
export function notesSubjectHeadline(nameZh: string): string {
  return `${nameZh}筆記` // i18n-exempt: SSR 可見 H1 同 JSON-LD headline 同源字串
}

/** 課題名之後嘅 sr-only 後綴，跟內容語言，唔跟介面語言。 */
export function noteTitleSuffix(contentLang: 'zh' | 'en'): string {
  return contentLang === 'en' ? ' revision notes' : '自學筆記' // i18n-exempt: sr-only 後綴，跟內容語言
}

/**
 * 課題筆記頁 SSR 可見 H1 全文（連 sr-only 後綴），同時係 JSON-LD
 * headline。英文／英語文學用 titleEn，其餘用 titleZh。
 */
export function noteTopicHeadline(
  subjectId: string,
  titleZh: string,
  titleEn: string,
): string {
  const contentLang = SINGLE_LANGUAGE_NOTES[subjectId] ?? 'zh'
  const title = contentLang === 'en' ? titleEn || titleZh : titleZh || titleEn
  return title + noteTitleSuffix(contentLang)
}
