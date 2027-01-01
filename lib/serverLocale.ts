import { cookies, headers } from 'next/headers'
import type { Locale } from './dictionary'
import { LOCALE_COOKIE_NAME, resolveServerLocale } from './localePreference'

/**
 * 伺服器端介面語言 —— 只畀 generateMetadata 同根 layout 嘅 <html lang> 用。
 *
 * 讀 cookie（學生明確切換時由 lib/i18n.tsx 鏡像寫入）同 Accept-Language，
 * 解析規則同限制見 lib/localePreference.ts resolveServerLocale 檔頭。
 *
 * ⚠️ 唔好用呢個值去 render 頁面正文：正文語言由 client context 話事
 * （localStorage），SSR 正文仍然係中文，hydration 後先切。metadata 同
 * <html lang> 係唯一例外 —— 佢哋喺 client 切換之前就要啱（分頁標題、
 * 社交預覽、讀屏第一句）。正文如果跟 server locale 出英文，會同 client
 * 首次 render（zh）唔一致，hydration 會報錯兼閃爍。
 *
 * 讀 cookies()/headers() 令路由變 dynamic —— 根 layout 本來已經讀
 * headers() 攞 CSP nonce（每請求 render），所以唔係新增成本；但未改嘅
 * 頁面如果之後逐頁加 generateMetadata，要知佢哋唔再係靜態預建。
 */
export async function getServerLocale(): Promise<Locale> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()])
  return resolveServerLocale(
    cookieStore.get(LOCALE_COOKIE_NAME)?.value,
    headerStore.get('accept-language'),
  )
}
