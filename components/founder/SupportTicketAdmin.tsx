'use client'

import { useCallback, useEffect, useState } from 'react'
import { SUPPORT_CATEGORIES, SUPPORT_STATUSES } from '@/lib/supportTicket'

type Ticket = {
  id: string
  reference: string
  category: string
  audience: string
  locale: string
  message: string
  contact_email: string | null
  attachment_path: string | null
  attachment_size: number | null
  status: string
  public_reply: string | null
  created_at: string
  updated_at: string
}

const STATUS_ZH: Record<string, string> = {
  received: '已收到',
  checking: '核查中',
  waiting_user: '等用戶補充',
  resolved: '已處理',
  closed: '已關閉',
}

export default function SupportTicketAdmin() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('載入緊…')
  const [drafts, setDrafts] = useState<Record<string, { status: string; reply: string }>>({})

  const load = useCallback(async () => {
    setNotice('載入緊…')
    const params = new URLSearchParams()
    if (statusFilter) params.set('status', statusFilter)
    if (categoryFilter) params.set('category', categoryFilter)
    try {
      const res = await fetch(`/api/founder/support-tickets?${params}`, { credentials: 'same-origin' })
      const data = (await res.json().catch(() => null)) as { tickets?: Ticket[] } | null
      if (!res.ok || !data?.tickets) throw new Error('load failed')
      setTickets(data.tickets)
      setDrafts(Object.fromEntries(data.tickets.map((t) => [t.id, { status: t.status, reply: t.public_reply ?? '' }])))
      setNotice(data.tickets.length ? '' : '目前冇符合條件嘅工單。')
    } catch {
      setNotice('工單載入失敗，唔顯示假隊列。')
    }
  }, [statusFilter, categoryFilter])

  useEffect(() => { void load() }, [load])

  const save = async (ticket: Ticket) => {
    const draft = drafts[ticket.id]
    if (!draft) return
    setNotice('儲存緊…')
    try {
      const res = await fetch(`/api/founder/support-tickets/${ticket.id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: draft.status, publicReply: draft.reply }),
      })
      if (!res.ok) throw new Error('save failed')
      setNotice('已儲存。用戶用回條編號查到新狀態同回覆。')
      await load()
    } catch {
      setNotice('儲存失敗，請再試。')
    }
  }

  const viewAttachment = async (ticket: Ticket) => {
    try {
      const res = await fetch(`/api/founder/support-tickets/${ticket.id}`, {
        method: 'POST',
        credentials: 'same-origin',
      })
      const data = (await res.json().catch(() => null)) as { url?: string } | null
      if (!res.ok || !data?.url) throw new Error('sign failed')
      window.open(data.url, '_blank', 'noopener,noreferrer')
    } catch {
      setNotice('附件連結產生失敗。')
    }
  }

  const remove = async (ticket: Ticket) => {
    if (!window.confirm('刪除呢張工單同附件？唔可以復原。')) return
    try {
      const res = await fetch(`/api/founder/support-tickets/${ticket.id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      if (!res.ok) throw new Error('delete failed')
      setNotice('已刪除工單同附件。')
      await load()
    } catch {
      setNotice('刪除失敗，請再試。')
    }
  }

  const visible = tickets.filter((t) => {
    const q = search.trim().toLowerCase()
    return !q || t.reference.toLowerCase().includes(q) || t.message.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-4 text-sm">
      <div className="fos-panel flex flex-wrap gap-3 p-4">
        <label>狀態
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="ml-2 min-h-11 rounded-lg border px-2 text-black">
            <option value="">全部</option>
            {SUPPORT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_ZH[s]}</option>)}
          </select>
        </label>
        <label>分類
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="ml-2 min-h-11 rounded-lg border px-2 text-black">
            <option value="">全部</option>
            {SUPPORT_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.zh}</option>)}
          </select>
        </label>
        <label>搜尋
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="回條或內容" className="ml-2 min-h-11 rounded-lg border px-3 text-black" />
        </label>
        <button type="button" onClick={() => void load()} className="min-h-11 rounded-lg border px-4">重新載入</button>
      </div>
      {notice ? <p role="status" className="text-[var(--fos-muted)]">{notice}</p> : null}
      {visible.map((ticket) => {
        const draft = drafts[ticket.id] ?? { status: ticket.status, reply: ticket.public_reply ?? '' }
        return (
          <article key={ticket.id} className="fos-panel space-y-3 p-4">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--fos-faint)]">
              <span>{new Date(ticket.created_at).toLocaleString('zh-HK', { timeZone: 'Asia/Hong_Kong', hour12: false })}</span>
              <span>{SUPPORT_CATEGORIES.find((c) => c.key === ticket.category)?.zh ?? ticket.category}</span>
              <span>{ticket.audience}</span>
              <span className="font-mono">{ticket.reference}</span>
            </div>
            <p className="whitespace-pre-wrap leading-6">{ticket.message}</p>
            {ticket.contact_email ? (
              <p>回覆電郵：<a className="text-[var(--fos-cyan)]" href={`mailto:${ticket.contact_email}?subject=${encodeURIComponent(`DSE Level Up 工單 ${ticket.reference}`)}`}>{ticket.contact_email}</a></p>
            ) : <p className="text-[var(--fos-muted)]">冇留電郵，用公開回覆俾用戶查。</p>}
            {ticket.attachment_path ? (
              <button type="button" onClick={() => void viewAttachment(ticket)} className="min-h-11 rounded-lg border px-4">
                睇截圖附件（{Math.ceil((ticket.attachment_size ?? 0) / 1024)}KB，連結 5 分鐘）
              </button>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
              <label>狀態
                <select
                  value={draft.status}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [ticket.id]: { ...draft, status: e.target.value } }))}
                  className="mt-1 block min-h-11 w-full rounded-lg border px-2 text-black"
                >
                  {SUPPORT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_ZH[s]}</option>)}
                </select>
              </label>
              <label>公開回覆（用戶用回條查到）
                <textarea
                  value={draft.reply}
                  maxLength={2000}
                  rows={3}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [ticket.id]: { ...draft, reply: e.target.value } }))}
                  className="mt-1 block w-full rounded-lg border px-3 py-2 text-black"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => void save(ticket)} className="min-h-11 rounded-lg border px-4">儲存狀態同回覆</button>
              <button type="button" onClick={() => void remove(ticket)} className="min-h-11 rounded-lg border px-4">刪除工單同附件</button>
            </div>
          </article>
        )
      })}
    </div>
  )
}
