'use client'

import type { ReactNode } from 'react'
import { useLocale } from '@/lib/i18n'

/**
 * 編輯文章雙語正文（2026-12-12 雙語收尾）：6 篇 SEO 編輯文章
 * （/dse-maths、二次方程、判別式、/dse-physics 運動方程、
 * /dse-english、寫作格式）正文全譯。中文介面出中文正文，英文
 * 介面出完整英文正文，取代上一輪嘅 EditorialEnglishSummary
 * 英文摘要。
 *
 * 兩版正文都由 server component 以 props 傳入（RSC payload 兩版
 * 都有），client 只按 locale 渲染其中一版，DOM 同一時間只有一版，
 * 所以兩版可以用相同 id。LanguageProvider 初始 locale 係 'zh'，
 * SSR 同首次 client render 都出中文版，SEO metadata／JSON-LD
 * （server 端，唔經呢個元件）完全唔受影響；切去英文之後先換
 * 英文正文，同全站介面語言一致。
 */
export default function EditorialBilingual({ zh, en }: { zh: ReactNode; en: ReactNode }) {
  const { locale } = useLocale()
  return <>{locale === 'en' ? en : zh}</>
}
