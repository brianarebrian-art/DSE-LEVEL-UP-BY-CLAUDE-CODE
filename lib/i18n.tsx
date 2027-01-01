'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { dictionary, type Dictionary, type Locale } from './dictionary'
import { markSyncExtraChanged, CLOUD_EXTRA_EVENT } from './syncMark'
import {
  interfaceLanguageAnnouncement,
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  localeCookieString,
  resolveLocale,
} from './localePreference'

export {
  defaultLocale,
  interfaceLanguageAnnouncement,
  immersiveLanguageOffset,
  LOCALE_STORAGE_KEY,
  parseStoredLocale,
  resolveLocale,
  isEnglishPaperSubject,
  paperText,
  showsStudentLanguageControl,
  tr,
} from './localePreference'

interface LanguageContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggle: () => void
  t: Dictionary
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

// Client-only language state, persisted in localStorage. The whole UI switches
// 中/EN via React context — no i18n routing/middleware, so every page stays a
// static CDN asset ($0 at any traffic).
/** 介面語言 → <html lang> 嘅值。同 app/layout.tsx 伺服器端嘅預設（zh-HK）一致。 */
export function htmlLang(locale: Locale): string {
  return locale === 'en' ? 'en' : 'zh-HK'
}

function readStoredRaw(): string | null {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (stored) return stored
  } catch {
    // 私密模式讀唔到 localStorage，跌落去讀 cookie。
  }
  // localStorage 空（清過、換瀏覽器設定）但 cookie 仲喺：用返學生揀過嘅語言，
  // 唔好因為儲存層唔同就彈返中文。只讀唔寫 —— 掛載唔可以自己製造偏好。
  try {
    const match = document.cookie
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${LOCALE_COOKIE_NAME}=`))
    return match ? match.slice(LOCALE_COOKIE_NAME.length + 1) : null
  } catch {
    return null
  }
}

function writeStored(next: Locale) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, next)
    markSyncExtraChanged(LOCALE_STORAGE_KEY)
  } catch {
    // 私密模式寫不入。這次瀏覽仍然切換，不假裝已經記住。
  }
  // 鏡像一份去 cookie，畀伺服器 generateMetadata 讀（分頁標題／社交預覽
  // 跟返學生揀嘅語言）。同 localStorage 同一個值、同一刻寫，唔係追蹤：
  // 私隱頁有披露，wipeDevice 會一齊清。寫唔入（私密模式）就照舊，
  // metadata 跌返中文預設，唔影響介面切換本身。
  try {
    document.cookie = localeCookieString(next)
  } catch {
    // 同上，唔假裝記得住。
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Start in the Hong Kong audience's primary language so server and first client render match.
  const [locale, setLocaleState] = useState<Locale>('zh')
  const [announcement, setAnnouncement] = useState('')
  const userActed = useRef(false)

  useEffect(() => {
    // Do not persist a default. Only a student's explicit language choice is saved.
    setLocaleState(resolveLocale(readStoredRaw()))
    // 雲端合併寫入新語言（另一部機改咗）即時跟，唔使 reload。
    const onCloud = () => {
      const next = resolveLocale(readStoredRaw())
      setLocaleState(next)
      try { document.cookie = localeCookieString(next) } catch { /* ignore */ }
    }
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [])

  // <html lang> 一定要跟住介面語言轉（WCAG 3.1.1，A 級）。
  // app/layout.tsx 伺服器端寫死 lang="zh-HK"（靜態頁冇得知學生揀咗乜），
  // 2026-09-25 之前切咗英文之後佢一直停喺 zh-HK —— 讀屏軟件會用廣東話聲線
  // 讀英文，非華語考生同用讀屏嘅 SEN 學生聽到嘅係一堆錯音。
  useEffect(() => {
    document.documentElement.lang = htmlLang(locale)
  }, [locale])

  // 文件標題跟介面語言（2026-12-12 雙語審計）：SSR metadata 係中文
  // SEO 標題，唔跟 client locale；切換英文後瀏覽器分頁標題仍然中文，
  // 睇唔明中文嘅學生分唔出邊頁。呢度按路徑換上英文標題，中文模式
  // 還原 server 標題。未知路徑（科目／筆記課題等）用通用英文標題，
  // 唔留中文殘留；SEO 抓取嘅仍係 server metadata，唔受影響。
  useEffect(() => {
    const TITLES_EN: Record<string, string> = {
      '/': 'DSE Level Up | DSE revision platform | Master the logic, not memorised answers',
      '/subjects': 'Subjects | DSE Level Up',
      '/practice': 'DSE practice | DSE Level Up',
      '/result': 'Practice result | DSE Level Up',
      '/dashboard': 'My progress | DSE Level Up',
      '/bookmarks': 'Saved questions | DSE Level Up',
      '/account': 'Account | DSE Level Up',
      '/notes': 'Subject revision notes | DSE Level Up',
      '/paper-warrior': 'Printable practice papers | DSE Level Up',
      '/answer-sheet': 'Paper answer sheet | DSE Level Up',
      '/relax': 'Breathing space | DSE Level Up',
      '/about': 'About & method | DSE Level Up',
      '/privacy': 'Privacy policy | DSE Level Up',
      '/terms': 'Terms of use | DSE Level Up',
      '/transparency': 'Trust & transparency | DSE Level Up',
      '/feedback': 'Feedback | DSE Level Up',
      '/reading': 'English reading practice | DSE Level Up',
      '/writing': 'English writing self-assessment | DSE Level Up',
      '/source-lab': 'Source Lab | DSE Level Up',
      '/cantonese': 'Everyday Cantonese for newcomers | DSE Level Up',
      '/cantonese/learn': 'How to learn Cantonese | DSE Level Up',
      '/sign-in': 'Sign in | DSE Level Up',
      '/sign-up': 'Create account | DSE Level Up',
      '/exam-day': 'Exam-day planner | DSE Level Up',
      '/capsule': 'Time capsule | DSE Level Up',
      '/waiting': 'Before results day | DSE Level Up',
      '/logic-log': 'Revision footprint | DSE Level Up',
      '/concept-net': 'Concept map | DSE Level Up',
      '/dse-maths': 'DSE Maths revision | DSE Level Up',
      '/dse-maths/quadratic-equations': 'Quadratic equations | DSE Level Up',
      '/dse-maths/question-types/quadratic-discriminant': 'The discriminant | DSE Level Up',
      '/dse-physics/motion-equations': 'Equations of motion | DSE Level Up',
      '/dse-english': 'DSE English revision | DSE Level Up',
      '/dse-english/writing-format': 'Writing formats | DSE Level Up',
    }
    const apply = () => {
      if (locale === 'en') {
        const wanted = TITLES_EN[window.location.pathname] ?? 'DSE Level Up'
        if (document.title !== wanted) document.title = wanted
      }
    }
    apply()
    // Next.js 客戶端導航會重設標題為新頁 server metadata；短暫觀察
    // <title> 變化再套用，唔長期監聽。
    const titleEl = document.querySelector('title')
    if (!titleEl || locale !== 'en') return
    const observer = new MutationObserver(apply)
    observer.observe(titleEl, { childList: true })
    const stop = window.setTimeout(() => observer.disconnect(), 3000)
    return () => {
      observer.disconnect()
      window.clearTimeout(stop)
    }
  }, [locale])

  useEffect(() => {
    if (!userActed.current) return
    setAnnouncement(interfaceLanguageAnnouncement(locale))
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    userActed.current = true
    setLocaleState(next)
    writeStored(next)
  }, [])

  const toggle = useCallback(() => {
    userActed.current = true
    setLocaleState((prev) => {
      const next = prev === 'zh' ? 'en' : 'zh'
      writeStored(next)
      return next
    })
  }, [])

  return (
    <LanguageContext.Provider value={{ locale, setLocale, toggle, t: dictionary[locale] }}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLocale(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLocale must be used within a LanguageProvider')
  return ctx
}

// Convenience hook for components that only need the translated strings.
export function useT(): Dictionary {
  return useLocale().t
}
