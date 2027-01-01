'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'
import PageNav from '@/components/PageNav'
import LanguageToggle from '@/components/LanguageToggle'
import { isImmersiveRoute } from '@/lib/immersiveRoutes'
import { immersiveLanguageOffset, showsStudentLanguageControl } from '@/lib/localePreference'

// 全站外殼 —— 決定 Navbar／Footer 出唔出，同埋 <main> 要唔要留返導航列嘅位。
//
// Navbar／Footer 由 root layout（server component）render 好再當 prop 傳入嚟，
// 所以呢個 client 組件唔會令佢哋變成 client-only，亦唔會影響 SSR。
//
// `pt-16` 係為咗避開 fixed 嘅 Navbar。全屏模式冇 Navbar，就唔可以留返嗰 64px ——
// 否則頁頂會多咗一條吉位，正正就係要剷走嗰條接縫。
export default function AppShell({
  navbar,
  footer,
  children,
}: {
  navbar: React.ReactNode
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  // 入新頁返頂、返回保留位置（取捨申報）：
  // 全站 html{scroll-behavior:smooth} 令 Next 換頁時嘅 scroll-to-top 變成
  // 平滑捲動，真機上未捲完就俾半透明頂欄遮住標題，感覺似保留咗上一頁位置。
  // 前進導航（撳連結入科目頁等）喺度即時（instant）返頂，唔受 smooth 影響；
  // 返回／前進（popstate）唔掂，交返瀏覽器／Next 還原上一頁捲動位置。
  // 錨點連結（#hash）同首次載入（重新整理還原）都唔掂。
  const popNavigation = useRef(false)
  const firstPathname = useRef(true)
  useEffect(() => {
    const onPopState = () => { popNavigation.current = true }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  useEffect(() => {
    if (firstPathname.current) { firstPathname.current = false; return }
    if (popNavigation.current) { popNavigation.current = false; return }
    if (window.location.hash) return
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  const immersive = isImmersiveRoute(pathname)
  // 語言切換：一般頁面入 Navbar 頂欄（唔再 fixed 浮掣遮無障礙掣／漢堡選單）；
  // 沉浸式頁冇 Navbar，先至保留右上角固定掣。練習頁 sticky 頂欄已有 pt-14
  // 留白、其他沉浸頁用 immersiveOffset 避開，唔會遮題目（行為不變）。
  const studentLanguage = showsStudentLanguageControl(pathname)
  const immersiveOffset = pathname?.startsWith('/relax') && immersiveLanguageOffset(pathname) ? 'pt-14' : ''


  // 側欄由 lg 起出現（80px），xl 起 260px —— 見 components/Sidebar.tsx。
  // 內容區要讓返同樣闊度，否則側欄會蓋住頁面左邊。Navbar／Footer 一齊讓，
  // 唔係淨係 main：一條由側欄底下穿出嚟嘅頁尾，睇落就係排版爛咗。
  // ⚠️ 呢度【只】管 <main>。Navbar 同 Footer 各自讓位：
  //   · Navbar 係 position:fixed，對住 viewport 唔對住父層 —— 包一個有 padding
  //     嘅 div 推唔郁佢，所以佢喺自己身上出 md:left-20 xl:left-[260px]。
  //   · Footer 係靜態流內元素，喺自己身上出 padding 就得；而且沉浸式模式下
  //     佢根本唔 render，唔使再判斷一次。
  // 咁分法唔止係品味問題：包 div 會令 route-states.test.mts 嗰兩句
  // `!immersive && navbar` / `!immersive && footer` source 斷言失效，
  // 而嗰兩句守住嘅係「練習頁唔可以走返個導航列出嚟」呢個真行為。
  // 2026-09-30（LOOP 39）：側欄圖示列由 lg 提早到 md（平板），平板不再只有漢堡選單。
  const inset = immersive ? '' : 'md:pl-20 xl:pl-[260px]'

  return (
    <>
      {!immersive && <Sidebar />}
      {!immersive && navbar}
      {/* 2026-10-01（R2-11）：底欄讓位原本加喺 <main>，但頁尾喺 <main> 之後，
          捲到最底頁尾最後一行仍被底欄蓋住（360px 實測）。讓位改由 Footer 負責；
          沉浸式路由冇底欄亦冇頁尾，故 <main> 唔使讓位。 */}
      <div className="relative">
      <main
        id="main-content"
        className={immersive ? immersiveOffset : `pt-16 pb-[calc(var(--bottom-nav-h)_+_env(safe-area-inset-bottom)_+_1rem)] ${inset}`}
      >
        {immersive && studentLanguage && !pathname?.startsWith('/relax') && (
          <div className="immersive-lang-bar no-print">
            <LanguageToggle compact />
          </div>
        )}
        {children}
        {/* 前／後頁導航掛喺呢度一次，唔喺任何 page.tsx 出現 —— 一張要人記得去
            加 <PageNav> 嘅清單，遲早會漏，而漏嗰次通常就係最值錢嗰次。
            PageNav 自己查 lib/pageOrder：唔喺主瀏覽循環就 return null，
            所以全屏模式、動態詳情頁、後台都唔會出。擺喺 <main> 入面係為咗
            食返上面 `inset` 嘅側欄讓位，唔使再算多次。 */}
        <PageNav />
      </main>
      {!immersive && footer}
      {immersive && studentLanguage && pathname?.startsWith('/relax') && (
        <LanguageToggle
          compact
          className="no-print fixed right-[max(12px,env(safe-area-inset-right))] top-[max(10px,env(safe-area-inset-top))] z-[110]"
        />
      )}
      </div>
    </>
  )
}
