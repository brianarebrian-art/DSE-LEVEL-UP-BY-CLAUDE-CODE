import { completeSeoMetadata } from '@/lib/seo'
import { getServerLocale } from '@/lib/serverLocale'
import GroupCommunity from '../components/GroupCommunity'

// /relax/group — 官方帳戶同支援。站外未受控 IG 群組連結已於 2026-12-16 移除，
// 舊深連結落呢版說明，只保留官方帳戶同專業熱線。

// description 長度跟 html lang 標準：中文 65-80、英文 140-160 code points。
export async function generateMetadata() {
  const locale = await getServerLocale()
  const en = locale === 'en'
  return completeSeoMetadata({
    title: en ? 'Official accounts and support | DSE Level Up' : '官方帳戶同支援 | DSE Level Up',
    description: en ? 'Official DSE Level Up Instagram and Threads accounts, plus Hong Kong professional support hotlines. This site has no chat, comments or student groups.' : 'DSE Level Up 官方 Instagram 與 Threads 帳戶，以及香港專業求助熱線。本站沒有聊天、留言或學生自發群組連結。',
  }, '/relax/group', locale)
}

export default function RelaxGroupPage() {
  return <GroupCommunity />
}
