'use client'

import { useEffect, useRef, useState } from 'react'
import { Wind, Square } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 4-7-8 呼吸法（Sarah/駐校社工 — 情緒急救）。吸氣 4 秒 → 屏息 7 秒 → 呼氣 8 秒。
// 純 CSS transition 驅動（無新依賴）；溫和色系，配合平台 gentle 品牌。
// 明確定位：簡單放鬆練習，並非醫療或心理治療服務。

type Phase = 'idle' | 'in' | 'hold' | 'out'

const PHASE_MS: Record<Exclude<Phase, 'idle'>, number> = { in: 4000, hold: 7000, out: 8000 }
const NEXT: Record<Exclude<Phase, 'idle'>, Exclude<Phase, 'idle'>> = { in: 'hold', hold: 'out', out: 'in' }

export default function BreathingExercise() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [phase, setPhase] = useState<Phase>('idle')
  const [rounds, setRounds] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (phase === 'idle') return
    timer.current = setTimeout(() => {
      if (phase === 'out') setRounds((r) => r + 1)
      setPhase(NEXT[phase])
    }, PHASE_MS[phase])
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [phase])

  const stop = () => {
    if (timer.current) clearTimeout(timer.current)
    setPhase('idle')
    setRounds(0)
  }

  const label =
    phase === 'in'
      ? en ? 'Breathe in… (4s)' : '吸氣⋯⋯（4 秒）'
      : phase === 'hold'
        ? en ? 'Hold… (7s)' : '屏息⋯⋯（7 秒）'
        : phase === 'out'
          ? en ? 'Breathe out… (8s)' : '呼氣⋯⋯（8 秒）'
          : en ? 'Take a break. No questions now. We breathe together, step by step.' : '而家唔使做題。我哋一齊唞一唞，一步一步嚟。'

  const scale = phase === 'in' || phase === 'hold' ? 1.45 : 1
  const duration = phase === 'idle' ? 300 : PHASE_MS[phase]

  return (
    <div className="bg-surface-raised border border-line rounded-2xl p-6 text-center">
      <div className="flex items-center justify-center gap-2 text-ink-soft font-medium mb-4">
        <Wind size={18} className="text-accent" />
        {en ? '4-7-8 breathing' : '4-7-8 呼吸練習'}
      </div>

      <div className="mb-4 flex h-40 shrink-0 items-center justify-center">
        <div
          className="w-24 h-24 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center"
          style={{
            transform: `scale(${scale})`,
            transition: `transform ${duration}ms ${phase === 'hold' ? 'step-end' : 'ease-in-out'}`,
          }}
        >
          <div className="w-10 h-10 rounded-full bg-accent/25" />
        </div>
      </div>

      <p className="text-ink-soft mb-1 min-h-6">{label}</p>
      {rounds > 0 && (
        <p className="text-xs text-ink-muted mb-3">
          {en ? `Completed ${rounds} round${rounds > 1 ? 's' : ''}` : `已完成 ${rounds} 個循環`}
        </p>
      )}

      {phase === 'idle' ? (
        <button
          onClick={() => setPhase('in')}
          className="btn-primary"
        >
          {en ? 'Start' : '開始'}
        </button>
      ) : (
        <button
          onClick={stop}
          className="btn-secondary"
        >
          <Square size={14} /> {en ? 'Stop' : '停止'}
        </button>
      )}

      <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">
        {en
          ? 'This is a simple relaxation exercise, not a medical or counselling service. If distress persists, talk to your school social worker, or call:'
          : '本功能只係簡單放鬆練習，並非醫療或心理輔導服務。如情緒持續困擾，請搵學校社工傾傾，或致電：'}
      </p>
      <p className="hotline-card mt-2 flex flex-wrap items-center justify-center gap-2 text-[15px] font-medium">
        <a href="tel:28960000" className="hotline-link text-[var(--btn-primary)]">2896 0000</a>
        <a href="tel:23820000" className="hotline-link text-[var(--btn-primary)]">2382 0000</a>
        <a href="tel:18288" className="hotline-link text-[var(--btn-primary)]">18288</a>
      </p>
    </div>
  )
}
