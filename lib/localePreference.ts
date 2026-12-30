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
 * 作答語言例外（考評局《2027 年香港中學文憑考試考試規則》第 2.2 段，
 * 加 2027 報考須知第 6 段）。只記 5 個 subject id，例外句跟標籤一齊顯示。
 */
export const ANSWER_LANGUAGE_EXCEPTIONS: Record<string, { zh: string; en: string }> = {
  math: {
    zh: '數學必修同延伸部分須用同一語言版本。',
    en: 'Mathematics compulsory and extended parts must use the same language version.',
  },
  m1: {
    zh: '數學必修同延伸部分須用同一語言版本。',
    en: 'Mathematics compulsory and extended parts must use the same language version.',
  },
  m2: {
    zh: '數學必修同延伸部分須用同一語言版本。',
    en: 'Mathematics compulsory and extended parts must use the same language version.',
  },
  music: {
    zh: '音樂所有卷別須用同一語言。',
    en: 'All Music papers must use the same language.',
  },
  'ethics-religious': {
    zh: '2027 年卷二單元一佛教只設中文版。',
    en: 'In 2027, Paper 2 Unit 1 (Buddhism) is offered in Chinese only.',
  },
}

/**
 * 作答語言標籤句，科目頁同列印頁共用同一函數同一文字。
 * 分類由上面三個 Set 決定；介面語言跟學生選擇，唔跟卷面語言。
 * 未知 subject id 回傳空字串，唔猜分類。
 */
export function answerLanguageLabel(
  subjectId: string | null | undefined,
  locale: Locale,
): string {
  if (!subjectId) return ''
  let base: string
  if (isChineseOnlyPaperSubject(subjectId)) {
    base =
      locale === 'en'
        ? 'This subject is examined in Chinese only, so its questions stay in Chinese; the interface around them follows your language choice.'
        : '本科只設中文試卷，題目以中文作答；介面語言跟你嘅選擇。'
  } else if (isEnglishPaperSubject(subjectId)) {
    base =
      locale === 'en'
        ? 'This subject is examined in English only, so its questions stay in English; the interface around them follows your language choice.'
        : '本科只設英文試卷，題目以英文作答；介面語言跟你嘅選擇。'
  } else if (hasBilingualDsePaper(subjectId)) {
    base =
      locale === 'en'
        ? 'This subject offers Chinese and English paper versions; you choose one language version when you enter.'
        : '本科設中文版同英文版試卷，報考時揀一種語言版本。'
  } else {
    return ''
  }
  const exception = ANSWER_LANGUAGE_EXCEPTIONS[subjectId]
  if (!exception) return base
  return locale === 'en' ? `${base} ${exception.en}` : `${base}${exception.zh}`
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
  if (isUnder(pathname, '/ui-subtraction')) return false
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

/**
 * 伺服器端 metadata 用嘅語言解析（2026-12-12 雙語收尾）。
 *
 * 背景：介面語言只存 localStorage（`dse_locale`），伺服器讀唔到，所以 SSR
 * metadata 一直係中文。方案係將同一個值鏡像一份去同名 cookie —— 只喺學生
 * 明確切換語言嗰陣寫（同 localStorage 一齊，見 lib/i18n.tsx writeStored），
 * 唔追蹤、唔含身份，私隱頁有披露，wipeDevice 會一齊清。
 *
 * 優先序：cookie（學生明確揀過）> Accept-Language（首次到訪嘅瀏覽器偏好）
 * > zh（預設，同而家一樣）。冇 cookie 又冇英文 Accept-Language 嘅請求
 * （包括大部分爬蟲同社交預覽抓取）攞到嘅 metadata 同改版前逐字一樣。
 *
 * 限制（要講明）：同一 URL 出兩種 metadata，搜尋引擎只會索引其中一種，
 * 呢個方案幫到「已經揀咗英文嘅學生」同英文瀏覽器嘅首次到訪，唔等於英文
 * SEO 索引。真・英文索引要 /en 路由 + hreflang（alternates.languages 指向
 * 真實存在嘅英文 URL），未有 /en 之前唔可以亂出 hreflang 指向 404。
 */
export const LOCALE_COOKIE_NAME = 'dse_locale'

/** 一年。語言偏好唔係 session 資料，過期只會令學生再揀一次。 */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** 寫 cookie 嘅字串（純函數，方便測試）。SameSite=Lax，唔加 Secure 以免本機 http 開發寫唔入。 */
export function localeCookieString(locale: Locale): string {
  return `${LOCALE_COOKIE_NAME}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`
}

/** 清走語言 cookie 嘅字串（wipeDevice 用）。 */
export function expiredLocaleCookieString(): string {
  return `${LOCALE_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`
}

/**
 * 由 Accept-Language 推斷首次到訪語言。只認「第一個有實質權重嘅語言」：
 * en 開頭 → en；zh 開頭 → zh；其他（例如 ja、fr）唔猜，返 null 交畀預設 zh，
 * 因為本站只有中英兩版，畀一個法文瀏覽器英文版唔係佢揀嘅。
 */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null
  for (const part of header.split(',')) {
    const [tag, ...params] = part.trim().split(';')
    const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
    if (q && Number.parseFloat(q.slice(2)) === 0) continue
    const lang = (tag ?? '').trim().toLowerCase()
    if (lang.startsWith('en')) return 'en'
    if (lang.startsWith('zh')) return 'zh'
    if (lang === '*') continue
    return null
  }
  return null
}

/** 伺服器端解析：cookie 明確選擇優先，其次 Accept-Language，最後預設 zh。 */
export function resolveServerLocale(
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Locale {
  return parseStoredLocale(cookieValue) ?? localeFromAcceptLanguage(acceptLanguage) ?? defaultLocale()
}
