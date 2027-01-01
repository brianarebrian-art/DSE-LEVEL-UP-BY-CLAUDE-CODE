'use client'

import { useState } from 'react'
import { Share2 } from 'lucide-react'
import { BIO_LINKS, trackAggregateEvent } from '@/lib/attribution'

export default function SharePracticeButton({ en }: { en: boolean }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    trackAggregateEvent('share_practice_click', { placement: 'site' })
    const payload = {
      title: 'DSE Level Up',
      text: en
        ? 'Free HKDSE practice by topic. One set of 10 questions, no ads.'
        : '免費 DSE 按課題練習，訪客每日 1 節 10 題，登入後無限練習，冇廣告。',
      url: BIO_LINKS.share,
    }
    try {
      if (navigator.share) { await navigator.share(payload); return }
      throw new Error('no-share')
    } catch {
      try {
        await navigator.clipboard.writeText(`${payload.text} ${payload.url}`)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } catch { /* 剪貼簿唔可用就唔扮成功 */ }
    }
  }
  return (
    <button type="button" onClick={share} className="btn-secondary pressable min-h-12 text-sm font-semibold">
      <Share2 size={16} aria-hidden />
      {copied ? (en ? 'Link copied' : '連結已複製') : (en ? 'Share free practice' : '分享免費練習')}
    </button>
  )
}
