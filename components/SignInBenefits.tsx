'use client'

import { Check } from 'lucide-react'

// 全站統一登入講法（2026-12-12 首日體驗修復）：三點好處 + 保存範圍，
// 只講實際邏輯做得到嘅嘢。
// 實際機制：
//  · 訪客 1 節 10 題（localStorage 旗，唔會每日重置）；登入後繼續免費，
//    唔會自動收費，基本功能免費、冇廣告。
//  · 登入同步包：進度紀錄（分頁記憶體）、課題統計、錯因紀錄、進行中一節。
//    同一分頁登入，今節成績會一齊同步；刷新／關閉分頁後，完整進度紀錄
//    唔再喺度，只剩裝置上嘅今節結果同課題統計。
//  · 收藏、考試日、偏好、草稿同日誌：同意現行私隱政策後先同步（2026-12-20）。

export function SignInBenefits({ en, className = '' }: { en: boolean; className?: string }) {
  const items = en
    ? [
        'Keep practising for free — signing in never starts a charge (basic features are free, with no ads)',
        'Sync your progress across devices',
        'Keep this session’s result: sign in in this same tab and it syncs with you. After you agree to the current privacy policy, saved items, exam-day choices, preferences, writing drafts and logic-log notes sync too',
      ]
    : [
        '繼續免費做練習，唔會自動收費（基本功能免費，冇廣告）',
        '進度跨裝置同步',
        '保留今節成績：喺同一分頁登入，今節成績會一齊同步。你同意現行私隱政策之後，收藏、考試日選擇、偏好、寫作草稿同邏輯日誌備註都會同步',
      ]
  return (
    <ul className={`space-y-1.5 text-left text-sm leading-relaxed text-ink-muted ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <Check aria-hidden size={16} className="mt-0.5 shrink-0 text-accent" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** 未登入保存範圍嘅統一講法：分頁 vs 裝置，逐樣講明。 */
export function GuestStorageNote({ en, className = '' }: { en: boolean; className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-ink-muted ${className}`}>
      {en
        ? 'Without signing in: this session’s result and topic tallies stay on this device; the full progress log lives in this browser tab only, so after a refresh the progress page shows the topic tallies saved on this device. Saved questions stay on this device.'
        : '未登入時：今節結果同課題統計留喺呢部裝置；完整進度紀錄只留喺呢個分頁，刷新或關閉分頁之後，進度頁會顯示裝置上保存嘅課題統計。收藏只留喺呢部裝置。'}
    </p>
  )
}
