'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/i18n'
import {
  COPY,
  QUESTIONS,
  showCopy,
} from '@/lib/preview-research/instrument'
import type { StoredPreviewResponse } from '@/lib/preview-research/parse'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function answerText(response: StoredPreviewResponse, en: boolean): { prompt: string; value: string }[] {
  return QUESTIONS.map((question) => {
    const prompt = showCopy(question.prompt, en)
    if (question.id === 'label') return { prompt, value: String(response.answers.label) }
    if (question.id === 'note') return { prompt, value: response.answers.note ?? '' }
    const selected = question.options?.find((option) => {
      if (question.id === 'entry') return option.id === response.answers.entry
      if (question.id === 'returnTask') return option.id === response.answers.returnTask
      return option.id === response.answers.again
    })
    return { prompt, value: selected ? showCopy(selected.label, en) : '' }
  })
}

export default function ReviewBoard({
  responses,
  focusId,
  storageError,
}: {
  responses: StoredPreviewResponse[]
  focusId?: string
  storageError?: string
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const router = useRouter()
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const shown = focusId ? responses.filter((row) => row.id === focusId) : responses

  async function remove(id: string) {
    setNotice('')
    try {
      const res = await fetch(`/api/dev/research/responses/${id}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      })
      if (!res.ok) {
        setNotice(showCopy(COPY.deleteFailed, en))
        return
      }
      setPendingId(null)
      if (focusId) {
        router.push('/dev/research/review')
        return
      }
      setNotice(showCopy(COPY.deleted, en))
      router.refresh()
    } catch {
      setNotice(showCopy(COPY.deleteFailed, en))
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-muted">{showCopy(COPY.homeKicker, en)}</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-ink">{showCopy(COPY.reviewTitle, en)}</h1>
      <p className="mt-3 text-sm leading-6 text-ink-soft">{showCopy(COPY.reviewLead, en)}</p>
      <p className="mt-2 text-sm leading-6 text-ink-muted">{showCopy(COPY.storageRule, en)}</p>
      <Link href="/dev/research" className={`mt-4 inline-flex min-h-11 items-center text-sm text-ink underline ${focusRing}`}>
        {showCopy(COPY.backToIndex, en)}
      </Link>
      {notice && <p role="status" className="mt-4 text-sm text-ink">{notice}</p>}
      {storageError && <p role="alert" className="mt-4 text-sm leading-6 text-ink">{showCopy(COPY.unavailable, en)}</p>}
      {!storageError && shown.length === 0 && <p className="mt-6 text-sm text-ink-soft">{showCopy(COPY.empty, en)}</p>}
      <ul className="mt-6 space-y-4">
        {shown.map((response) => (
          <li key={response.id} className="rounded-2xl border border-line bg-surface-raised p-5">
            <p className="text-sm text-ink-muted">
              {showCopy(COPY.submittedAt, en)}{' '}
              <time dateTime={response.submittedAt}>{response.submittedAt}</time>
            </p>
            {response.noteRedacted && <p className="mt-2 text-sm text-ink">{showCopy(COPY.redactedFlag, en)}</p>}
            <dl className="mt-3 space-y-3">
              {answerText(response, en).map((row) => (
                <div key={row.prompt}>
                  <dt className="text-sm text-ink-muted">{row.prompt}</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink">{row.value || (en ? '(left blank)' : '（留空）')}</dd>
                </div>
              ))}
            </dl>
            {!focusId && (
              <Link href={`/dev/research/review/${response.id}`} className={`mt-3 inline-flex min-h-11 items-center text-sm text-ink underline ${focusRing}`}>
                {showCopy(COPY.openDetail, en)}
              </Link>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {pendingId === response.id ? (
                <>
                  <button type="button" onClick={() => void remove(response.id)} className={`inline-flex min-h-11 items-center rounded-xl border border-line-strong px-3 text-sm text-ink ${focusRing}`}>
                    {showCopy(COPY.confirmDelete, en)}
                  </button>
                  <button type="button" onClick={() => setPendingId(null)} className={`inline-flex min-h-11 items-center rounded-xl px-3 text-sm text-ink-soft ${focusRing}`}>
                    {showCopy(COPY.cancelDelete, en)}
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setPendingId(response.id)} className={`inline-flex min-h-11 items-center rounded-xl border border-line px-3 text-sm text-ink-soft ${focusRing}`}>
                  {showCopy(COPY.delete, en)}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
