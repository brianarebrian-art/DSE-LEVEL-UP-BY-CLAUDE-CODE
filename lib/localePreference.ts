import type { Locale } from './dictionary'

/** 學生介面語言。與主題鍵 `dse-theme` 分開，切換語言不會改主題。 */
export const LOCALE_STORAGE_KEY = 'dse_locale'

/** 只有學生明確儲存的 `zh` / `en` 算已選擇。其他值（包括空字串）當作未選擇。 */
export function parseStoredLocale(raw: string | null | undefined): Locale | null {
  return raw === 'zh' || raw === 'en' ? raw : null
}

/** 新訪客預設使用繁體中文，符合香港 DSE 學生的主要使用情境。 */
export function defaultLocale(): Locale {
  return 'zh'
}

/** 學生曾明確選擇的介面語言優先；新訪客預設使用繁體中文。 */
export function resolveLocale(stored: string | null | undefined): Locale {
  return parseStoredLocale(stored) ?? defaultLocale()
}

/**
 * 介面字串後備。英文缺漏或只有空白時回落到中文；中文亦空白時才用英文。
 * 兩邊都沒有可見文字時才回傳空字串。
 */
export function tr(zh: string, en: string | null | undefined, locale: Locale): string {
  const zhText = zh ?? ''
  const enText = en ?? ''
  if (locale === 'en' && enText.trim() !== '') return enText
  if (zhText.trim() !== '') return zhText
  return enText
}

/** 只在學生主動切換之後朗讀。首次繪製及掛載時套用已儲存語言都不呼叫。 */
export function interfaceLanguageAnnouncement(locale: Locale): string {
  return locale === 'en' ? 'Interface language: English' : '介面語言：中文'
}

/** HKDSE 僅設中文試卷之科目（3 科）。 */
export const CHINESE_ONLY_PAPER_SUBJECTS = new Set([
  'chinese',
  'chinese-history',
  'chinese-literature',
])

/** HKDSE 僅設英文試卷之科目（2 科）。 */
export const ENGLISH_PAPER_SUBJECTS = new Set(['english', 'english-literature'])

/** HKDSE 設有中文版及英文版獨立試卷之科目（20 科，題庫必須齊備雙語）。 */
export const BILINGUAL_PAPER_SUBJECTS = new Set([
  'bafs',
  'biology',
  'chemistry',
  'csd',
  'design-tech',
  'economics',
  'ethics-religious',
  'geography',
  'health-management',
  'history',
  'ict',
  'm1',
  'm2',
  'math',
  'music',
  'pe',
  'physics',
  'technology-living',
  'ths',
  'visual-arts',
])

export function isChineseOnlyPaperSubject(subjectId: string | null | undefined): boolean {
  return !!subjectId && CHINESE_ONLY_PAPER_SUBJECTS.has(subjectId)
}

export function isEnglishPaperSubject(subjectId: string | null | undefined): boolean {
  return !!subjectId && ENGLISH_PAPER_SUBJECTS.has(subjectId)
}

export function hasBilingualDsePaper(subjectId: string | null | undefined): boolean {
  return !!subjectId && BILINGUAL_PAPER_SUBJECTS.has(subjectId)
}

/**
 * 題幹、選項、解析跟考卷，不跟介面語言。
 * 英文卷用英文欄（沒有英文欄時才用原文）；其他卷一律用原文。
 */
export function paperText(
  subjectId: string | null | undefined,
  source: string | null | undefined,
  english: string | null | undefined,
): string {
  const zh = source ?? ''
  const en = english ?? ''
  if (isEnglishPaperSubject(subjectId) && en.trim() !== '') return en
  return zh
}

/** 練習頁依學生選擇顯示翻譯；英文卷在中文介面下仍保留英文原題。 */
export function practiceText(
  subjectId: string | null | undefined,
  source: string | null | undefined,
  english: string | null | undefined,
  locale: Locale,
): string {
  if (isChineseOnlyPaperSubject(subjectId)) return source ?? ''
  if (isEnglishPaperSubject(subjectId)) return paperText(subjectId, source, english)
  const en = english ?? ''
  if (locale === 'en' && en.trim() !== '') return en
  return paperText(subjectId, source, english)
}

function isUnder(pathname: string, root: string): boolean {
  return pathname === root || pathname.startsWith(`${root}/`)
}

/** 創辦人指揮台與管理頁維持中文，不放學生語言按鈕。 */
export function showsStudentLanguageControl(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  if (isUnder(pathname, '/admin')) return false
  if (isUnder(pathname, '/founder')) return false
  if (isUnder(pathname, '/research')) return false
  return true
}

/**
 * 練習頁用 100dvh 直欄。語言按鈕疊在頂欄留白，不再把整頁往下推。
 * 其他沉浸頁沒有這條直欄，用 main 的上內距避開按鈕。
 */
export function immersiveLanguageOffset(pathname: string | null | undefined): boolean {
  if (!showsStudentLanguageControl(pathname)) return false
  if (!pathname) return false
  if (isUnder(pathname, '/practice')) return false
  return isUnder(pathname, '/relax') || isUnder(pathname, '/paper-warrior') || isUnder(pathname, '/answer-sheet')
}
