'use client'

import { useId, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { supportCategoryLabel } from '@/lib/supportTicket'

// 報錯回條狀態查詢 —— 報錯對話框同 /feedback 共用呢一個元件，兩處講法一致。
//
// 回條編號係提交報錯後派嘅不可猜 UUID（question_reports.reference），
// 唔係順序數字 id：數字 id 可以逐個試，查到其他人嘅報告存唔存在。
// 呢度只顯示 endpoint 回嘅狀態同報告日期，唔顯示報告內容、題目或個人資料。
// 狀態值以 app/api/report/status/route.ts 回傳為準：
// received（已收到）／checking（核查中）／fixed（已修正）／
// no_change（查證後不作修改）。endpoint 回其他值就講明顯示唔到，唔估。

const REFERENCE_FORMAT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const REPORT_EMAIL = 'dselevelup@gmail.com'

type LookupState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; status: string; createdAt: string | null; category?: string; reply?: string | null; updatedAt?: string | null }

const STATUS_COPY: Record<string, { zh: string; en: string; zhDetail: string; enDetail: string }> = {
  received: {
    zh: '已收到',
    en: 'Received',
    zhDetail: '我哋收到報告，仲未有結果。',
    enDetail: 'We have your report. There is no outcome yet.',
  },
  checking: {
    zh: '核查中',
    en: 'Being checked',
    zhDetail: '報告處理緊，未有最終結果。',
    enDetail: 'Your report is being worked on. There is no final outcome yet.',
  },
  fixed: {
    zh: '已修正',
    en: 'Fixed',
    zhDetail: '條題已經處理：修正或者落架。',
    enDetail: 'The question has been handled: fixed or withdrawn.',
  },
  waiting_user: {
    zh: '等你補充',
    en: 'Waiting for your reply',
    zhDetail: '我哋回覆咗，請睇下面內容。',
    enDetail: 'We replied. Please read the reply below.',
  },
  resolved: {
    zh: '已處理',
    en: 'Resolved',
    zhDetail: '呢張工單已經處理。',
    enDetail: 'This ticket has been handled.',
  },
  closed: {
    zh: '已關閉',
    en: 'Closed',
    zhDetail: '呢張工單已經關閉。',
    enDetail: 'This ticket is closed.',
  },
  no_change: {
    zh: '查證後不作修改',
    en: 'Checked, no change',
    zhDetail: '查過之後，條題維持原樣。',
    enDetail: 'After checking, the question stays as it is.',
  },
}

export default function ReportStatusLookup({
  headingLevel = 2,
}: {
  /** 對話框入面標題係 h2，呢度用 h3；/feedback 頁用 h2。 */
  headingLevel?: 2 | 3
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const inputId = useId()
  const [reference, setReference] = useState('')
  const [state, setState] = useState<LookupState>({ kind: 'idle' })

  const tr = (zh: string, english: string) => (en ? english : zh)
  const Heading = headingLevel === 3 ? 'h3' : 'h2'

  const lookup = async () => {
    const ref = reference.trim()
    if (!ref) {
      setState({ kind: 'error', message: tr('請先輸入回條編號。', 'Enter your reference first.') })
      return
    }
    // 舊版派過純數字編號（資料表順序 id）。嗰種編號網上查唔到，
    // 要講明，唔可以扮「搵唔到紀錄」令學生以為報告唔見咗。
    if (/^\d+$/.test(ref)) {
      setState({
        kind: 'error',
        message: tr(
          `呢個係舊格式編號（純數字），網上查唔到。請保留編號，電郵 ${REPORT_EMAIL} 查詢。`,
          `That is an old-format reference (digits only), so it cannot be checked online. Keep it and email ${REPORT_EMAIL} to ask.`,
        ),
      })
      return
    }
    if (!REFERENCE_FORMAT.test(ref)) {
      setState({
        kind: 'error',
        message: tr(
          '編號格式唔啱，請核對有冇抄漏或者多咗字。回條編號係一串用連字號分隔嘅字元。',
          'That reference format looks wrong. Check for missing or extra characters. A reference is a string split by hyphens.',
        ),
      })
      return
    }
    setState({ kind: 'loading' })
    try {
      let res = await fetch(`/api/support-ticket/status?ref=${encodeURIComponent(ref)}`, {
        credentials: 'same-origin',
        headers: { accept: 'application/json' },
      })
      let data = (await res.json().catch(() => null)) as {
        status?: string
        createdAt?: string
        category?: string
        reply?: string | null
        updatedAt?: string
        error?: string
      } | null
      if (res.status === 404) {
        res = await fetch(`/api/report/status?ref=${encodeURIComponent(ref)}`, {
          credentials: 'same-origin',
          headers: { accept: 'application/json' },
        })
        data = (await res.json().catch(() => null)) as typeof data
      }
      if (res.status === 404 || data?.error === 'not_found') {
        setState({
          kind: 'error',
          message: tr(
            '搵唔到呢個編號。編號可能唔正確，或者未有紀錄。請核對抄寫。呢度唔會顯示任何人嘅報告內容。',
            'That reference was not found. It may be incorrect, or there may be no record yet. Please check what you typed. This page never shows anyone’s report content.',
          ),
        })
        return
      }
      if (!res.ok || typeof data?.status !== 'string') {
        setState({
          kind: 'error',
          message: tr(
            '而家查唔到，請遲啲再試。編號唔使重新申請，保留住就得。',
            'We cannot check just now. Please try again later. Keep your reference; you do not need a new one.',
          ),
        })
        return
      }
      setState({
        kind: 'done',
        status: data.status,
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : null,
        category: typeof data.category === 'string' ? data.category : undefined,
        reply: typeof data.reply === 'string' ? data.reply : null,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
      })
    } catch {
      setState({
        kind: 'error',
        message: tr(
          '而家查唔到，請遲啲再試。編號唔使重新申請，保留住就得。',
          'We cannot check just now. Please try again later. Keep your reference; you do not need a new one.',
        ),
      })
    }
  }

  const doneCopy = state.kind === 'done' ? STATUS_COPY[state.status] : undefined
  const reportDate =
    state.kind === 'done' && state.createdAt
      ? new Intl.DateTimeFormat(en ? 'en-GB' : 'zh-HK', {
          dateStyle: 'medium',
          timeZone: 'Asia/Hong_Kong',
        }).format(new Date(state.createdAt))
      : null

  return (
    <section aria-labelledby={`${inputId}-heading`} className="rounded-2xl border border-line bg-surface-sunken/60 p-4">
      <Heading id={`${inputId}-heading`} className="text-sm font-medium text-ink">
        {tr('查工單／報錯狀態', 'Check ticket or report status')}
      </Heading>
      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
        {tr(
          '輸入工單或報錯回條編號。呢度顯示狀態、日期同工單回覆，唔顯示你寫嘅內容、電郵或附件。唔使登入。',
          'Enter a ticket or report reference. This shows status, dates and any ticket reply, never your message, email or attachment. No sign-in needed.',
        )}
      </p>
      <label htmlFor={inputId} className="mt-3 block text-xs font-medium text-ink-soft">
        {tr('回條編號', 'Reference')}
      </label>
      <div className="mt-1.5 flex flex-wrap gap-2">
        <input
          id={inputId}
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              void lookup()
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={tr('貼上回條編號', 'Paste your reference')}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 font-mono text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        />
        <button
          type="button"
          onClick={() => void lookup()}
          disabled={state.kind === 'loading'}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent-strong px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {state.kind === 'loading' ? tr('查詢緊…', 'Checking…') : tr('查詢', 'Check')}
        </button>
      </div>
      <div aria-live="polite" className="mt-2 text-xs leading-relaxed">
        {state.kind === 'error' ? (
          <p role="alert" className="text-rose">
            {state.message}
          </p>
        ) : state.kind === 'done' ? (
          doneCopy ? (
            <p className="text-ink-soft">
              <span className="font-medium text-ink">
                {tr('狀態：', 'Status: ')}
                {en ? doneCopy.en : doneCopy.zh}
              </span>
              {' — '}
              {en ? doneCopy.enDetail : doneCopy.zhDetail}
              {reportDate ? (
                <>
                  {' '}
                  {tr(`報告日期：${reportDate}。`, `Report date: ${reportDate}.`)}
                </>
              ) : null}
              {state.category ? <> {tr(`分類：${supportCategoryLabel(state.category, false)}。`, `Category: ${supportCategoryLabel(state.category, true)}.`)} </> : null}
              {state.reply ? <span className="mt-2 block whitespace-pre-wrap rounded-lg bg-surface px-3 py-2 text-ink">{tr('回覆：', 'Reply: ')}{state.reply}</span> : null}
            </p>
          ) : (
            <p role="alert" className="text-rose">
              {tr(
                '搵到呢個編號，但狀態暫時顯示唔到。請遲啲再試，或者電郵查詢。',
                'That reference exists, but its status cannot be shown just now. Please try again later, or ask by email.',
              )}
            </p>
          )
        ) : null}
      </div>
    </section>
  )
}
