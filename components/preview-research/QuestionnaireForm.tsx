'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLocale } from '@/lib/i18n'
import {
  CONSENT_POINTS,
  CONSENT_VERSION,
  COPY,
  PREVIEW_SURVEY_ID,
  PREVIEW_SURVEY_PATH,
  QUESTIONS,
  showCopy,
} from '@/lib/preview-research/instrument'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

export default function QuestionnaireForm() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const router = useRouter()
  const [consent, setConsent] = useState(false)
  const [entry, setEntry] = useState('')
  const [label, setLabel] = useState('')
  const [returnTask, setReturnTask] = useState('')
  const [again, setAgain] = useState('')
  const [note, setNote] = useState('')
  const [notice, setNotice] = useState('')
  const [sending, setSending] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    setNotice('')
    setSending(true)
    try {
      const res = await fetch('/api/dev/research/responses', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          surveyId: PREVIEW_SURVEY_ID,
          consent,
          consentVersion: CONSENT_VERSION,
          locale: en ? 'en' : 'zh',
          answers: {
            entry,
            label: label === '' ? undefined : Number(label),
            returnTask,
            again,
            note,
          },
        }),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
      if (res.ok && data?.ok === true) {
        router.push(`${PREVIEW_SURVEY_PATH}/thanks`)
        return
      }
      const error = data?.error
      setNotice(
        error === 'consent_required'
          ? showCopy(COPY.errorConsent, en)
          : error === 'too_long'
            ? showCopy(COPY.errorTooLong, en)
            : error === 'invalid'
              ? showCopy(COPY.errorInvalid, en)
              : error === 'storage_not_provisioned'
                ? showCopy(COPY.errorUnprovisioned, en)
                : showCopy(COPY.errorGeneric, en),
      )
      setSending(false)
    } catch {
      setNotice(showCopy(COPY.errorGeneric, en))
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm text-ink-muted">{showCopy(COPY.homeKicker, en)}</p>
      <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl">{showCopy(COPY.formTitle, en)}</h1>
      <p className="mt-3 text-base leading-7 text-ink-soft">{showCopy(COPY.formLead, en)}</p>
      <p className="mt-3 text-sm leading-6 text-ink-muted">{showCopy(COPY.storageRule, en)}</p>
      <Link href="/dev/research" className={`mt-4 inline-flex min-h-11 items-center text-sm text-ink underline ${focusRing}`}>
        {showCopy(COPY.backToIndex, en)}
      </Link>
      <form className="mt-8 space-y-8" autoComplete="off" onSubmit={(event) => void onSubmit(event)}>
        <section className="rounded-2xl border border-line bg-surface-raised p-6" aria-labelledby="consent-heading">
          <h2 id="consent-heading" className="text-lg font-medium text-ink">{showCopy(COPY.consentHeading, en)}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-ink-soft">
            {CONSENT_POINTS.map((point) => (
              <li key={point.en}>{showCopy(point, en)}</li>
            ))}
          </ul>
          <label className="mt-4 flex items-start gap-3 text-sm leading-6 text-ink">
            <input
              type="checkbox"
              className={`mt-1 h-4 w-4 ${focusRing}`}
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>{showCopy(COPY.consentCheck, en)}</span>
          </label>
        </section>

        {QUESTIONS.map((question) => {
          const legendId = `q-${question.id}`
          return (
            <fieldset key={question.id} className="space-y-3" aria-labelledby={legendId}>
              <legend id={legendId} className="text-lg font-medium text-ink">
                {showCopy(question.prompt, en)}
                <span className="ml-2 text-sm font-normal text-ink-muted">
                  {question.required ? showCopy(COPY.requiredMark, en) : showCopy(COPY.optionalMark, en)}
                </span>
              </legend>
              <p className="text-sm leading-6 text-ink-muted">{showCopy(question.help, en)}</p>
              {question.id === 'label' && (
                <div className="flex flex-wrap gap-2">
                  {['1', '2', '3', '4', '5'].map((score) => (
                    <label key={score} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm text-ink">
                      <input
                        type="radio"
                        name="label"
                        value={score}
                        checked={label === score}
                        onChange={() => setLabel(score)}
                        className={focusRing}
                      />
                      {score}
                    </label>
                  ))}
                </div>
              )}
              {question.id === 'note' && (
                <textarea
                  name="preview-note"
                  autoComplete="off"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={4}
                  className={`w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink ${focusRing}`}
                />
              )}
              {question.options && (
                <div className="space-y-2">
                  {question.options.map((option) => (
                    <label key={option.id} className="flex min-h-11 items-center gap-3 text-sm text-ink">
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={
                          question.id === 'entry'
                            ? entry === option.id
                            : question.id === 'returnTask'
                              ? returnTask === option.id
                              : again === option.id
                        }
                        onChange={() => {
                          if (question.id === 'entry') setEntry(option.id)
                          else if (question.id === 'returnTask') setReturnTask(option.id)
                          else setAgain(option.id)
                        }}
                        className={focusRing}
                      />
                      {showCopy(option.label, en)}
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
          )
        })}

        {notice && (
          <p role="alert" className="text-sm leading-6 text-ink">
            {notice}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className={`inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent disabled:opacity-60 ${focusRing}`}
        >
          {sending ? showCopy(COPY.sending, en) : showCopy(COPY.submit, en)}
        </button>
      </form>
    </div>
  )
}
