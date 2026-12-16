import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { headers } from 'next/headers'
import { Noto_Sans_TC, Noto_Serif_TC } from 'next/font/google'
import './globals.css'
// KaTeX CSS 唔放根 layout —— 首頁／筆記等唔用數式嘅頁唔應多載 ~24KB。
// 改由 components/MathText.tsx 按需引入（練習／題卡頁）。
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import AppShell from '@/components/AppShell'
import Providers from '@/components/Providers'
import BottomNav from '@/components/BottomNav'
import GlobalA11y from '@/components/GlobalA11y'
import PrivacyConsentGate from '@/components/PrivacyConsentGate'
// D14（2026-12-16）：閱讀設定面板＋閱讀尺延遲載入，唔入初始 JS（LazyA11yChrome）。
import LazyA11yChrome from '@/components/LazyA11yChrome'
import { serializeJsonLd } from '@/lib/structuredData'
import { getServerLocale } from '@/lib/serverLocale'
import { SpeedInsights } from '@vercel/speed-insights/next'

// Morandi System：全站 Noto Sans TC（中英一體）。next/font 自行託管。
const noto = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto',
  display: 'swap',
})

// Design pass 2026-12-13: exactly two families site-wide.
// Body/UI = Noto Sans TC. Display titles = Noto Serif TC (700/900).
// (OpenDyslexic remains an opt-in accessibility exception only.)
const notoSerif = Noto_Serif_TC({
  subsets: ['latin'],
  weight: ['700', '900'],
  variable: '--font-display',
  display: 'swap',
  preload: false,
})

// 部署網域：www.dselevelup.com（2026-10-08 起；2026-10-09 創辦人回覆 58a 改用）。單一來源在 lib/site.ts。
// 2026-08-14：原本此處與 app/sitemap.ts 各有一份字面值，靠註釋提醒「三處必須一致」。
// 紙筆戰士把對答案網址印上實體試卷後，寫錯即無法補救，故改為單一來源匯入。
// （public/robots.txt 為靜態檔，無法匯入，由 lib/__tests__/site-origin.test.mts 核對。）
import { SITE_ORIGIN as SITE_URL, OFFICIAL_SOCIAL } from '@/lib/site'

// Cached metadata deliberately omits volatile question-bank inventory.

// 首頁及搜尋結果顯示的標題。創辦人 2026-10-09 指示改為三段，加入「DSE 溫習平台」。
// Homepage route metadata is defined in app/page.tsx; this is the layout fallback.
const SITE_TITLE = 'DSE Level Up | DSE 溫習平台 | 選擇題練判斷' // i18n-exempt: 中文 SEO <title>（創辦人定版，測試鎖定）
const SITE_TITLE_EN = 'DSE Level Up | DSE revision platform | Master the logic, not memorised answers'

// 2026-12-12 雙語收尾：metadata 改 generateMetadata，按伺服器語言出中／英版
// （cookie 明確選擇 > Accept-Language > zh，見 lib/serverLocale.ts）。
// 中文版同改版前逐字一樣（標題、description 長度、keywords 全部不變），
// 2026-12-16 P3：中文 65–80 字元、英文 140–160 字元。限制：同一 URL 兩種 metadata，
// 搜尋引擎只索引一種；社交預覽抓取冇 cookie、Accept-Language 唔定，
// 多數仍然攞中文版 —— 英文索引要等 /en 路由 + hreflang，唔好喺度扮做到。
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const en = locale === 'en'
  const title = en ? SITE_TITLE_EN : SITE_TITLE
  return {
  // metadataBase 是 OG／canonical 相對路徑解析的基準；缺少它時 Next.js 會在建置期
  // 發出警告，且 og:image 會輸出成相對路徑，大部分社交平台抓不到。
  metadataBase: new URL(SITE_URL),
  title,
  description: en
    ? 'HKDSE subject practice platform: original rewritten questions, subject notes and printable papers by topic. Core features free, no ads; not the HKEAA.'
    : 'HKDSE 文憑試科目練習平台：原創改寫題目、學科筆記與列印練習卷，按課題掌握解題邏輯。基本功能免費、無廣告，並非考評局官方網站。', // i18n-exempt: 中文 SEO meta description（英文版喺上面三元）
  // 刻意不設 `title.template` —— 各子頁（/subjects、/notes/[subject] 等）已自行
  // 於標題末尾附上「| DSE Level Up」，加 template 會變成重複兩次。
  applicationName: 'DSE Level Up',
  keywords: en
    ? ['DSE', 'HKDSE', 'Hong Kong Diploma of Secondary Education', 'DSE practice questions', 'original practice questions', 'revision', 'free DSE revision', 'HKDSE subject practice']
    : ['DSE', 'HKDSE', '文憑試', 'DSE 練習題', '原創練習題', '溫習', '免費補習', 'DSE 練習', '文憑試科目練習'], // i18n-exempt: 中文 SEO keywords（英文版喺上面三元）
  authors: [{ name: 'DSE Level Up' }],
  creator: 'DSE Level Up',
  publisher: 'DSE Level Up',
  // 【刻意不在根 layout 設 alternates.canonical】
  // 根 layout 的 metadata 會被【全站每一頁】繼承。曾設為 `{ canonical: '/' }`，
  // 結果 25 個科目頁、/subjects、/methodology、/practice 等全部向搜尋引擎宣告
  // 「本頁是首頁的複製品」，等同要求不要收錄自己（實測 curl 每頁均輸出
  // `<link rel="canonical" href="…vercel.app">`）。
  // 需要 canonical 的頁面各自於 page.tsx 宣告；未宣告者由搜尋引擎以該 URL 自身
  // 為準，此即正確預設。
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: 'DSE Level Up',
    locale: en ? 'en_HK' : 'zh_HK',
    alternateLocale: [en ? 'zh_HK' : 'en_HK'],
    url: SITE_URL,
    title,
    description: en
      ? 'Free DSE practice platform with independently rewritten questions. Multiple-choice trains judgement, not whole-paper mastery.'
      : '免費 DSE 練習平台，提供獨立改寫試題。選擇題只練判斷，唔等於成卷掌握。', // i18n-exempt: 中文 SEO OG description（英文版喺上面三元）
    // 刻意不在此宣告 images —— `app/opengraph-image.tsx` 屬 Next.js 檔案約定，
    // 建置時會自動注入 og:image / twitter:image（連 width／height／type）。
    // 兩邊都寫會產生重複標籤。
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: en
      ? 'Free DSE practice platform with independently rewritten questions.'
      : '免費 DSE 練習平台，提供獨立改寫試題。', // i18n-exempt: 中文 SEO Twitter description（英文版喺上面三元）
  },
  }
}

// 知識圖譜（JSON-LD）。全部以英文撰寫 —— 此段並非使用者可見文案，而是給搜尋引擎
// 與答案引擎讀的結構化資料，英文可獲最廣泛的解析支援。
//
// 誠實紅線：`description` 只寫查證得到的事實，且明文載明與 HKEAA 無從屬關係
// —— 與頁尾免責聲明、/llms.txt 三處一致。
//
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'DSE Level Up',
      description: 'An independent HKDSE practice platform for Hong Kong secondary students. Core features are free with no ads; printable practice papers are paid.',
      inLanguage: ['zh-HK', 'en-HK'],
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'DSE Level Up',
      url: SITE_URL,
      email: 'dselevelup@gmail.com',
      // 2026-10-09 (founders' reply 61a): the logo is the 512px PNG app icon, a format search
      // engines accept for an organisation logo. sameAs lists only the accounts the site itself
      // links in the footer and on /about (OFFICIAL_SOCIAL), so the two never disagree.
      logo: `${SITE_URL}/icons/owl-512.png`,
      sameAs: OFFICIAL_SOCIAL.map((s) => s.href),
      description:
        'An independent educational platform. Core features are free with no ads; printable practice papers are paid. Not affiliated with, authorised by, or endorsed by the Hong Kong Examinations and Assessment Authority (HKEAA).',
    },
    {
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#application`,
      name: 'DSE Level Up',
      url: SITE_URL,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web browser',
      inLanguage: ['zh-HK', 'en-HK'],
      isAccessibleForFree: true,
      offers: [
        { '@type': 'Offer', name: 'Core practice features', price: '0', priceCurrency: 'HKD' },
        { '@type': 'Offer', name: 'Printable practice paper (single)', price: '12', priceCurrency: 'HKD' },
        { '@type': 'Offer', name: 'Printable practice papers (pack of 10)', price: '79', priceCurrency: 'HKD' },
        { '@type': 'Offer', name: 'Christmas 2026 printable pack of 10 (one per account)', price: '59', priceCurrency: 'HKD', priceValidUntil: '2026-12-28', availability: 'https://schema.org/InStock' },
        { '@type': 'Offer', name: 'Printable practice paper free trial (one per account)', price: '0', priceCurrency: 'HKD' },
      ],
      audience: { '@type': 'EducationalAudience', educationalRole: 'student' },
      description:
        'HKDSE revision platform with independently rewritten questions. Core features are free with no ads; printable practice papers are paid (single HK$12, pack of 10 HK$79, one free trial paper). Questions are original rewrites, not reproductions of HKEAA past papers.',
    },
  ],
}

// FIX: [B8] viewport-fit=cover — 冇佢 iOS 嘅 env(safe-area-inset-*) 恆等於 0，
// 左下／右下懸浮掣嘅 safe-area 位移唔會生效（iPhone Home Indicator 遮擋）
export const viewport: Viewport = {
  viewportFit: 'cover',
}

// 香港學生為主：函數同靜態資源優先喺 hkg1，降低 TTFB。
export const preferredRegion = ['hkg1']

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // CSP nonce for this request (proxy.ts, lib/csp.ts; audit #7, A7-4 B). Reading the request
  // headers also makes every route render per request, which a nonce requires: a prebuilt
  // page would carry no nonce, and the browser would block all of its scripts.
  const nonce = (await headers()).get('x-nonce') ?? undefined
  // <html lang> 跟伺服器語言（cookie/Accept-Language）：揀咗英文嘅學生
  // 首次繪製就係 en，讀屏唔使等 client effect 先轉聲線；client 之後
  // 仍然會按 localStorage 校正（lib/i18n.tsx），兩邊不一致時以 client 為準。
  const serverLocale = await getServerLocale()
  return (
    // suppressHydrationWarning：下方防閃爍腳本會喺 React 水合之前改 data-theme，
    // 伺服器輸出與首次客戶端 render 因此必然不同，此屬預期行為。
    <html lang={serverLocale === 'en' ? 'en' : 'zh-HK'} className={`h-full ${noto.variable} ${notoSerif.variable}`} suppressHydrationWarning>
 <body className={`${noto.className} min-h-screen bg-surface text-ink`}>
        {/* Vercel Web Analytics（創辦人 2026-10-02 決定）。用 Vercel 提供的同源 script，
            唔加套件（憲章 §1 第 5 點）；冇 cookie，只計整體瀏覽量。只喺 Vercel 正式部署載入，
            本機及預覽版唔載。私隱頁「啲資料去咗邊」有對應說明。 */}
        {process.env.VERCEL_ENV === 'production' && (
          <Script src="/_vercel/insights/script.js" strategy="afterInteractive" nonce={nonce} />
        )}
        {/* Vercel Speed Insights：測量真實用戶的頁面載入速度（Web Vitals）。
            只喺正式部署環境載入，本機及預覽版唔載。 */}
        {process.env.VERCEL_ENV === 'production' && <SpeedInsights />}
        {/* 防閃爍：必須喺任何內容繪製之前決定主題，否則深色用戶會見到一下白閃。
            內容與 lib/theme.ts 同一條日出方程 —— 呢度係鏡像副本，因為 inline
            script 用唔到 import。兩者若有偏差，ThemeProvider 會喺 mount 後以
            lib/theme.ts 為準覆寫，最多差一格畫面，唔會停留喺錯誤狀態。 */}
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k='dse-theme',p=localStorage.getItem(k);if(p!=='light'&&p!=='cyber'&&p!=='auto')p='auto';var t=p;if(p==='auto'){var o=new Date(),hk=new Date(o.getTime()+(480+o.getTimezoneOffset())*6e4),s=Date.UTC(hk.getUTCFullYear(),0,0),n=Math.floor((hk.getTime()-s)/864e5),R=Math.PI/180,d=-23.44*Math.cos(R*(360/365)*(n+10)),b=R*(360/364)*(n-81),e=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),c=-Math.tan(R*22.3019)*Math.tan(R*d),w=c>1?0:c<-1?180:Math.acos(c)/R,m=12-e/60+(120-114.1742)/15,h=hk.getHours()+hk.getMinutes()/60;t=(h>=m-w/15&&h<m+w/15)?'light':'cyber'}document.documentElement.setAttribute('data-theme',t);var d=document.documentElement;if(localStorage.getItem('dse_contrast_more')==='1')d.setAttribute('data-contrast','more');if(localStorage.getItem('dse_no_motion')==='1')d.classList.add('no-motion');if(localStorage.getItem('dse_easy_font')==='1')d.classList.add('font-easy');if(localStorage.getItem('dse_focus_light')==='1')d.classList.add('focus-light');var f=Number(localStorage.getItem('dse_font_size'));if(f>=12&&f<=24&&f!==16)d.style.fontSize=f+'px'}catch(_){document.documentElement.setAttribute('data-theme','light')}})()`,
          }}
        />
        {/* 知識圖譜。放於 <body> 起首，令爬蟲毋須等待水合即可讀取。 */}
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        {/* P1-3 WCAG：跳至主要內容連結（鍵盤/螢幕閱讀器用戶第一下 Tab 就見到，
            滑鼠用戶完全睇唔到）。Server component 冇 locale hook，雙語並列。 */}
        <a href="#main-content" className="skip-link">
          跳至主要內容 · Skip to main content{/* i18n-exempt: 雙語已並列（server component 冇 locale） */}
        </a>
 <Providers>
          {/* AppShell 負責全屏任務模式（/practice 等）隱藏 Navbar／Footer 同收起
              頂部留白。名單見 lib/immersiveRoutes.ts，同 BottomNav 共用同一張。 */}
          <AppShell navbar={<Navbar />} footer={<Footer />}>
            {children}
          </AppShell>
          {/* 全站無障礙層：字級/易讀字體全站套用 + 「我唔開心」SOS（/relax 內自動隱藏） */}
          <GlobalA11y />
          {/* 私隱同意閘。唔同意唔會擋住任何嘢 —— 只係唔開雲端同步（Phase 2 選項 B）。 */}
          <PrivacyConsentGate />
          {/* SEN 無障礙工具（全站常駐）：字級／易讀字體面板 + 防跳行閱讀尺 */}
          <LazyA11yChrome />
          {/* 手機底部導航（桌面 md:hidden）。放最後：佢會喺 <html> 掛
              data-bottomnav，上面幾個浮動掣靠嗰個變數讓位。 */}
          <BottomNav />
 </Providers>
 </body>
 </html>
  )
}
