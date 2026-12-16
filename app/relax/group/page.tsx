import { completeSeoMetadata } from '@/lib/seo'
import GroupCommunity from '../components/GroupCommunity'

// /relax/group — 官方帳戶同支援。站外未受控 IG 群組連結已於 2026-12-16 移除，
// 舊深連結落呢版說明，只保留官方帳戶同專業熱線。

export const metadata = completeSeoMetadata({
  title: '官方帳戶同支援 | DSE Level Up', // i18n-exempt: zh-Hant fixed search metadata
  description: 'DSE Level Up 官方 Instagram 同 Threads 帳戶，以及香港專業求助熱線。本站冇聊天、留言或群組功能，唔會連結任何學生自發群組；學生安全同私隱講法可喺信任與透明頁核對。', // i18n-exempt: zh-Hant fixed search metadata
}, '/relax/group')

export default function RelaxGroupPage() {
  return <GroupCommunity />
}
