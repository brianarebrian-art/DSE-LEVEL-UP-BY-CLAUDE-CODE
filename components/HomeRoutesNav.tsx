'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'

/**
 * 首頁底部學習路線導覽（2026-12-12 雙語審計）：原本中英並列寫死喺
 * server page.tsx，切換語言後仍然兩種語言同時出現。改為跟 locale
 * 只顯示一種；連結同 SEO 入口不變。
 */
export default function HomeRoutesNav() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const links = en
    ? [
        { href: '/dse-maths', label: 'Maths learning route' },
        { href: '/dse-english', label: 'English reading and writing' },
        { href: '/subjects', label: 'Original subject practice' },
        { href: '/methodology', label: 'Question sources and checks' },
      ]
    : [
        { href: '/dse-maths', label: '數學學習路線' },
        { href: '/dse-english', label: '英文閱讀與寫作' },
        { href: '/subjects', label: '按科目選擇原創練習' },
        { href: '/methodology', label: '題庫來源與核對方法' },
      ]
  return (
    <nav aria-label={en ? 'Subject learning routes' : '學科學習路線'} className="mx-auto max-w-5xl border-t border-line px-4 py-6 text-sm">
      <h2 className="text-base font-medium text-ink-muted">{en ? 'Learn concepts, then practise' : '由概念筆記開始，再選擇練習'}</h2>
      {en ? (
        <p lang="en" className="mt-2 leading-6 text-ink-muted">For maths, check each solution step; for English, identify the reader and text type. These are original learning materials and practice questions, not official papers or an examination marking service.</p>
      ) : (
        <p lang="zh-Hant" className="mt-2 leading-6 text-ink-muted">數學先核對解題步驟，英文先辨認讀者與文體。本站提供原創教學及題庫練習，並非官方試卷或閱卷服務。</p>
      )}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-accent">
        {links.map((link) => (
          <li key={link.href}><Link href={link.href} className="underline underline-offset-4">{link.label}</Link></li>
        ))}
      </ul>
    </nav>
  )
}
