'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import {
  SUPPORT_AUDIENCES,
  SUPPORT_CATEGORIES,
  SUPPORT_MESSAGE_MAX,
  type SupportAudience,
  type SupportCategory,
} from '@/lib/supportTicket'
import { supportSlaText } from '@/lib/supportSla'

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
const inputClass = `mt-1.5 w-full min-h-11 rounded-xl border border-line-strong bg-surface-raised px-3 py-2 text-base text-ink ${focusRing}`

/** 截圖先喺瀏覽器縮放同重新編碼做 JPEG，去走 EXIF／定位資料。 */
async function prepareScreenshot(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unavailable')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  for (const quality of [0.82, 0.7, 0.58, 0.46]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    if (dataUrl.length < 1_350_000) return dataUrl
  }
  throw new Error('screenshot too large')
}

export default function SupportTicketForm() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, english: string) => (en ? english : zh)
  const startedAt = useRef(0)
  useEffect(() => { startedAt.current = Date.now() }, [])
  const [category, setCategory] = useState<SupportCategory>('suggestion')
  const [audience, setAudience] = useState<SupportAudience>('student')
  const [message, setMessage] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [emailConsent, setEmailConsent] = useState(false)
  const [attachment, setAttachment] = useState<string | null>(null)
  const [attachmentName, setAttachmentName] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [notice, setNotice] = useState('')
  const [reference, setReference] = useState('')
  const [copyNote, setCopyNote] = useState('')

  const pickFile = async (file: File | undefined) => {
    setNotice('')
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 8 * 1024 * 1024) {
      setState('error')
      setNotice(tr('只可以上傳 8MB 以下圖片截圖。', 'Upload an image screenshot under 8 MB only.'))
      return
    }
    try {
      setAttachment(await prepareScreenshot(file))
      setAttachmentName(file.name)
      setState('idle')
    } catch {
      setState('error')
      setNotice(tr('呢張截圖處理唔到。請裁細少少，或者唔加截圖直接送出。', 'That screenshot could not be prepared. Crop it smaller, or send without it.'))
    }
  }

  const submit = async () => {
    if (state === 'sending') return
    setNotice('')
    if ([...message.trim()].length < 10) {
      setState('error')
      setNotice(tr('請寫最少 10 個字，講明遇到咩事。', 'Write at least 10 characters so we can understand what happened.'))
      return
    }
    if (contactEmail.trim() && !emailConsent) {
      setState('error')
      setNotice(tr('留電郵前，請剔同意我哋用電郵回覆呢張工單。', 'Tick the consent box before leaving an email for a reply.'))
      return
    }
    setState('sending')
    try {
      const res = await fetch('/api/support-ticket', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          category,
          audience,
          locale: en ? 'en' : 'zh',
          message,
          contactEmail,
          emailConsent,
          attachment,
          website,
          startedAt: startedAt.current,
        }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; reference?: string; error?: string } | null
      if (res.ok && data?.ok && data.reference) {
        setReference(data.reference)
        setState('done')
        return
      }
      setState('error')
      setNotice(
        data?.error === 'duplicate'
          ? tr('相同內容啱啱已經送出，唔使重複送。請保留之前嘅回條編號。', 'The same message was just sent. Keep your earlier reference instead of sending again.')
          : res.status === 429
            ? tr('送出太密，請等一陣再試。你寫嘅字仲喺呢度。', 'Too many sends just now. Wait a little and try again. Your words are still here.')
            : data?.error === 'invalid email'
              ? tr('電郵格式唔啱，請核對。', 'That email format looks wrong. Please check it.')
              : data?.error === 'too many links'
                ? tr('連結太多，請留最重要嗰一兩條。', 'Too many links. Keep only the one or two that matter.')
                : tr('而家送唔到。你寫嘅字仲喺呢度，可以遲啲再試，或者電郵 dselevelup@gmail.com。', 'We could not take it just now. Your words are still here. Try later, or email dselevelup@gmail.com.'),
      )
    } catch {
      setState('error')
      setNotice(tr('傳送唔到。你寫嘅字仲喺呢度，可以再試一次。', 'That did not go through. Your words are still here. You can try again.'))
    }
  }

  if (state === 'done') {
    return (
      <section aria-live="polite" className="rounded-2xl border border-line bg-surface-raised p-5">
        <h2 className="text-lg font-medium text-ink">{tr('收到，唔使登入', 'Received, no sign-in needed')}</h2>
        <p className="mt-2 text-sm leading-6 text-ink-soft">
          {tr('請抄低回條編號。之後喺下面「查工單狀態」貼上，就睇到進度同回覆。', 'Copy your reference. Paste it into “Check ticket status” below later to see progress and any reply.')}
        </p>
        <p className="mt-3 break-all rounded-xl bg-surface-sunken px-4 py-3 font-mono text-sm text-ink">{reference}</p>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(reference)
              .then(() => setCopyNote(tr('抄咗回條編號。', 'Reference copied.')))
              .catch(() => setCopyNote(tr('抄唔到，請自己選取上面編號。', 'Could not copy. Select the reference above.')))
          }}
          className={`mt-3 inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent ${focusRing}`}
        >
          {tr('抄低回條編號', 'Copy reference')}
        </button>
        {copyNote ? <p role="status" className="mt-2 text-sm text-ink-muted">{copyNote}</p> : null}
        <p className="mt-4 text-sm leading-6 text-ink-muted">{supportSlaText(en)}</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="support-ticket-heading" className="rounded-2xl border border-line bg-surface-raised p-5">
      <h2 id="support-ticket-heading" className="text-lg font-medium text-ink">
        {tr('有事想講？開一張工單', 'Need help or have feedback? Open a ticket')}
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        {tr(
          '學生、家長同老師都可以用，唔使登入。送出後有回條編號，可以查狀態同回覆。我哋唔會記錄帳戶、IP 或裝置。',
          'Students, parents and teachers can use this without signing in. You get a reference to check status and replies. We do not record your account, IP or device.',
        )}
      </p>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{supportSlaText(en)}</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          {tr('分類', 'Category')}
          <select value={category} onChange={(e) => setCategory(e.target.value as SupportCategory)} className={inputClass}>
            {SUPPORT_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{en ? c.en : c.zh}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium text-ink">
          {tr('你係', 'You are a')}
          <select value={audience} onChange={(e) => setAudience(e.target.value as SupportAudience)} className={inputClass}>
            {SUPPORT_AUDIENCES.map((a) => <option key={a.key} value={a.key}>{en ? a.en : a.zh}</option>)}
          </select>
        </label>
      </div>

      {category === 'safety_privacy' ? (
        <p role="note" className="mt-4 rounded-xl border border-line bg-surface-sunken px-4 py-3 text-sm leading-6 text-ink-soft">
          {tr(
            '緊急安全事項唔好等工單。請即刻搵可信成人，或者打 2896 0000、2382 0000、18288。',
            'Do not wait for a ticket in an urgent safety matter. Tell a trusted adult now, or call 2896 0000, 2382 0000 or 18288.',
          )}
        </p>
      ) : null}

      <label className="mt-4 block text-sm font-medium text-ink">
        {tr('內容', 'Message')}
        <textarea
          value={message}
          maxLength={SUPPORT_MESSAGE_MAX}
          rows={6}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={tr('講明邊一頁、邊一科、發生咩事。唔好寫密碼、卡號或身份證號碼。', 'Say which page or subject, and what happened. Do not include passwords, card numbers or ID numbers.')}
          className={`${inputClass} leading-7`}
        />
      </label>
      <p className="mt-1 text-right text-xs text-ink-muted">{[...message].length}/{SUPPORT_MESSAGE_MAX}</p>

      <label className="mt-3 block text-sm font-medium text-ink">
        {tr('截圖（可選）', 'Screenshot (optional)')}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => void pickFile(e.target.files?.[0])}
          className={`mt-1.5 block w-full min-h-11 rounded-xl border border-line-strong bg-surface-raised px-3 py-2 text-base text-ink ${focusRing}`}
        />
      </label>
      <p className="mt-1 text-xs leading-5 text-ink-muted">
        {attachment
          ? tr(`已準備：${attachmentName}。送出前會重新編碼，去走相片定位資料。`, `Ready: ${attachmentName}. It is re-encoded before sending to remove photo location data.`)
          : tr('截圖會縮細同重新編碼，去走定位資料。唔好上傳有密碼、付款資料或他人私隱嘅圖。', 'Screenshots are resized and re-encoded to remove location data. Do not upload passwords, payment details or someone else’s private information.')}
      </p>
      {attachment ? (
        <button type="button" onClick={() => { setAttachment(null); setAttachmentName('') }} className={`mt-2 min-h-11 text-sm text-ink-soft underline ${focusRing}`}>
          {tr('移除截圖', 'Remove screenshot')}
        </button>
      ) : null}

      <label className="mt-4 block text-sm font-medium text-ink">
        {tr('回覆電郵（可選）', 'Reply email (optional)')}
        <input
          type="email"
          value={contactEmail}
          autoComplete="email"
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder={tr('唔留都可以，用回條編號查回覆', 'Leave blank and use your reference to check replies')}
          className={inputClass}
        />
      </label>
      {contactEmail.trim() ? (
        <label className="mt-3 flex min-h-11 items-start gap-3 text-sm leading-6 text-ink-soft">
          <input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" />
          <span>{tr('我同意 DSE Level Up 用呢個電郵回覆呢張工單。', 'I agree that DSE Level Up may use this email to reply to this ticket.')}</span>
        </label>
      ) : null}

      {/* 蜜罐：真人睇唔到，機械人填咗會被拒。 */}
      <label className="hidden" aria-hidden="true">
        Website
        <input value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" />
      </label>

      <button
        type="button"
        disabled={state === 'sending'}
        onClick={() => void submit()}
        className={`mt-5 inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent disabled:opacity-70 ${focusRing}`}
      >
        {state === 'sending' ? tr('送出緊…', 'Sending…') : tr('送出工單', 'Send ticket')}
      </button>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm leading-6 text-ink-muted">
        {state === 'error' ? <span role="alert">{notice}</span> : notice}
      </p>
    </section>
  )
}
