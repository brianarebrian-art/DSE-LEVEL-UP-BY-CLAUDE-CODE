'use client'

import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import HotlineCard from '@/components/HotlineCard'
import { OFFICIAL_SOCIAL } from '@/lib/site'
import BackButton from './BackButton'

// /relax/group（P0 審計 2026-12-16）：站外未受控 IG 溫書群組連結已移除。
// 舊深連結保留呢版說明，唔再連去任何學生自發群組；只保留官方帳戶同
// 專業求助熱線。本站冇訊息、留言或者群組功能。
export default function GroupCommunity() {
  const { locale } = useLocale()
  const en = locale === 'en'
  return (
    <div>
      <BackButton />
      <div className="mt-4 mb-4 text-center">
        <h1 className="text-2xl font-medium text-ink">
          {en ? 'Official accounts and support' : '官方帳戶同支援'}
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          {en
            ? 'The off-site study-group link that used to be here has been removed. This site has no chat, comments or groups, and nobody can contact you here.'
            : '以前呢度嘅站外溫書群組連結已經移除。本站冇聊天、冇留言、冇群組，冇人可以喺呢度聯絡你。'}
        </p>
      </div>

      <div className="rounded-xl bg-surface-sunken border border-line p-5 mb-4">
        <h2 className="text-base font-medium text-ink mb-2">
          {en ? 'Official accounts' : '官方帳戶'}
        </h2>
        <p className="text-sm text-ink-muted leading-relaxed mb-4">
          {en
            ? 'Study tips and updates are posted on our official accounts only.'
            : '溫書貼士同更新只會喺我哋官方帳戶發布。'}
        </p>
        <div className="flex flex-wrap gap-2">
          {OFFICIAL_SOCIAL.map((s) => (
            <ExternalLinkGate
              key={s.platform}
              href={s.href}
              platform={s.platform}
              className="inline-flex min-h-11 items-center rounded-[10px] border border-accent/40 px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
            >
              {s.platform} {s.handle}
            </ExternalLinkGate>
          ))}
        </div>
      </div>

      <HotlineCard emphasis />

      <p className="mt-4 text-sm leading-relaxed text-ink-soft">
        {en ? 'How student safety works here: ' : '本站學生安全點運作：'}
        <Link href="/transparency#student-safety" className="font-medium text-accent-strong underline underline-offset-2">
          {en ? 'student safety' : '學生安全'}
        </Link>
        {en ? '. For parents: ' : '。家長請睇：'}
        <Link href="/guardians" className="font-medium text-accent-strong underline underline-offset-2">
          {en ? 'parents and guardians guide' : '家長指南'}
        </Link>
        {en ? '.' : '。'}
      </p>
    </div>
  )
}
