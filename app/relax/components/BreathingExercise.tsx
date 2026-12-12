'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/lib/i18n'
import { Volume2, VolumeX } from 'lucide-react'
import SpotIcon from '@/src/components/ui/SpotIcon'
import ExitBar from './ExitBar'
import { loadSensoryPref } from './SensoryMenu'
import {
  PATTERNS,
  PHASE_LABELS,
  PHASE_COLOR,
  cycleMs,
  type BreathingPattern,
} from '@/lib/breathingPatterns'

// 全屏呼吸引導 + SpeechSynthesis 語音（Ian 得獎方案）。
// B3（2026-07-22）升級：由單一 4-7-8 擴充到三個節奏 —— 4-7-8 / 方形 / 5-5 平衡。
// - 語音：跟 locale 揀 en-* 或 zh-HK → zh-TW → zh，rate 0.8 / pitch 0.9，一掣靜音，不支援即降級純文字
// - prefers-reduced-motion：停用圓圈縮放，只顯示文字指示
// - SEN：無圈數評價、無成就、無壓力；醫療提示（哮喘）常駐
// 註：呢個係呼吸空間嘅全屏版；/focus 卡片版（components/BreathingExercise.tsx）照舊。

const TARGET_CYCLES = 5

export default function BreathingExercise() {
  const router = useRouter()
  const { locale } = useLocale()
  const en = locale === 'en'

  const [pattern, setPattern] = useState<BreathingPattern>(PATTERNS[0])
  const [stepIdx, setStepIdx] = useState(0)
  // 圈數用 ref 唔用 state —— 呢個數字【刻意唔顯示】。原組件已定嘅 SEN 原則係
  // 「無圈數統計」：畫面出住「第 3 / 5 次」會令放鬆練習變成一件要完成嘅任務。
  const cyclesRef = useRef(0)
  const [done, setDone] = useState(false)
  // 入頁唔自動開始：學生撳「開始呼吸」先行循環同語音（2026-12-11 審計）。
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(false)
  const [speechOk, setSpeechOk] = useState(false)
  const [reduced, setReduced] = useState(false)
  const mutedRef = useRef(muted)
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null)
  useEffect(() => { mutedRef.current = muted }, [muted])

  const step = pattern.cycle[stepIdx]
  const phase = step.phase

  // 揀語音（voices 係非同步載入）：英文揀 en-*，中文揀 zh-HK → zh-TW → zh
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    setSpeechOk(true)
    const pick = () => {
      const vs = window.speechSynthesis.getVoices()
      voiceRef.current = en
        ? vs.find((v) => v.lang === 'en-GB') ?? vs.find((v) => v.lang.startsWith('en')) ?? null
        : vs.find((v) => v.lang === 'zh-HK') ?? vs.find((v) => v.lang === 'zh-TW') ?? vs.find((v) => v.lang.startsWith('zh')) ?? null
    }
    pick()
    window.speechSynthesis.addEventListener('voiceschanged', pick)
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', pick)
      window.speechSynthesis.cancel()
    }
  }, [en])

  useEffect(() => {
    // 尊重系統 reduced-motion 之外，亦尊重用戶嘅感官偏好（Emma）：
    // 揀咗「安靜」→ 預設靜音語音；熄咗「畫面」→ 停用縮放動畫
    const pref = loadSensoryPref()
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches || pref?.visual === false)
    if (pref?.quiet) setMuted(true)
  }, [])

  const speak = useCallback((text: string) => {
    if (mutedRef.current || typeof window === 'undefined' || !('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel() // 唔好排隊疊聲
      const u = new SpeechSynthesisUtterance(text)
      if (voiceRef.current) u.voice = voiceRef.current
      u.lang = voiceRef.current?.lang ?? (en ? 'en-GB' : 'zh-HK')
      u.rate = 0.8
      u.pitch = 0.9
      window.speechSynthesis.speak(u)
    } catch { /* 降級純文字 */ }
  }, [en])

  // 相位循環 + 每次轉相位讀一次。用 setTimeout 排程相位（唔係做動畫 ——
  // 縮放本身係 CSS transition），行完一個完整循環先數一次。
  useEffect(() => {
    if (!started || done) return
    speak(en ? PHASE_LABELS[phase].en : PHASE_LABELS[phase].zh)
    const t = setTimeout(() => {
      const next = stepIdx + 1
      if (next < pattern.cycle.length) {
        setStepIdx(next)
      } else {
        setStepIdx(0)
        cyclesRef.current += 1
        if (cyclesRef.current >= TARGET_CYCLES) setDone(true)
      }
    }, step.ms)
    return () => clearTimeout(t)
  }, [stepIdx, pattern, step.ms, phase, speak, en, done, started])

  const choosePattern = (p: BreathingPattern) => {
    window.speechSynthesis?.cancel()
    setPattern(p)
    setStepIdx(0)
    cyclesRef.current = 0
    setDone(false)
    // 揀節奏唔等於開始；「再嚟一次」先至即刻重開（見 done 畫面）。
    setStarted(false)
  }

  const restart = () => {
    window.speechSynthesis?.cancel()
    setStepIdx(0)
    cyclesRef.current = 0
    setDone(false)
    setStarted(true)
  }

  const leave = () => {
    window.speechSynthesis?.cancel()
    router.push('/relax')
  }

  // 「你照顧咗自己幾耐」用真實時長計，唔寫死「1 分鐘」
  const mins = Math.max(1, Math.round((cycleMs(pattern) * TARGET_CYCLES) / 60000))
  const expanded = phase === 'in' || phase === 'hold'

  return (
    // 2026-12-12 真機修復：底色改實色（舊 rgba 0.96 令底層頁面頂欄／標題／
    // 熱線橫幅以黑字黑底鬼影透出）；z-[70] 高於無障礙浮掣／底部導航（z-50），
    // 熱線唔再俾浮掣遮；頂部預留 LanguageToggle 固定掣（z-[110]、top-2.5、h-11）
    // 嘅位置＋safe-area，模式掣唔再同佢／標題重疊。
    // 2026-12-12 真機重測（頂部裁走）：實色全屏層會【完全蓋住】relax layout
    // 嘅 ExitBar（標誌＋「離開呼吸空間」）同 EmergencyBanner —— 佢哋喺層底下
    // 既睇唔到、捲唔返去、又撳唔到（捲嘅係呢層自己嘅 overflow）。修法唔係
    // 再加 padding：頂欄搬入層內做捲動內容嘅第一項（捲到頂即見、離開連結
    // 喺層上可撳），layout 嗰份喺呢頁唔再 render（見 RelaxChrome），唔留
    // 隱形 tab 位。頂部預留照舊，頂欄成行喺 English 掣下面，唔俾佢遮。
    <div className="on-dark-overlay fixed inset-0 z-[70] flex flex-col items-center overflow-y-auto overscroll-contain bg-[#0a0a0f] px-6 pb-0 pt-[calc(4.75rem+env(safe-area-inset-top))]">
      <header className="mb-6 w-full max-w-xl shrink-0">
        <ExitBar />
        <h1 className="mt-2 text-center text-xl font-semibold text-ink">
          {en ? 'Breathing exercise' : '呼吸練習'}
        </h1>
      </header>
      {done ? (
        <div className="w-full max-w-xs shrink-0 text-center">
          <div className="mb-4 flex justify-center text-accent" aria-hidden>
            <SpotIcon name="calm-done" size={36} />
          </div>
          <p className="text-ink mb-2">
            {en ? 'Breathing done.' : '呼吸完成。'}
          </p>
 <p className="text-sm text-ink-muted mb-8 leading-relaxed">
            {en
              ? `You just looked after yourself for about ${mins} minute${mins > 1 ? 's' : ''}.`
              : `你照顧咗自己大約 ${mins} 分鐘。`}
          </p>
 <div className="flex flex-col gap-2.5">
 <button
              onClick={restart}
              className="min-h-11 px-5 py-2.5 rounded-[10px] border border-accent/50 text-accent text-[13px] hover:bg-accent/10 transition-colors"
            >
              {en ? 'Go again' : '再嚟一次'}
            </button>
 <button
              onClick={leave}
              className="min-h-11 px-5 py-2.5 rounded-[10px] border border-line-strong text-ink-soft text-[13px] hover:bg-surface-sunken transition-colors"
            >
              {en ? 'Back to the Breathing Space' : '返呼吸空間'}
            </button>
 </div>
 </div>
 ) : (
 <>
          {/* 模式揀選 —— 描述場景，唔分難度、唔評價用家 */}
          <div className="mb-8 flex w-full max-w-xl shrink-0 flex-wrap items-center justify-center gap-2" role="group">
            {PATTERNS.map((p) => (
 <button
                key={p.id}
                onClick={() => choosePattern(p)}
                aria-pressed={p.id === pattern.id}
                className={`min-h-11 px-4 py-2 rounded-full border text-[13px] transition-colors ${
 p.id === pattern.id
 ? 'border-accent/60 text-accent bg-accent/10'
 : 'border-line-strong text-ink-muted hover:text-ink'
 }`}
              >
                {en ? p.labelEn : p.labelZh}
              </button>
 ))}
 </div>

          {/* 呼吸圈（reduced-motion 時唔縮放，只轉文字） */}
          <div className="mb-6 flex h-64 w-full shrink-0 items-center justify-center">
 <div
              className="w-20 h-20 rounded-full border-[3px] flex items-center justify-center"
              style={{
                borderColor: PHASE_COLOR[phase],
                ...(!started || reduced
                  ? {}
                  : {
                      transform: `scale(${expanded ? 1.8 : 1})`,
                      transition: `transform ${step.ms}ms ease-in-out, border-color 600ms ease`,
                    }),
              }}
            >
              <span className="px-2 text-center text-sm text-ink">
                {!started
                  ? en ? 'Ready when you are' : '準備好先開始'
                  : en ? PHASE_LABELS[phase].en : PHASE_LABELS[phase].zh}
              </span>
 </div>
 </div>

          <p className="mb-1 mt-2 inline-flex w-full shrink-0 items-center justify-center gap-1.5 text-center text-[13px] text-ink-muted">
            <SpotIcon name="breath" size={14} className="text-accent" />
            {en ? p_when(pattern, true) : p_when(pattern, false)}
            {reduced ? (en ? ' (animation off per your system setting)' : '（已按系統設定停用動畫）') : ''}
          </p>
          {/* ⚠️ 呢句係健康安全提示，唔係裝飾 —— 一定唔可以用 ink-faint（2.91 / 2.70）。
              一個哮喘學生喺呼吸練習度睇唔清嗰句講緊佢自己嘅提示，就等於冇提示過。
              globals.css 明文：ink-faint 只准用於停用控件同 aria-hidden 裝飾。 */}
          <p className="mb-8 max-w-xs shrink-0 text-center text-xs leading-relaxed text-ink-muted">
            {en
              ? 'If you have a respiratory condition (e.g. asthma), breathe naturally — don’t force deep breaths or hold.'
              : '如有呼吸系統疾病（如哮喘），請改為自然呼吸，唔好強迫深呼吸或屏息。'}
          </p>

 <div className="mb-2 flex w-full max-w-xl shrink-0 flex-wrap items-center justify-center gap-3">
            {!started && (
              <button
                onClick={() => setStarted(true)}
                className="min-h-11 px-5 py-2.5 rounded-[10px] border border-accent/60 bg-accent/10 text-accent text-sm font-medium hover:bg-accent/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {en ? 'Start breathing' : '開始呼吸'}
              </button>
            )}
 <button
              onClick={leave}
              className="min-h-11 px-5 py-2.5 rounded-[10px] border border-line-strong text-ink-soft text-[13px] hover:bg-surface-sunken transition-colors"
            >
              {en ? 'End breathing' : '結束呼吸'}
            </button>
            {speechOk && (
              <button
                onClick={() => {
                  setMuted((v) => {
                    if (!v) window.speechSynthesis?.cancel()
                    return !v
                  })
                }}
                aria-pressed={muted}
                className={`min-h-11 px-5 py-2.5 rounded-[10px] border text-[13px] transition-colors ${
 muted ? 'border-line-strong text-ink-faint' : 'border-accent/50 text-accent'
 }`}
              >
                {/* 靜音／語音引導係【狀態指示】，唔屬憲章 §7 嘅情感層。
                    🔇 同 🫁 喺唔同平台字型差異好大，而狀態要一眼認得出。 */}
                <span className="inline-flex items-center gap-1.5">
                  {muted ? <VolumeX size={14} aria-hidden /> : <Volume2 size={14} aria-hidden />}
                  {muted ? (en ? 'Muted' : '已靜音') : en ? 'Voice guiding' : '語音引導中'}
                </span>
 </button>
 )}
 </div>
          {!speechOk && (
            <p className="text-[11px] text-ink-muted mt-3">
              {en ? 'This browser doesn’t support speech; text guidance is used.' : '此瀏覽器不支援語音，已用純文字引導。'}
            </p>
 )}
 </>
      )}

      {/* 緊急熱線（Sarah — NON-NEGOTIABLE）：全屏 overlay 遮住 layout 橫幅，
          所以喺 overlay 內再現一次，確保呼吸頁都「見到」
          ⚠️ 2026-09-12：兩條電話本來帶 /80 透明度變體，喺淺色主題實測 4.38 —— 跌穿 AA 4.5。
          「見到」唔可以只係喺 DOM 入面存在。alpha 已剷走。
          呢兩條連結唔准再加透明度變體。 */}
      {/* 熱線喺版面流入面、唔用 absolute，任何螢幕高度都唔俾掣／圖案遮住。 */}
      <p className="sticky bottom-0 mt-auto -mx-6 shrink-0 self-stretch border-t border-line bg-[#0a0a0f] px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 text-center text-[15px] font-medium leading-relaxed text-ink-soft">
        {en ? 'Feeling overwhelmed? The Samaritans 24hr: ' : '覺得頂唔順？撒瑪利亞會 24hr：'}
        <a href="tel:28960000" className="inline-flex min-h-11 items-center px-1 font-medium text-accent underline underline-offset-2">2896 0000</a>
        {' · '}{en ? 'Suicide Prevention: ' : '生命熱線：'}
        <a href="tel:23820000" className="inline-flex min-h-11 items-center px-1 font-medium text-accent underline underline-offset-2">2382 0000</a>
        {' · '}{en ? 'Emotional support: ' : '情緒支援熱線：'}
        <a href="tel:18288" className="inline-flex min-h-11 items-center px-1 font-medium text-accent underline underline-offset-2">18288</a>
        {' · '}{en ? 'In an emergency call 999' : '緊急請致電 999'}
      </p>
 </div>
  )
}

function p_when(p: BreathingPattern, en: boolean) {
  return en ? `${p.labelEn} · ${p.whenEn}` : `${p.labelZh} · ${p.whenZh}`
}
