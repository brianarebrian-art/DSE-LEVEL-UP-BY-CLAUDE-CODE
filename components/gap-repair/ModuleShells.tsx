'use client'

import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { applyExtraTime, readExtraTimeFactor } from '@/lib/gap-repair/extra-time'
import type { ShellFlag } from '@/lib/gap-repair/flags'
import ExtraTimeControl from './ExtraTimeControl'

function DoesNot({ en }: { en: boolean }) {
  return (
    <p className="rounded-lg border border-line bg-surface-sunken p-3 text-sm text-ink-soft">
      {en
        ? 'This shell is not school SBA assessment, does not predict a grade, and does not use AI marking.'
        : '此外殼不是校本評核，不預測等級，也不使用 AI 批改。'}
    </p>
  )
}

function useCountdown(baseSeconds: number) {
  const [factor, setFactor] = useState(1)
  const total = applyExtraTime(baseSeconds, factor as 1 | 1.25 | 1.5 | 2)
  const [left, setLeft] = useState(total)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    setFactor(readExtraTimeFactor())
  }, [])

  useEffect(() => {
    setLeft(total)
  }, [total])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setLeft((value) => (value <= 1 ? 0 : value - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  return { left, running, setRunning, total }
}

function ListeningShell({ en }: { en: boolean }) {
  const [plays, setPlays] = useState(0)
  const [attempted, setAttempted] = useState(false)
  const [speed, setSpeed] = useState(1)
  const maxPlays = 2
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {en
          ? 'Original fixture prompt: listen for the number of times the lamp is mentioned. No copyrighted recording is loaded.'
          : '原創示範：聽出燈被提及的次數。沒有載入受版權保護的錄音。'}
      </p>
      <audio className="w-full" controls={plays < maxPlays} preload="none" aria-label={en ? 'Fixture audio player' : '示範錄音播放器'} />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm"
          disabled={plays >= maxPlays}
          onClick={() => setPlays((n) => n + 1)}
        >
          {en ? `Play (${plays}/${maxPlays})` : `播放（${plays}/${maxPlays}）`}
        </button>
        {[0.75, 1, 1.25].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={speed === value}
            className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm"
            onClick={() => setSpeed(value)}
          >
            {en ? `Speed ${value}` : `速度 ${value}`}
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-muted">{en ? `Current speed: ${speed}` : `目前速度：${speed}`}</p>
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-lg bg-accent-strong px-4 text-sm text-on-accent"
        onClick={() => setAttempted(true)}
      >
        {en ? 'I have attempted this item' : '我已作答此題'}
      </button>
      {attempted ? (
        <p className="text-sm text-ink-soft">
          {en
            ? 'Captions or transcript appear only after an attempt. Fixture transcript: the lamp is mentioned once.'
            : '字幕或文本只在作答後顯示。示範文本：燈被提及一次。'}
        </p>
      ) : (
        <p className="text-sm text-ink-muted">{en ? 'Captions stay hidden until you attempt.' : '作答前不顯示字幕。'}</p>
      )}
    </div>
  )
}

function SpeakingShell({ en }: { en: boolean }) {
  const prep = useCountdown(60)
  const speak = useCountdown(90)
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {en
          ? 'Fixture prompt: describe a quiet place you use to revise. No recording is uploaded or stored.'
          : '示範題目：描述一個你用來溫習的安靜地方。不會上載或儲存錄音。'}
      </p>
      <p className="text-sm">{en ? `Preparation: ${prep.left}s` : `準備時間：${prep.left} 秒`}</p>
      <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm" onClick={() => prep.setRunning(true)}>
        {en ? 'Start preparation timer' : '開始準備計時'}
      </button>
      <p className="text-sm">{en ? `Speaking: ${speak.left}s` : `說話時間：${speak.left} 秒`}</p>
      <button type="button" className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm" onClick={() => speak.setRunning(true)}>
        {en ? 'Start speaking timer' : '開始說話計時'}
      </button>
      <ul className="list-disc pl-5 text-sm text-ink-soft">
        <li>{en ? 'I answered the prompt.' : '我有回應題目。'}</li>
        <li>{en ? 'I gave one example.' : '我有舉一個例子。'}</li>
        <li>{en ? 'I stopped when the timer ended.' : '計時結束時我有停下。'}</li>
      </ul>
    </div>
  )
}

function ChecklistShell({
  en,
  titleZh,
  titleEn,
  itemsZh,
  itemsEn,
}: {
  en: boolean
  titleZh: string
  titleEn: string
  itemsZh: string[]
  itemsEn: string[]
}) {
  const items = en ? itemsEn : itemsZh
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">{en ? titleEn : titleZh}</p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item}>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" className="h-5 w-5" />
              {item}
            </label>
          </li>
        ))}
      </ul>
      <label className="block text-sm">
        <span className="mb-1 block">{en ? 'Reflection, stored on this device only' : '反思，只留在此裝置'}</span>
        <textarea className="min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2" />
      </label>
    </div>
  )
}

function PortfolioShell({ en }: { en: boolean }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {en ? 'Fixture portfolio list. Nothing is shared publicly.' : '示範作品集清單。不會公開分享。'}
      </p>
      {['Study 1', 'Study 2'].map((item) => (
        <label key={item} className="block text-sm">
          <span className="mb-1 block">{en ? `${item} caption` : `${item} 說明`}</span>
          <input className="min-h-11 w-full rounded-lg border border-line px-3" />
        </label>
      ))}
      <ul className="list-disc pl-5 text-sm text-ink-soft">
        <li>{en ? 'Each item has a caption.' : '每件作品有說明。'}</li>
        <li>{en ? 'No public sharing control is offered.' : '不提供公開分享。'}</li>
      </ul>
    </div>
  )
}

function ScaffoldShell({
  en,
  safety,
}: {
  en: boolean
  safety?: boolean
}) {
  return (
    <div className="space-y-3">
      {safety ? (
        <p className="text-sm text-ink-soft">
          {en ? 'Safety note: treat unknown apparatus as unsafe until a teacher confirms the setup.' : '安全提示：未經教師確認的儀器，先當作不安全。'}
        </p>
      ) : null}
      {[
        [en ? 'Question or aim' : '問題或目的', 'aim'],
        [en ? 'Method' : '方法', 'method'],
        [en ? 'Conclusion' : '結論', 'conclusion'],
      ].map(([label, key]) => (
        <label key={key} className="block text-sm">
          <span className="mb-1 block">{label}</span>
          <textarea className="min-h-20 w-full rounded-lg border border-line px-3 py-2" />
        </label>
      ))}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="mb-2 text-left">{en ? 'Data or results table' : '數據或結果表'}</caption>
          <thead>
            <tr>
              <th className="border border-line px-2 py-2 text-left">{en ? 'Item' : '項目'}</th>
              <th className="border border-line px-2 py-2 text-left">{en ? 'Record' : '紀錄'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-line px-2 py-2">{en ? 'Trial 1' : '第一次'}</td>
              <td className="border border-line px-2 py-2">
                <input className="min-h-11 w-full bg-transparent" aria-label={en ? 'Trial 1 record' : '第一次紀錄'} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function ModuleShell({ kind }: { kind: ShellFlag }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const title = useMemo(() => {
    const map: Record<ShellFlag, { zh: string; en: string }> = {
      listening: { zh: '聆聽外殼', en: 'Listening shell' },
      speaking: { zh: '說話外殼', en: 'Speaking shell' },
      performance: { zh: '表演外殼', en: 'Performance shell' },
      creation: { zh: '創作外殼', en: 'Creation shell' },
      portfolio: { zh: '作品集外殼', en: 'Portfolio shell' },
      fieldwork: { zh: '實地考察外殼', en: 'Fieldwork shell' },
      project: { zh: '專題研習外殼', en: 'Project shell' },
      practical: { zh: '實習探究外殼', en: 'Practical shell' },
    }
    return en ? map[kind].en : map[kind].zh
  }, [en, kind])

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface-raised p-5 pb-24">
      <h1 className="text-2xl font-medium">{title}</h1>
      <DoesNot en={en} />
      <ExtraTimeControl />
      {kind === 'listening' ? <ListeningShell en={en} /> : null}
      {kind === 'speaking' ? <SpeakingShell en={en} /> : null}
      {kind === 'performance' ? (
        <ChecklistShell
          en={en}
          titleZh="示範表演任務：以穩定速度讀出一段原創短句。"
          titleEn="Fixture performance task: read an original short line at a steady pace."
          itemsZh={['我有看任務說明。', '我有完成一次練習。']}
          itemsEn={['I read the task brief.', 'I completed one practice run.']}
        />
      ) : null}
      {kind === 'creation' ? (
        <ChecklistShell
          en={en}
          titleZh="示範創作任務：用三個原創意象寫四行。"
          titleEn="Fixture creation task: write four lines using three original images."
          itemsZh={['我有記下三個意象。', '我有完成草稿。']}
          itemsEn={['I noted three images.', 'I finished a draft.']}
        />
      ) : null}
      {kind === 'portfolio' ? <PortfolioShell en={en} /> : null}
      {kind === 'fieldwork' || kind === 'project' ? <ScaffoldShell en={en} /> : null}
      {kind === 'practical' ? <ScaffoldShell en={en} safety /> : null}
    </section>
  )
}
