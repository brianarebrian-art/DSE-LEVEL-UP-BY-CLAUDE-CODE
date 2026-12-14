'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { BookOpen, TrendingUp, Bookmark, Leaf, UserRound } from 'lucide-react'
import { useT, useLocale } from '@/lib/i18n'
import { isImmersiveRoute } from '@/lib/immersiveRoutes'

/** Morandi shell: five tabs — 練習／進度／收藏／呼吸空間／帳戶（新資訊架構）。
 *  「呼吸」承載情緒支援入口，取代全站右下浮掣（浮掣碌動時遮題幹／解析）。 */
export default function BottomNav() {
  const pathname = usePathname()
  const t = useT()
  const { locale } = useLocale()
  const en = locale === 'en'
  const hidden = isImmersiveRoute(pathname)

  useEffect(() => {
    const el = document.documentElement
    if (hidden) el.removeAttribute('data-bottomnav')
    else el.setAttribute('data-bottomnav', 'on')
    return () => el.removeAttribute('data-bottomnav')
  }, [hidden])

  if (hidden) return null

  const BOTTOM_PREFETCH_OFF = new Set(['/dashboard', '/bookmarks', '/account'])
  const tabs = [
    { href: '/subjects', label: t.nav.tabPractice, Icon: BookOpen },
    { href: '/dashboard', label: t.nav.tabProgress, Icon: TrendingUp },
    { href: '/bookmarks', label: t.nav.tabSaved, Icon: Bookmark },
    { href: '/relax', label: t.nav.tabRelax, Icon: Leaf },
    { href: '/account', label: t.nav.tabAccount, Icon: UserRound },
  ]

  return (
    <nav
      aria-label={en ? 'Main' : '主要導航'}
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface-raised md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="flex">
        {tabs.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                prefetch={BOTTOM_PREFETCH_OFF.has(href) ? false : undefined}
                aria-current={active ? 'page' : undefined}
                className={`bottom-tab flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[11px] leading-tight [overflow-wrap:anywhere] ${
                  active ? 'font-bold text-[var(--btn-primary)] shadow-[inset_0_3px_0_var(--btn-primary)]' : 'font-medium text-ink-muted'
                }`}
              >
                <span className="bottom-tab-icon">
                  <Icon
                    size={22}
                    aria-hidden
                    strokeWidth={active ? 2.25 : 1.75}
                    fill={active ? 'currentColor' : 'none'}
                    fillOpacity={active ? 0.18 : 0}
                  />
                </span>
                <span className="bottom-tab-label px-0.5 text-center leading-[1.15]">{label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
