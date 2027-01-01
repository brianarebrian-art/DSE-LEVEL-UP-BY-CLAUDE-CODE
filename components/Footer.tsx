'use client'

import Link from 'next/link'
import { useT, useLocale } from '@/lib/i18n'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import { OFFICIAL_SOCIAL } from '@/lib/site'

// 階段 3/5（2026-12-11）：頁腳按新架構分學習／支援／關於三組。
// 關於組收成四條：關於＋方法（/about，含出題方法／表現點計／守護者）、
// 信任＋透明（/transparency，含學生安全熱線）、私隱、條款。
// 舊 /trust、/credits、/methodology、/prediction-method、/community-safety
// 連結全部刪走（舊 URL 由 next.config.ts redirect）。
// 文案跟 locale 單語顯示，唔中英逐句重複。只連真實路由，唔整 404。

const linkClass =
  'inline-flex min-h-11 items-center hover:text-accent transition-colors'

export default function Footer() {
  const t = useT()
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    /* lg 起要讓返左側欄嘅闊度（80px → 260px）。沉浸式路由根本唔 render
       Footer，所以呢度唔使再判斷一次。 */
    /* 底部留白 = 手機底欄高度（--bottom-nav-h，md 起為 0）＋ 底欄自己的安全區留白，
       捲到最底時頁尾最後一行不會被底欄蓋住（2026-10-01 R2-11）。 */
    <footer
      className="border-t border-line bg-surface md:pl-20 xl:pl-[260px]"
      style={{ paddingBottom: 'calc(var(--bottom-nav-h) + env(safe-area-inset-bottom) + 1rem)' }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">
        {/* Brand */}
        <div className="mb-10">
          <div className="flex items-center gap-2 font-medium text-lg mb-3 text-ink">
            {/* eslint-disable-next-line @next/next/no-img-element -- static local logo, fixed 28px size */}
            <img src="/icons/logo-owl.png" alt="" aria-hidden width={28} height={28} className="h-7 w-7 shrink-0 rounded-md" />
            <span>
              DSE <span className="text-accent">Level Up</span>
            </span>
          </div>
          <p className="text-ink-muted text-sm leading-relaxed">
            {t.footer.tagline1}
            <br />{t.footer.tagline2}
          </p>
          <p className="mt-2 text-ink-muted text-sm leading-relaxed">
            {en
              ? 'People come first. A score does not define you. We learn together, step by step.'
              : '以人為本。成績唔定義你。我哋一齊學，一步一步嚟。'}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-8 mb-10">
          {/* 學習 */}
          <nav aria-label={en ? 'Learn' : '學習'}>
            <div className="text-ink font-medium mb-3">{en ? 'Learn' : '學習'}</div>
            <ul className="text-sm text-ink-muted">
              <li>
                <Link href="/subjects" className={linkClass}>
                  {en ? 'Subjects' : '科目'}
                </Link>
              </li>
              <li>
                <Link href="/notes" className={linkClass}>
                  {en ? 'Notes' : '學科筆記'}
                </Link>
              </li>
              <li>
                <Link href="/paper-warrior" className={linkClass}>
                  {t.nav.paper}
                </Link>
              </li>
              <li>
                <Link href="/reading" className={linkClass}>
                  {en ? 'English reading' : '英文閱讀'}
                </Link>
              </li>
              <li>
                <Link href="/start" className={linkClass}>
                  {en ? 'Free practice: start here' : '免費練習：由呢度開始'}
                </Link>
              </li>
              <li>
                <Link href="/dse-maths" className={linkClass}>
                  {en ? 'HKDSE Maths practice' : 'DSE 數學練習'}
                </Link>
              </li>
              <li>
                <Link href="/dse-english" className={linkClass}>
                  {en ? 'HKDSE English practice' : 'DSE 英文練習'}
                </Link>
              </li>
            </ul>
          </nav>

          {/* 支援 */}
          <nav aria-label={en ? 'Support' : '支援'}>
            <div className="text-ink font-medium mb-3">{en ? 'Support' : '支援'}</div>
            <ul className="text-sm text-ink-muted">
              <li>
                <Link href="/relax" className={linkClass}>
                  {t.footer.linkRelax}
                </Link>
              </li>
              <li>
                {/* 無障礙設定：A11yPanel 冇獨立路由，用 button 派 event，
                    唔係 <Link> —— 頁尾唔可以連去 404。 */}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('dse-open-a11y'))}
                  className="min-h-11 text-left hover:text-accent transition-colors"
                >
                  {en ? 'Reading settings' : '閱讀設定'}
                </button>
              </li>
              <li>
                <Link href="/feedback" className={linkClass}>
                  {en ? 'Feedback' : '意見回饋'}
                </Link>
              </li>
              <li>
                {/* 聯絡我們：連去關於頁聯絡段，撳落一定有跳轉。以前淨係
                    mailto，裝置冇郵件 app 時撳落冇反應，似壞咗（A14）。 */}
                <Link href="/about#contact" className={linkClass}>
                  {t.footer.contact}
                </Link>
              </li>
              <li>
                {/* 電郵原文列出，唔使撳先知地址；mailto 只係方便。 */}
                <a href="mailto:dselevelup@gmail.com" className={`${linkClass} break-all`}>
                  dselevelup@gmail.com
                </a>
              </li>
              <li>
                {/* 安全求助入口：學生安全段有熱線，唔摺埋。 */}
                <Link href="/transparency#student-safety" className={linkClass}>
                  {en ? 'Student safety and hotlines' : '學生安全及求助熱線'}
                </Link>
              </li>
              {/* 官方帳戶。經出口閘門，先講明將離開本站。 */}
              {OFFICIAL_SOCIAL.map((s) => (
                <li key={s.platform}>
                  <ExternalLinkGate
                    href={s.href}
                    platform={s.platform}
                    className={linkClass}
                  >
                    {s.platform} {s.handle}
                  </ExternalLinkGate>
                </li>
              ))}
            </ul>
          </nav>

          {/* 關於 */}
          <nav aria-label={en ? 'About' : '關於'}>
            <div className="text-ink font-medium mb-3">{en ? 'About' : '關於'}</div>
            <ul className="text-sm text-ink-muted">
              <li>
                <Link href="/about" className={linkClass}>
                  {en ? 'About and method' : '關於＋方法'}
                </Link>
              </li>
              <li>
                <Link href="/transparency" className={linkClass}>
                  {en ? 'Trust and transparency' : '信任＋透明'}
                </Link>
              </li>
              <li>
                <Link href="/guardians" className={linkClass}>
                  {en ? 'Parents and guardians' : '家長指南'}
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className={linkClass}>
                  {en ? 'Accessibility statement' : '無障礙說明'}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  {t.footer.terms}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Trust：版權＋HKEAA 免責 */}
        <div className="border-t border-line pt-6 text-xs text-ink-muted leading-relaxed">
          <p className="mb-2">
            <span className="text-ink-muted font-medium">{t.footer.disclaimerLabel}</span>
            {t.footer.disclaimerBody}
          </p>
          <p className="text-ink-muted">{t.footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
