'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { BookOpen, NotebookPen, Printer, UserRound, Leaf } from 'lucide-react'
import { useT, useLocale } from '@/lib/i18n'
import { isImmersiveRoute } from '@/lib/immersiveRoutes'
import { navTabForPath } from '@/lib/navActive'

/** Morandi shell: five tabs — 練習／筆記／列印卷／我的／陪伴（新資訊架構）。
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

  const BOTTOM_PREFETCH_OFF = new Set(['/dashboard', '/notes', '/paper-warrior', '/relax'])
  const tabs = [
    { href: '/subjects', label: t.nav.tabPractice, Icon: BookOpen },
    { href: '/notes', label: t.nav.tabNotes, Icon: NotebookPen },
    { href: '/paper-warrior', label: t.nav.tabPrint, Icon: Printer },
    { href: '/dashboard', label: t.nav.tabMine, Icon: UserRound },
    { href: '/relax', label: t.nav.tabCompanion, Icon: Leaf },
  ]

  return (
    <nav
      aria-label={en ? 'Main' : '主要導航'}
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface-raised md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <ul className="flex">
        {tabs.map(({ href, label, Icon }) => {
          const active = navTabForPath(pathname) === href
          return (
            <li key={href} className="min-w-0 flex-1">
              <Link
                href={href}
                prefetch={BOTTOM_PREFETCH_OFF.has(href) ? false : undefined}
                aria-current={active ? 'page' : undefined}
                className={`bottom-tab flex min-h-[56px] min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-xs leading-tight [overflow-wrap:anywhere] ${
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
