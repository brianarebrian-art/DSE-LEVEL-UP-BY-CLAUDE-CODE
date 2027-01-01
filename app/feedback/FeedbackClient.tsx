'use client'

import { useState } from 'react'
import {
  A11Y_CHOICES,
  A11Y_IDS,
  COMFORT_AFTER_IDS,
  COMFORT_AFTER_LABEL,
  COMFORT_AFTER_QUESTION,
  COMFORT_DURING_IDS,
  COMFORT_DURING_LABEL,
  COMFORT_DURING_QUESTION,
  COMFORT_HEADING,
  COMFORT_NOTE_LABEL,
  FEATURE_CHOICES,
  FEATURE_IDS,
  FEATURE_LABEL,
  TEXT_MAX,
  WOM_CHANGE_LABEL,
  WOM_DESCRIBE_IDS,
  WOM_DESCRIBE_LABEL,
  WOM_DESCRIBE_QUESTION,
  WOM_HEADING,
  WOM_OTHER_LABEL,
  WOM_RECOMMEND_IDS,
  WOM_RECOMMEND_LABEL,
  WOM_RECOMMEND_QUESTION,
  type A11yChoice,
  type A11yId,
  type ComfortAfter,
  type ComfortDuring,
  type FeatureChoice,
  type FeatureId,
  type WomDescribe,
  type WomRecommend,
  parseGeneralFeedback,
  reflectionCard,
} from '@/lib/generalFeedback'
import GuestProductWriteNote from '@/components/GuestProductWriteNote'
import ReportStatusLookup from '@/components/ReportStatusLookup'
import SupportTicketForm from '@/components/SupportTicketForm'
import { useLocale } from '@/lib/i18n'
import { supportSlaText } from '@/lib/supportSla'

const FEATURE_HINT: Record<FeatureId, { zh: string; en: string }> = {
  just_one_card: { zh: '一撳就做一題', en: 'One press, one question' },
  error_analysis: { zh: '答錯之後自己揀嘅錯因', en: 'The cause you pick after a wrong answer' },
  focus_light: { zh: '做題時周邊淡落', en: 'Dims everything around the question' },
  quiet_mode: { zh: '收起分數、段位同計時', en: 'Hides scores, ranks and the timer' },
  emergency_room: { zh: '考試日前後可以用嘅平靜支援', en: 'A quiet bit of support around exam day' },
  accessibility: { zh: '字級、對比、閱讀尺呢類', en: 'Type size, contrast, reading ruler and the like' },
}

const FEATURE_OPTION: Record<FeatureChoice, { zh: string; en: string }> = {
  not_tried: { zh: '未試過', en: 'Not tried' },
  helped_a_bit: { zh: '有啲幫助', en: 'Helped a bit' },
  very_useful: { zh: '好有用', en: 'Really useful' },
  not_for_me: { zh: '唔啱我', en: 'Not my way' },
}

const A11Y_OPTION: Record<A11yChoice, { zh: string; en: string }> = {
  not_tried: { zh: '未試過', en: 'Not tried' },
  comfortable: { zh: '用得順', en: 'Comfortable' },
  some_friction: { zh: '有啲阻滯', en: 'Some friction' },
  not_for_me: { zh: '唔適用', en: 'Not for me' },
}

const A11Y_QUESTION: Record<A11yId, { zh: string; en: string }> = {
  contrast: { zh: '對比（字同背景）', en: 'Contrast (text and background)' },
  keyboard: { zh: '鍵盤操作', en: 'Keyboard' },
  screen_reader: { zh: '螢幕閱讀器', en: 'Screen reader' },
  reduced_motion: { zh: '減少動態', en: 'Reduced motion' },
}

type Status = 'idle' | 'sending' | 'error'

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'

function choiceClass(on: boolean): string {
  return `inline-flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm transition-colors motion-reduce:transition-none ${focusRing} ${
    on ? 'border-accent bg-accent/10 text-ink' : 'border-line-strong text-ink-soft hover:border-accent'
  }`
}

function NoteField({
  id,
  label,
  value,
  onChange,
  disabled,
  rows,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  rows: number
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-ink">
        {label}
      </label>
      <textarea
        id={id}
        name={id}
        value={value}
        maxLength={TEXT_MAX}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        autoComplete="off"
        className={`mt-2 w-full rounded-xl border border-line-strong bg-surface-raised px-3 py-2 text-base leading-7 text-ink ${focusRing}`}
      />
    </div>
  )
}

function ChoiceRow<T extends string>({
  legend,
  choices,
  labels,
  pressed,
  onPick,
  disabled,
  en,
}: {
  legend: string
  choices: readonly T[]
  labels: Record<T, { zh: string; en: string }>
  pressed: (choice: T) => boolean
  onPick: (choice: T) => void
  disabled: boolean
  en: boolean
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="text-sm text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {choices.map((choice) => {
          const on = pressed(choice)
          return (
            <button key={choice} type="button" aria-pressed={on} onClick={() => onPick(choice)} className={choiceClass(on)}>
              {labels[choice][en ? 'en' : 'zh']}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export default function FeedbackClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [features, setFeatures] = useState<Partial<Record<FeatureId, FeatureChoice>>>({})
  const [a11y, setA11y] = useState<Partial<Record<A11yId, A11yChoice>>>({})
  const [a11yNote, setA11yNote] = useState('')
  const [comfortDuring, setComfortDuring] = useState<ComfortDuring | undefined>()
  const [comfortAfter, setComfortAfter] = useState<ComfortAfter[]>([])
  const [comfortNote, setComfortNote] = useState('')
  const [womRecommend, setWomRecommend] = useState<WomRecommend | undefined>()
  const [womDescribe, setWomDescribe] = useState<WomDescribe[]>([])
  const [womOther, setWomOther] = useState('')
  const [womChange, setWomChange] = useState('')
  const [hadMoment, setHadMoment] = useState(false)
  const [ahaText, setAhaText] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [notice, setNotice] = useState('')
  const [needsSignIn, setNeedsSignIn] = useState(false)
  const [card, setCard] = useState<{ title: string; text: string } | null>(null)
  const [copyNote, setCopyNote] = useState('')

  const tr = (zh: string, english: string) => (en ? english : zh)

  const submit = async () => {
    if (status === 'sending') return
    setNotice('')
    setNeedsSignIn(false)
    const parsed = parseGeneralFeedback({
      features,
      accessibility: { answers: a11y, note: a11yNote },
      comfort: { during: comfortDuring, after_wrong: comfortAfter, note: comfortNote },
      word_of_mouth: {
        recommend: womRecommend,
        describe: womDescribe,
        other: womDescribe.includes('other') ? womOther : '',
        change: womChange,
      },
      aha: { had_moment: hadMoment, text: ahaText },
      locale: en ? 'en' : 'zh',
    })
    if (!parsed.ok) {
      setStatus('idle')
      setNotice(
        parsed.error === 'too long'
          ? tr('呢句太長，收短少少再送。', 'That note is a bit long. Shorten it, then send again.')
          : parsed.error === 'empty'
            ? tr('可以揀一項，或者寫一句。唔填都可以離開。', 'Pick one thing, or write a sentence. Leaving it blank is fine too.')
            : tr('有一項對唔上，再揀一次就得。', 'One answer did not fit. Pick it again.'),
      )
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/feedback-general', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(parsed.value),
      })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null
      if (res.status === 401 || data?.error === 'unauthenticated') {
        setStatus('idle')
        setNeedsSignIn(true)
        return
      }
      if (res.ok && data?.ok === true) {
        setCard(reflectionCard(parsed.value, en ? 'en' : 'zh'))
        setStatus('idle')
        return
      }
      setStatus('error')
      setNotice(
        res.status === 503 || data?.error === 'unavailable'
          ? tr('而家收唔到。你寫嘅字仲喺呢度，遲啲可以再試。', 'We could not take it just now. What you wrote is still here. You can try later.')
          : data?.error === 'too long'
            ? tr('呢句太長，收短少少再送。', 'That note is a bit long. Shorten it, then send again.')
            : data?.error === 'empty'
              ? tr('可以揀一項，或者寫一句。唔填都可以離開。', 'Pick one thing, or write a sentence. Leaving it blank is fine too.')
              : tr('傳送唔到。你寫嘅字仲喺呢度，可以再試一次。', 'That did not go through. What you wrote is still here. You can try again.'),
      )
    } catch {
      setStatus('error')
      setNotice(tr('傳送唔到。你寫嘅字仲喺呢度，可以再試一次。', 'That did not go through. What you wrote is still here. You can try again.'))
    }
  }

  const copyCard = async (payload: { title: string; text: string }) => {
    const note = `${payload.title}\n${payload.text}`
    try {
      await navigator.clipboard.writeText(note)
      setCopyNote(tr('抄咗。呢張卡冇分數。', 'Copied. This card has no score.'))
    } catch {
      setCopyNote(tr('抄唔到。你可以自己選取上面嗰句。', 'Could not copy. You can select the sentence above.'))
    }
  }

  const shareCard = async (payload: { title: string; text: string }) => {
    if (typeof navigator.share !== 'function') {
      await copyCard(payload)
      return
    }
    try {
      await navigator.share({ title: payload.title, text: payload.text })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return
      setCopyNote(tr('分享唔到。可以改為抄低上面嗰句。', 'Could not share. You can copy the sentence above instead.'))
    }
  }

  if (card) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <p className="text-sm text-ink-muted">{tr('多謝你講。以下係你自己嘅一句，可以抄或者分享。', 'Thank you for telling us. Here is your own sentence. You can copy or share it.')}</p>
        <article aria-live="polite" className="mt-4 rounded-2xl border border-line bg-surface-raised p-6">
          <p className="text-sm text-ink-muted">{tr('呢張卡冇分數', 'No score on this card')}</p>
          <h1 className="mt-2 font-serif text-3xl leading-tight text-ink">{card.title}</h1>
          <p className="mt-4 whitespace-pre-wrap text-base leading-7 text-ink-soft">{card.text}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyCard(card)}
              className={`inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover motion-reduce:transition-none ${focusRing}`}
            >
              {tr('抄低呢句', 'Copy this note')}
            </button>
            <button
              type="button"
              onClick={() => shareCard(card)}
              className={`inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 text-sm text-ink-soft transition-colors hover:border-accent motion-reduce:transition-none ${focusRing}`}
            >
              {tr('分享呢句', 'Share this note')}
            </button>
          </div>
          {copyNote && (
            <p role="status" className="mt-3 text-sm text-ink-muted">
              {copyNote}
            </p>
          )}
          <p className="mt-4 text-sm text-ink-muted">{supportSlaText(en)}</p>
          <p className="mt-2 text-sm text-ink-muted">{tr('可以關閉呢頁。', 'You can close this page.')}</p>
        </article>
        <div className="mt-6">
          <ReportStatusLookup />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="font-serif text-3xl leading-tight text-ink sm:text-4xl">{tr('意見回饋', 'Feedback')}</h1>
        <p className="mt-3 text-base leading-7 text-ink-soft">
          {tr(
            '上面工單唔使登入，送出有回條編號。下面功能意見表可以唔填；想保存嗰部分，請先用 Google 登入，未登入送出唔會寫入。基本功能免費，冇廣告。',
            'The ticket above needs no sign-in and gives you a reference. The feature feedback form below is optional; sign in with Google first to save that part, otherwise sending it writes nothing. Core features are free, with no ads.',
          )}
        </p>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          {tr('慢慢揀就得，冇快慢之分。', 'Take your time. There is no pace to keep.')}
        </p>
        <p className="mt-3 rounded-xl border border-line bg-surface-sunken px-4 py-3 text-sm leading-6 text-ink-soft">{supportSlaText(en)} {tr('下面功能意見表唔會逐一回覆；要回覆或查進度，請用上面工單。懷疑題目答案錯，亦可用題目下面回報掣。', 'The feature feedback form below does not get individual replies; use the ticket above for a reply or progress. For a possible wrong answer, you can also use the report button under the question.')}</p>
      </header>

      {/* 報錯回條查詢放喺表格之前：查狀態嘅學生唔使填意見先搵到入口。
          同報錯對話框共用同一元件，狀態講法一致。 */}
      <div className="mb-6">
        <SupportTicketForm />
      </div>
      <div className="mb-10">
        <ReportStatusLookup />
      </div>

      <form
        className="space-y-10"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <section aria-labelledby="features-heading" className="space-y-6">
          <div>
            <h2 id="features-heading" className="text-lg font-medium text-ink">
              {tr('邊啲功能對你有用', 'Which parts helped')}
            </h2>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              {tr('每項都可以唔揀。揀咗再撳一次就取消。', 'You can skip any of these. Press a choice again to clear it.')}
            </p>
          </div>
          {FEATURE_IDS.map((id) => (
            <fieldset key={id} disabled={status === 'sending'} className="min-w-0">
              <legend className="text-sm text-ink">
                {FEATURE_LABEL[id][en ? 'en' : 'zh']}
                <span className="mt-0.5 block text-xs text-ink-muted">{FEATURE_HINT[id][en ? 'en' : 'zh']}</span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {FEATURE_CHOICES.map((choice) => {
                  const on = features[id] === choice
                  return (
                    <button
                      key={choice}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFeatures((prev) => ({ ...prev, [id]: prev[id] === choice ? undefined : choice }))}
                      className={choiceClass(on)}
                    >
                      {FEATURE_OPTION[choice][en ? 'en' : 'zh']}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
        </section>

        <section aria-labelledby="a11y-heading" className="space-y-6 rounded-2xl border border-line bg-surface-sunken/60 p-4 sm:p-5">
          <div>
            <h2 id="a11y-heading" className="text-lg font-medium text-ink">
              {tr('無障礙', 'Accessibility')}
            </h2>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              {tr('呢部分同上面分開。用唔到嘅項目，揀「唔適用」或者留空都得。', 'This part is separate. If something does not apply, pick “Not for me” or leave it blank.')}
            </p>
          </div>
          {A11Y_IDS.map((id) => (
            <fieldset key={id} disabled={status === 'sending'} className="min-w-0">
              <legend className="text-sm text-ink">{A11Y_QUESTION[id][en ? 'en' : 'zh']}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {A11Y_CHOICES.map((choice) => {
                  const on = a11y[id] === choice
                  return (
                    <button
                      key={choice}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setA11y((prev) => ({ ...prev, [id]: prev[id] === choice ? undefined : choice }))}
                      className={choiceClass(on)}
                    >
                      {A11Y_OPTION[choice][en ? 'en' : 'zh']}
                    </button>
                  )
                })}
              </div>
            </fieldset>
          ))}
          <NoteField
            id="feedback-a11y-note"
            label={tr('想補充一句（可以留空）', 'Add a sentence (optional)')}
            value={a11yNote}
            onChange={setA11yNote}
            disabled={status === 'sending'}
            rows={3}
          />
        </section>

        <section aria-labelledby="comfort-heading" className="space-y-6">
          <div>
            <h2 id="comfort-heading" className="text-lg font-medium text-ink">
              {tr(COMFORT_HEADING.zh, COMFORT_HEADING.en)}
            </h2>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              {tr('每項都可以唔揀。揀咗再撳一次就取消。', 'You can skip any of these. Press a choice again to clear it.')}
            </p>
          </div>
          <ChoiceRow
            legend={tr(COMFORT_DURING_QUESTION.zh, COMFORT_DURING_QUESTION.en)}
            choices={COMFORT_DURING_IDS}
            labels={COMFORT_DURING_LABEL}
            pressed={(choice) => comfortDuring === choice}
            onPick={(choice) => setComfortDuring((prev) => (prev === choice ? undefined : choice))}
            disabled={status === 'sending'}
            en={en}
          />
          <ChoiceRow
            legend={tr(COMFORT_AFTER_QUESTION.zh, COMFORT_AFTER_QUESTION.en)}
            choices={COMFORT_AFTER_IDS}
            labels={COMFORT_AFTER_LABEL}
            pressed={(choice) => comfortAfter.includes(choice)}
            onPick={(choice) =>
              setComfortAfter((prev) => (prev.includes(choice) ? prev.filter((item) => item !== choice) : [...prev, choice]))
            }
            disabled={status === 'sending'}
            en={en}
          />
          <NoteField
            id="feedback-comfort-note"
            label={tr(COMFORT_NOTE_LABEL.zh, COMFORT_NOTE_LABEL.en)}
            value={comfortNote}
            onChange={setComfortNote}
            disabled={status === 'sending'}
            rows={3}
          />
        </section>

        <section aria-labelledby="wom-heading" className="space-y-6">
          <div>
            <h2 id="wom-heading" className="text-lg font-medium text-ink">
              {tr(WOM_HEADING.zh, WOM_HEADING.en)}
            </h2>
            <p className="mt-1 text-sm leading-6 text-ink-muted">
              {tr('每項都可以唔揀。揀咗再撳一次就取消。', 'You can skip any of these. Press a choice again to clear it.')}
            </p>
          </div>
          <ChoiceRow
            legend={tr(WOM_RECOMMEND_QUESTION.zh, WOM_RECOMMEND_QUESTION.en)}
            choices={WOM_RECOMMEND_IDS}
            labels={WOM_RECOMMEND_LABEL}
            pressed={(choice) => womRecommend === choice}
            onPick={(choice) => setWomRecommend((prev) => (prev === choice ? undefined : choice))}
            disabled={status === 'sending'}
            en={en}
          />
          <ChoiceRow
            legend={tr(WOM_DESCRIBE_QUESTION.zh, WOM_DESCRIBE_QUESTION.en)}
            choices={WOM_DESCRIBE_IDS}
            labels={WOM_DESCRIBE_LABEL}
            pressed={(choice) => womDescribe.includes(choice)}
            onPick={(choice) =>
              setWomDescribe((prev) => (prev.includes(choice) ? prev.filter((item) => item !== choice) : [...prev, choice]))
            }
            disabled={status === 'sending'}
            en={en}
          />
          {womDescribe.includes('other') && (
            <NoteField
              id="feedback-wom-other"
              label={tr(WOM_OTHER_LABEL.zh, WOM_OTHER_LABEL.en)}
              value={womOther}
              onChange={setWomOther}
              disabled={status === 'sending'}
              rows={2}
            />
          )}
          <NoteField
            id="feedback-return-note"
            label={tr(WOM_CHANGE_LABEL.zh, WOM_CHANGE_LABEL.en)}
            value={womChange}
            onChange={setWomChange}
            disabled={status === 'sending'}
            rows={3}
          />
        </section>

        <section aria-labelledby="aha-heading" className="space-y-3">
          <h2 id="aha-heading" className="text-lg font-medium text-ink">
            {tr('原來係咁', 'Oh, so that’s how')}
          </h2>
          <p className="text-sm leading-6 text-ink-muted">
            {tr('如果有個瞬間令你明白多咗少少，可以講。冇都完全冇問題。', 'If a moment made something click, you can say so. Nothing is wrong if there was not one.')}
          </p>
          <button
            type="button"
            aria-pressed={hadMoment}
            disabled={status === 'sending'}
            onClick={() => setHadMoment((value) => !value)}
            className={choiceClass(hadMoment)}
          >
            {tr('有過原來係咁嘅瞬間', 'I have had an “oh, so that’s how” moment')}
          </button>
          <NoteField
            id="feedback-aha-note"
            label={tr('如果想講，可以寫低嗰一下（可以留空）', 'If you want to, write that moment (optional)')}
            value={ahaText}
            onChange={setAhaText}
            disabled={status === 'sending'}
            rows={4}
          />
        </section>

        <div>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={status === 'sending'}
            className={`inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-default disabled:opacity-70 motion-reduce:transition-none ${focusRing}`}
          >
            {status === 'sending' ? tr('送出緊', 'Sending') : tr('送出意見', 'Send feedback')}
          </button>
          {needsSignIn ? <GuestProductWriteNote en={en} /> : null}
          <p aria-live="polite" className="mt-3 min-h-5 text-sm leading-6 text-ink-muted">
            {notice}
          </p>
        </div>
      </form>
    </div>
  )
}

