'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import {
  BookOpen,
  Printer,
  UserRound,
  NotebookPen,
  Leaf,
} from 'lucide-react'
import { useT, useLocale } from '@/lib/i18n'
import { isImmersiveRoute } from '@/lib/immersiveRoutes'
import { navTabForPath } from '@/lib/navActive'

/** Morandi shell: narrow left rail — five primary tabs match BottomNav
 * （練習、筆記、列印卷、我的、陪伴）。2026-12-16 P3：移除空白「更多」組
 * （MORE=[] 仍渲染標題同分隔線，學生見到一格空白）。 */
const PRIMARY = [
  { href: '/subjects', key: 'practice' as const, Icon: BookOpen, exact: false },
  { href: '/notes', key: 'notes' as const, Icon: NotebookPen, exact: false },
  { href: '/paper-warrior', key: 'print' as const, Icon: Printer, exact: false },
  { href: '/dashboard', key: 'mine' as const, Icon: UserRound, exact: false },
  { href: '/relax', key: 'companion' as const, Icon: Leaf, exact: false },
]

const SIDEBAR_PREFETCH_OFF: ReadonlySet<string> = new Set(
  [...PRIMARY].map((i) => i.href).filter((href) => href !== '/subjects'),
)

function isActive(pathname: string, href: string, exact: boolean): boolean {
  if (href.includes('#')) return false
  if (exact) return pathname === href
  return navTabForPath(pathname) === href
}

export default function Sidebar() {
  const pathname = usePathname()
  const t = useT()
  const { locale } = useLocale()
  const en = locale === 'en'
  const hidden = isImmersiveRoute(pathname)

  useEffect(() => {
    const el = document.documentElement
    if (hidden) el.removeAttribute('data-sidebar')
    else el.setAttribute('data-sidebar', 'on')
    return () => el.removeAttribute('data-sidebar')
  }, [hidden])

  if (hidden) return null

  const linkClass = (active: boolean) =>
    `pressable flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-[10px] px-1 text-xs font-medium transition-colors xl:flex-row xl:justify-start xl:gap-3 xl:px-3 xl:text-[15px] ${
      active
        ? 'bg-accent/12 text-accent'
        : 'text-ink-muted hover:bg-surface-sunken hover:text-ink'
    }`

  return (
    <nav
      aria-label={en ? 'Main' : '主要導航'}
      className="chrome-material no-print fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-line md:flex xl:w-[260px]"
    >
      <Link
        href="/"
        aria-label="DSE Level Up"
        className="flex min-h-16 items-center justify-center border-b border-line px-1.5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent xl:justify-start xl:gap-2.5 xl:px-5 xl:text-left"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static local logo, fixed 36px size */}
        <img src="/icons/logo-owl.png" alt="" aria-hidden width={36} height={36} className="h-9 w-9 shrink-0 rounded-[10px]" />
        <span className="hidden max-w-full text-sm font-semibold leading-tight text-ink xl:block">
          <span className="text-accent">DSE</span>
          {' '}
          <span>Level{'\u00A0'}Up</span>
        </span>
      </Link>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-4 xl:px-3">
        <div role="group" aria-label={en ? 'Main' : '主要'}>
          <p className="mb-1 hidden px-2 text-xs font-medium uppercase tracking-wider text-ink-muted xl:block">
            {t.sidebar.groupMain}
          </p>
          <ul className="flex flex-col gap-2">
            {PRIMARY.map(({ href, key, Icon, exact }) => {
              const active = isActive(pathname, href, exact)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    prefetch={SIDEBAR_PREFETCH_OFF.has(href) ? false : undefined}
                    aria-current={active ? 'page' : undefined}
                    title={t.sidebar[key]}
                    className={linkClass(active)}
                  >
                    <Icon size={22} strokeWidth={active ? 2.2 : 1.75} aria-hidden className="shrink-0" />
                    <span className="truncate xl:inline">{t.sidebar[key]}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

      </div>
    </nav>
  )
}
