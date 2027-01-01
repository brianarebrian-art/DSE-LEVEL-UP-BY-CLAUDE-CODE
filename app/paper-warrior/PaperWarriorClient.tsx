'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Printer, FileText, RefreshCw, ArrowRight, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import {
  answerLanguageLabel,
  isChineseOnlyPaperSubject,
  isEnglishPaperSubject,
} from '@/lib/localePreference'
import MathText from '@/components/MathText'
import QuestionMedia from '@/components/QuestionMedia'
import { subjects } from '@/data/subjects'
// Static metadata supplies names only; inventory comes from the live API.
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import type { PublicPaperMc, PublicWritten } from '@/lib/practice/publicQuestion'
import QRCode from '@/components/QRCode'
import GoogleSignInButton from '@/components/auth/GoogleSignInButton'
import GuardianConsent from '@/components/GuardianConsent'
import PrintTable from '@/components/PrintTable'
import { isRenderableTable } from '@/components/TableQuestionInput'
import PrintInteractive, {
  isRenderableCloze,
  isRenderableLabelling,
  isRenderableMatching,
  isRenderableNoteTaking,
  isRenderableOrdering,
  isRenderableTrueFalse,
} from '@/components/PrintInteractive'
import PrintWrittenFormat, {
  isRenderableCode,
  isRenderableDrawing,
  isRenderableStaffNotation,
  isRenderableStimulus,
} from '@/components/PrintWrittenFormat'
import type {
  ClozeSpec,
  CodeSpec,
  DrawingSpec,
  LabellingSpec,
  MatchingSpec,
  NoteTakingSpec,
  OrderingSpec,
  StaffNotationSpec,
  StimulusSpec,
  TrueFalseSpec,
} from '@/data/questions/types'
import {
  answerSheetUrl,
  newSeed,
  WRITTEN_SIZES,
  LETTERS,
  PAPER_SIZES,
  type PaperDifficultyPreset,
  type PaperSpec,
} from '@/lib/paper/paper'

type PaperWritten = PublicWritten & {
  referenceAnswer?: string
  referenceAnswerEn?: string
  markingScheme?: string
  markingSchemeEn?: string
  explanation?: string
  explanationEn?: string
}

type PaperView = {
  spec: PaperSpec
  code: string
  withExplain: boolean
  items: PublicPaperMc[]
  writtenItems: PaperWritten[]
  historySaved?: boolean
  historyReason?: string | null
}
type HistoryEntry = { code: string; spec: PaperSpec; createdAt: string }

// 列印練習卷 —— 揀範圍 → 生成模擬考試卷 → window.print()。
// 卷面格式（封面、考生須知、分部連分數、答題空間、草稿紙、頁碼）
// 參考公開考試卷嘅通用結構原創設計；文字全部自撰，卷面標明
// DSE Level Up 模擬練習卷、非香港考試及評核局試卷。
// 用瀏覽器原生打印（零新 dependency），冇後端 PDF 服務。

const activeSubjects = subjects.filter((s) => s.isActive)

const DIFF_OPTIONS: { id: PaperDifficultyPreset; zh: string; en: string; ratio: string }[] = [
  { id: 'foundation', zh: '鞏固', en: 'Foundation', ratio: '5:4:1' },
  { id: 'balanced', zh: '均衡', en: 'Balanced', ratio: '3:5:2' },
  { id: 'challenge', zh: '挑戰', en: 'Challenge', ratio: '1:4:5' },
]

/** 作答橫線逐行渲染：長題跨頁時逐行移動，唔切半行（P0-3）。 */
function RuledLines({ lines, className = '' }: { lines: number; className?: string }) {
  return (
    <div className={`paper-write-space ${className}`} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="exam-ruled-line"
          style={{ height: '28px', borderBottom: '1px solid #c9c9c9' }}
        />
      ))}
    </div>
  )
}

export default function PaperWarriorClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = useCallback((zh: string, e: string) => (en ? e : zh), [en])

  const liveCounts = useLiveBankCounts()
  const [subject, setSubject] = useState(activeSubjects[0]?.id ?? 'math')
  const [topic, setTopic] = useState('')
  const [size, setSize] = useState<number>(20)
  const [written, setWritten] = useState<number>(0)
  const [diff, setDiff] = useState<PaperDifficultyPreset>('balanced')
  const [withExplain, setWithExplain] = useState(false)
  const [paperLangChoice, setPaperLangChoice] = useState<'zh' | 'en'>('zh')
  const [paper, setPaper] = useState<PaperView | null>(null)
  const [revealCode, setRevealCode] = useState(false)
  const [buildError, setBuildError] = useState(false)
  const [chargeUnknown, setChargeUnknown] = useState(false)
  // P0-1：同一規格重試沿用同一 seed，扣額 idempotency key 先至成立，唔會重扣。
  const pendingSeed = useRef<{ fingerprint: string; seed: string } | null>(null)
  const [gateError, setGateError] = useState<'login_required' | 'print_not_entitled' | null>(null)
  const [paywall, setPaywall] = useState<{
    configured: boolean
    mode: 'test' | 'live' | null
    loggedIn: boolean
    trialUsed: boolean
    credits: number
  } | null>(null)
  type MsgTone = 'success' | 'warning' | 'error' | 'neutral'
  const [checkoutMsg, setCheckoutMsg] = useState<{ text: string; tone: MsgTone } | null>(null)
  const [buying, setBuying] = useState<'single' | 'pack' | null>(null)
  const [guardianConsent, setGuardianConsent] = useState(false)
  const [referral, setReferral] = useState<{
    loggedIn: boolean
    code?: string
    redeemed?: boolean
    referralCount?: number
    cap?: number
    canRedeem?: boolean
  } | null>(null)
  const [redeemCode, setRedeemCode] = useState('')
  const [referralMsg, setReferralMsg] = useState<{ text: string; tone: MsgTone } | null>(null)
  const [redeeming, setRedeeming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [paperSaved, setPaperSaved] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)
  const requestSeq = useRef(0)

  const subjectCounts = liveCounts?.subjects[subject]
  // 題數未載入完都先顯示書寫選項：25 科全部有書寫題，唔使學生等。
  // 載入完證實本科冇書寫題先收起。
  const subjectHasWritten = !liveCounts || (subjectCounts !== undefined && subjectCounts.written > 0)
  const subjectMeta = activeSubjects.find((s) => s.id === subject)

  // 卷面語言：單語科目鎖定，雙語科目任揀一種，唔會中英雙版重複出。
  const paperLang: 'zh' | 'en' = isChineseOnlyPaperSubject(subject)
    ? 'zh'
    : isEnglishPaperSubject(subject)
      ? 'en'
      : paperLangChoice
  const pen = paperLang === 'en'
  const ptr = (zh: string, e: string) => (pen ? e : zh)
  const pText = (zh: string | undefined, e: string | undefined) =>
    pen && e && e.trim() !== '' ? e : (zh ?? '')

  const topics = useMemo(() => {
    const labels = TOPIC_LABELS[subject] ?? []
    if (!liveCounts) return labels.map((t) => ({ ...t, liveCount: null }))
    return Object.entries(subjectCounts?.topics ?? {}).map(([id, counts]) => {
      const label = labels.find((t) => t.id === id)
      return { id, zh: label?.zh ?? id, en: label?.en ?? id, liveCount: counts.total }
    })
  }, [subject, subjectCounts, liveCounts])
  const topicMeta = topics.find((t) => t.id === topic)

  // 收費狀態同額度。
  const loadPaywall = useCallback(async () => {
    try {
      const res = await fetch('/api/paper/credits')
      if (res.ok) setPaywall(await res.json())
    } catch {
      /* 收費狀態攞唔到就唔顯示，唔擋出卷 */
    }
  }, [])

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/paper/history')
      if (res.ok) setHistory(((await res.json()) as { entries: HistoryEntry[] }).entries ?? [])
    } catch { /* 歷史攞唔到唔擋出卷 */ }
  }, [])
  useEffect(() => { void loadHistory() }, [loadHistory])

  // 關頁警告：已生成、未列印／存 PDF、未複製卷號先出，唔騷擾。
  useEffect(() => {
    if (!paper || paperSaved || codeCopied) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [paper, paperSaved, codeCopied])

  const openHistory = useCallback(async (code: string) => {
    const res = await fetch('/api/paper/history', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, withExplain }),
    })
    if (!res.ok) return
    const body = (await res.json()) as PaperView
    setPaperSaved(true); setCodeCopied(false); setRevealCode(false)
    setPaper(body)
  }, [withExplain])

  const removeHistory = useCallback(async (code: string) => {
    const res = await fetch('/api/paper/history', {
      method: 'DELETE', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code }),
    })
    if (res.ok) void loadHistory()
  }, [loadHistory])

  // 推薦獎勵碼：自己專屬碼、分享連結、新帳戶 48 小時內兌換雙向各 +5。
  const loadReferral = useCallback(async () => {
    try {
      const res = await fetch('/api/paper/referral')
      if (res.ok) setReferral(await res.json())
    } catch {
      /* 推薦狀態攞唔到就唔顯示，唔擋出卷 */
    }
  }, [])

  useEffect(() => {
    void loadReferral()
    const ref = new URLSearchParams(window.location.search).get('ref')
    if (ref) setRedeemCode(ref.trim().toUpperCase().slice(0, 8))
  }, [loadReferral])

  const copyReferralLink = useCallback(async () => {
    if (!referral?.code) return
    const link = `${window.location.origin}/paper-warrior?ref=${referral.code}`
    try {
      await navigator.clipboard.writeText(link)
      setReferralMsg({ text: tr('分享連結已複製，send 俾朋友啦。', 'Share link copied — send it to a friend.'), tone: 'success' })
    } catch {
      setReferralMsg({ text: link, tone: 'neutral' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referral?.code, en])

  const redeem = useCallback(async () => {
    if (redeeming || !redeemCode.trim()) return
    setRedeeming(true)
    setReferralMsg(null)
    try {
      const res = await fetch('/api/paper/referral', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: redeemCode.trim() }),
      })
      const body = (await res.json().catch(() => null)) as {
        reward?: number
        error?: string
      } | null
      if (res.ok) {
        setReferralMsg({
          text: tr(
            `兌換成功，你同邀請你嘅朋友各加 ${body?.reward ?? 5} 份列印卷額度。`,
            `Redeemed — you and your friend each get ${body?.reward ?? 5} printable paper credits.`,
          ),
          tone: 'success',
        })
        setRedeemCode('')
        void loadPaywall()
        void loadReferral()
      } else {
        const messages: Record<string, string> = {
          login_required: tr('請先登入，先至兌換到推薦碼。', 'Please sign in first to redeem a referral code.'),
          invalid_code: tr('推薦碼格式唔啱，應該係 8 位英文字母或數字。', 'That code format is not right — it should be 8 letters or digits.'),
          code_not_found: tr('搵唔到呢組推薦碼，檢查吓有冇打錯。', 'That referral code was not found — please check it.'),
          self_referral: tr('唔可以用自己嘅推薦碼。', 'You cannot redeem your own referral code.'),
          already_redeemed: tr('你已經兌換過推薦碼，每個帳戶只可以兌換一次。', 'You have already redeemed a referral code — once per account.'),
          window_expired: tr('兌換期已過：推薦碼只可以喺註冊後 48 小時內兌換。', 'The window has closed: referral codes can only be redeemed within 48 hours of signing up.'),
          code_cap_reached: tr('呢組推薦碼已經用滿，請朋友俾另一組碼你。', 'That referral code has reached its limit — ask a friend for another code.'),
        }
        const text = messages[body?.error ?? ''] ?? tr('暫時未能兌換，請稍後再試。', 'Redemption could not be completed just now. Please try again later.')
        setReferralMsg({ text, tone: 'error' })
      }
    } catch {
      setReferralMsg({ text: tr('暫時未能兌換，請稍後再試。', 'Redemption could not be completed just now. Please try again later.'), tone: 'error' })
    } finally {
      setRedeeming(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redeeming, redeemCode, en, loadPaywall, loadReferral])

  const generate = useCallback(async () => {
    if (busy) return
    const seq = ++requestSeq.current
    setBusy(true)
    setBuildError(false)
    setChargeUnknown(false)
    setGateError(null)
    try {
      const wanted = subjectHasWritten ? written : 0
      const fingerprint = JSON.stringify({ subject, topic, size, written: wanted, withExplain, diff })
      if (!pendingSeed.current || pendingSeed.current.fingerprint !== fingerprint) {
        pendingSeed.current = { fingerprint, seed: newSeed() }
      }
      const seed = pendingSeed.current.seed
      const res = await fetch('/api/paper/build', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ subject, topic, size, seed, written: wanted, withExplain, diff }),
      })
      if (seq !== requestSeq.current) return
      if (!res.ok) {
        setPaper(null)
        const errBody = (await res.json().catch(() => null)) as {
          error?: string
          charged?: boolean | null
        } | null
        if (errBody?.charged === null) setChargeUnknown(true)
        if ((res.status === 401 || res.status === 402) && errBody?.error === 'login_required') {
          setGateError('login_required')
        } else if (res.status === 402) {
          setGateError('print_not_entitled')
          void loadPaywall()
        } else {
          setBuildError(true)
        }
        return
      }
      const body = (await res.json()) as PaperView
      void loadPaywall()
      if (seq !== requestSeq.current) return
      // 成功先清 pending seed：下一次撳生成係新一份新卷。
      pendingSeed.current = null
      setRevealCode(false)
      setPaperSaved(false)
      setCodeCopied(false)
      void loadHistory()
      const hasPaper = Boolean(body.items?.length || body.writtenItems?.length)
      setPaper(hasPaper ? body : null)
      if (!hasPaper) setBuildError(true)
    } catch {
      if (seq !== requestSeq.current) return
      setPaper(null)
      setRevealCode(false)
      setBuildError(true)
      // 網絡中斷結果不明：可能已扣。沿用同一 seed 重試，總共只扣一次。
      setChargeUnknown(true)
    } finally {
      setBusy(false)
    }
  }, [subject, topic, size, written, subjectHasWritten, busy, withExplain, diff, loadPaywall, loadHistory])

  // 入口連結帶科目／課題（結果頁、科目頁、筆記頁）：入嚟就揀好，唔使重揀。
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const s = params.get('subject')
    if (s && activeSubjects.some((x) => x.id === s)) {
      setSubject(s)
      const tp = params.get('topic')
      if (tp && (TOPIC_LABELS[s] ?? []).some((x) => x.id === tp)) setTopic(tp)
    }
  }, [])

  // 付款回跳（?checkout=success&session_id=…）先向 server 核實 session 加額。
  useEffect(() => {
    void loadPaywall()
    const params = new URLSearchParams(window.location.search)
    const checkout = params.get('checkout')
    if (!checkout) return
    const sessionId = params.get('session_id')
    window.history.replaceState(null, '', window.location.pathname)
    if (checkout === 'cancelled') {
      setCheckoutMsg({ text: tr('已取消付款，冇扣任何錢。', 'Payment cancelled — nothing was charged.'), tone: 'neutral' })
      return
    }
    if (checkout === 'success' && sessionId) {
      void (async () => {
        try {
          const res = await fetch('/api/paper/checkout/verify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId }),
          })
          const body = (await res.json().catch(() => null)) as { papers?: number } | null
          setCheckoutMsg(
            res.ok
              ? { text: tr(
                  `付款完成，已加 ${body?.papers ?? ''} 份列印卷額度。`,
                  `Payment complete — ${body?.papers ?? ''} printable paper credit(s) added.`,
                ), tone: 'success' }
              : { text: tr(
                  '付款核實未完成，額度可能稍後先入帳；如一直未到，請聯絡我們。',
                  'Payment verification is still pending; credits may arrive shortly. Contact us if they do not.',
                ), tone: 'warning' },
          )
        } catch {
          setCheckoutMsg({
            text: tr(
              '付款核實未完成，額度可能稍後先入帳；如一直未到，請聯絡我們。',
              'Payment verification is still pending; credits may arrive shortly. Contact us if they do not.',
            ),
            tone: 'warning',
          })
        }
        void loadPaywall()
      })()
    }
    // tr 只跟 locale 變，唔使重跑回跳核實。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadPaywall])

  const buy = useCallback(
    async (product: 'single' | 'pack') => {
      if (buying) return
      if (!guardianConsent) {
        setCheckoutMsg({ text: tr('付款前請先勾選年齡／監護人同意聲明。', 'Please tick the age / guardian-consent statement before paying.'), tone: 'warning' })
        return
      }
      setBuying(product)
      setCheckoutMsg(null)
      try {
        const res = await fetch('/api/paper/checkout', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ product, guardianConsent: true }),
        })
        const body = (await res.json().catch(() => null)) as {
          checkoutUrl?: string
          error?: string
        } | null
        if (res.ok && body?.checkoutUrl) {
          window.location.assign(body.checkoutUrl)
          return
        }
        setCheckoutMsg(
          body?.error === 'guardian_consent_required'
            ? { text: tr('付款前請先勾選年齡／監護人同意聲明。', 'Please tick the age / guardian-consent statement before paying.'), tone: 'warning' }
            : body?.error === 'login_required'
            ? { text: tr('請先登入，先至買到列印卷額度。', 'Please sign in first to buy printable paper credits.'), tone: 'warning' }
            : body?.error === 'stripe_not_configured'
              ? { text: tr('列印卷收費 2026 年 12 月 15 日開始，現時列印維持免費。', 'Charging for printable papers starts on 15 December 2026; printing stays free for now.'), tone: 'neutral' }
              : { text: tr('暫時未能開始付款，請稍後再試。', 'Checkout could not start just now. Please try again later.'), tone: 'error' },
        )
      } catch {
        setCheckoutMsg({ text: tr('暫時未能開始付款，請稍後再試。', 'Checkout could not start just now. Please try again later.'), tone: 'error' })
      } finally {
        setBuying(null)
      }
    },
    [buying, guardianConsent, tr],
  )

  // 列印範圍：只印試卷（連草稿紙）定試卷＋答案卷。用 body 屬性切換，
  // print CSS 據此隱藏答案卷；印完即刻還原，螢幕預覽不受影響。
  const printPaper = useCallback((scope: 'paper' | 'all') => {
    document.body.dataset.printScope = scope
    const clear = () => {
      delete document.body.dataset.printScope
      window.removeEventListener('afterprint', clear)
    }
    window.addEventListener('afterprint', clear)
    setPaperSaved(true)
    requestAnimationFrame(() => window.print())
  }, [])

  useEffect(() => () => {
    delete document.body.dataset.printScope
  }, [])

  const mcMarks = paper ? paper.items.reduce((sum, q) => sum + (q.marks || 1), 0) : 0
  const writtenMarks = paper ? paper.writtenItems.reduce((sum, q) => sum + q.marks, 0) : 0
  const totalMarks = mcMarks + writtenMarks
  const suggestedMinutes = paper
    ? Math.max(
        10,
        Math.round(
          (paper.items.length * 1.5 +
            paper.writtenItems.reduce((sum, q) => sum + (q.suggestedMinutes ?? q.marks * 2), 0)) /
            5,
        ) * 5,
      )
    : 0
  const subjectName = pen ? (subjectMeta?.nameEn ?? '') : (subjectMeta?.name ?? '')
  const topicName = topic
    ? pen
      ? (topicMeta?.en ?? topicMeta?.zh ?? topic)
      : (topicMeta?.zh ?? topic)
    : ptr('全部課題', 'All topics')

  // Safari 唔支援 @page margin box 頁碼／頁腳：in-flow 段落頁腳保底免責
  // （唔印卷號，純題目卷唔洩漏對答案入口）。逐頁頁碼仍靠 Chrome margin box。
  const sectionFooter = (
    <p className="exam-section-footer exam-sans">
      {ptr(
        `DSE Level Up 模擬練習卷 — ${subjectName}。非香港考試及評核局試卷。`,
        `DSE Level Up Mock Practice Paper — ${subjectName}. Not an HKEAA paper.`,
      )}
    </p>
  )

  const optionButton = (active: boolean) =>
    `min-h-11 rounded-[10px] px-4 text-sm transition-colors ${
      active
        ? 'bg-surface-sunken text-accent-strong ring-1 ring-accent/40'
        : 'bg-line text-ink-muted hover:bg-line'
    }`

  return (
    <div className="paper-page-wrap mx-auto max-w-3xl px-4 py-8">
      {/* ── 設定區（打印時隱藏）───────────────────────────────────────── */}
      <div className="no-print">
        <header className="mb-6">
          <h1 className="flex items-center gap-2 text-2xl font-medium text-ink">
            <FileText size={22} className="text-accent" />
            {tr('列印練習卷', 'Printable practice set')}
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">{tr('用紙筆，一步一步做', 'Pen and paper, step by step')}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {tr(
              '印一份練習卷出嚟，用紙同筆慢慢做。可以計時，亦可以唔計時，按你今日嘅狀態揀。做完返嚟對答案，答錯唔係失敗，係一齊睇清楚嘅機會，紀錄會幫你揀下一步。',
              'Print a practice paper and work through it on paper. Time it if you want, or not. You choose for today. When you check answers, a wrong answer is not failure. It is a chance to look clearly together, and the record helps you choose a next step.',
            )}
          </p>
        </header>

        {history.length > 0 && (
          <section aria-label={tr('我的列印卷', 'My printable papers')} className="mb-6 rounded-2xl border border-line bg-surface-raised p-5">
            <h2 className="text-base font-medium text-ink">{tr('我的列印卷', 'My printable papers')}</h2>
            <p className="mt-1 text-sm text-ink-muted">{tr('關咗頁都喺度。撳開同一份，重印唔扣額。', 'Still here after you close the page. Reopen the same paper; reprinting costs nothing.')}</p>
            <ul className="mt-3 space-y-2">
              {history.map((h) => (
                <li key={h.code + h.createdAt} className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-sunken px-3 py-2 text-sm">
                  <span className="font-medium text-ink">{activeSubjects.find((x) => x.id === h.spec.subject)?.[en ? 'nameEn' : 'name'] ?? h.spec.subject}</span>
                  <span className="text-ink-muted">{h.spec.size} {tr('題', 'questions')} · {new Date(h.createdAt).toLocaleDateString(en ? 'en-HK' : 'zh-HK')}</span>
                  <span className="tracking-wider text-ink-muted">{h.code}</span>
                  <button type="button" onClick={() => void openHistory(h.code)} className="btn-secondary ml-auto min-h-11 text-sm">{tr('開返呢份', 'Reopen')}</button>
                  <button type="button" onClick={() => void removeHistory(h.code)} className="btn-secondary min-h-11 text-sm">{tr('刪除', 'Delete')}</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ── 列印卷收費（基本功能免費冇廣告；收費項目係列印卷同 未公開開賣付費筆記）────────── */}
        <section aria-label={tr('列印練習卷收費', 'Printable paper pricing')} className="mb-6 rounded-2xl border border-line bg-surface-raised p-5">
          <h2 className="text-base font-medium text-ink">{tr('列印練習卷收費', 'Printable practice papers')}</h2>
          <p className="mt-1 text-sm text-ink-muted">
            {tr(
              '基本功能免費、冇廣告；收費項目係列印練習卷，同未公開開賣嘅付費筆記。每個帳戶可以免費試 1 份，之後按需要買額度。試卷成功生成先至扣試用／額度，出唔到卷唔扣額。',
              'Core features are free with no ads; the paid items are printable practice papers and paid notes, which are not on public sale yet. Every account gets 1 free trial paper, then buys credits as needed. Your trial or credit is only used once the paper is generated successfully — if generation fails, nothing is charged.',
            )}
          </p>
          <ol className="ux-steps mt-4" aria-label={tr('免費試三步', 'Free trial in three steps')}>
            <li><b aria-hidden>1</b>{tr('登入', 'Sign in')}</li>
            <li><b aria-hidden>2</b>{tr('揀科同課題生成（成功先扣免費試）', 'Pick a subject and topic and generate (the free trial is used only when generation succeeds)')}</li>
            <li><b aria-hidden>3</b>{tr('列印或另存 PDF', 'Print or save as PDF')}</li>
          </ol>
          {paywall && !paywall.configured && (
            <p className="mt-2 rounded-lg bg-surface-sunken px-3 py-2 text-sm text-ink-soft" role="status">
              {tr(
                '列印卷收費 2026 年 12 月 15 日開始；現時列印維持免費，唔會收錢。',
                'Charging for printable papers starts on 15 December 2026; printing stays free for now, and nothing is charged.',
              )}
            </p>
          )}
          {paywall?.configured && paywall.mode === 'test' && (
            <p className="mt-2 rounded-lg bg-surface-sunken px-3 py-2 text-sm text-ink-soft" role="status">
              {tr(
                '列印卷收費 2026 年 12 月 15 日開始；現時係測試模式，唔會真收錢，請用 Stripe 測試卡付款。',
                'Charging for printable papers starts on 15 December 2026; this is test mode for now, no real money is charged, so please pay with a Stripe test card.',
              )}
            </p>
          )}
          {paywall?.configured && (
            <p className="mt-2 text-sm text-ink-soft" role="status">
              {!paywall.loggedIn
                ? tr('登入後可以免費試 1 份。', 'Sign in to claim your free trial paper.')
                : !paywall.trialUsed
                  ? tr(`你仲有免費試用 1 份，付費額度 ${paywall.credits} 份。`, `Your free trial paper is still available; paid credits: ${paywall.credits}.`)
                  : tr(`免費試用已用，付費額度剩 ${paywall.credits} 份。`, `Free trial used; paid credits remaining: ${paywall.credits}.`)}
            </p>
          )}
          <p className="mt-4 text-sm font-medium text-ink">
            {tr('只買額度先要勾呢項。免費試唔使付款，唔使勾。', 'Only tick this when buying credits. The free trial needs no payment and no tick.')}
          </p>
          <GuardianConsent en={en} checked={guardianConsent} onChange={setGuardianConsent} id="paper-guardian-consent" />
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {/* A 撕票式（預覽）：虛線撕票邊加票尾，價錢左對齊，唔加倒數假優惠。 */}
            <div className="relative flex overflow-hidden rounded-xl border border-line bg-surface">
              <div className="flex flex-1 flex-col p-4">
                <p className="text-sm font-medium text-ink">{tr('免費試', 'Free trial')}</p>
                <p className="mt-3 text-2xl font-medium text-ink">HK$0</p>
                <p className="mb-4 mt-1 text-sm text-ink-muted">{tr('每個帳戶免費試 1 份，生成成功先扣試用。', '1 free trial paper per account; only used when generation succeeds.')}</p>
                <a href="#paper-generate" className="btn-secondary mt-auto w-full text-sm">{tr('用免費試生成', 'Generate with free trial')}</a>
              </div>
              <div aria-hidden className="flex w-10 shrink-0 items-end justify-center border-l border-dashed border-line-strong py-4">
                <span className="text-[10px] tracking-widest text-ink-muted [writing-mode:vertical-rl]">DSE Level Up</span>
              </div>
            </div>
            <div className="relative flex overflow-hidden rounded-xl border border-line bg-surface">
              <div className="flex flex-1 flex-col p-4">
                <p className="text-sm font-medium text-ink">{tr('單份', 'Single paper')}</p>
                <p className="mt-3 text-2xl font-medium text-ink">HK$12</p>
                <p className="mb-4 mt-1 text-sm text-ink-muted">{tr('1 份列印卷額度', '1 printable paper credit')}</p>
                <button
                  type="button"
                  onClick={() => void buy('single')}
                  aria-describedby="paper-buy-trust"
                  disabled={buying !== null || !guardianConsent || (paywall !== null && !paywall.configured)}
                  className="btn-secondary mt-auto w-full text-sm"
                >
                  {buying === 'single' ? tr('前往付款…', 'Going to checkout…') : tr('買單份 HK$12', 'Buy single — HK$12')}
                </button>
              </div>
              <div aria-hidden className="flex w-10 shrink-0 items-end justify-center border-l border-dashed border-line-strong py-4">
                <span className="text-[10px] tracking-widest text-ink-muted [writing-mode:vertical-rl]">DSE Level Up</span>
              </div>
            </div>
            <div className="relative flex overflow-hidden rounded-xl border-2 border-accent bg-accent-strong text-on-accent ring-1 ring-accent/30">
              <div className="flex flex-1 flex-col p-4">
                <p className="text-sm font-medium">
                  {tr('套裝（較抵）', 'Pack (better value)')}
                </p>
                <p className="mt-3 text-2xl font-medium">HK$79</p>
                <p className="mb-4 mt-1 text-sm opacity-90">
                  {tr('10 份列印卷額度，每份 HK$7.9，較單份抵。', '10 printable paper credits — HK$7.9 each, cheaper than single.')}
                </p>
                <button
                  type="button"
                  onClick={() => void buy('pack')}
                  aria-describedby="paper-buy-trust"
                  disabled={buying !== null || !guardianConsent || (paywall !== null && !paywall.configured)}
                  className="btn-secondary mt-auto w-full text-sm"
                >
                  {buying === 'pack' ? tr('前往付款…', 'Going to checkout…') : tr('買套裝 HK$79', 'Buy pack — HK$79')}
                </button>
              </div>
              <div aria-hidden className="flex w-10 shrink-0 items-end justify-center border-l border-dashed border-on-accent/50 py-4">
                <span className="text-[10px] tracking-widest opacity-80 [writing-mode:vertical-rl]">DSE Level Up</span>
              </div>
            </div>
          </div>
          {/* P1 購買信任位：總價已放付款掣；免費試、額度、退款、下一步貼近購買位。 */}
          <div id="paper-buy-trust" className="ds-status mt-6">
            <p className="font-semibold text-ink">{tr('買之前，講清楚', 'Before you buy, clearly')}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                {paywall?.configured && paywall.loggedIn
                  ? paywall.trialUsed
                    ? tr(`免費試用已用，付費額度剩 ${paywall.credits} 份。`, `Free trial used; paid credits remaining: ${paywall.credits}.`)
                    : tr(`你仲有免費試用 1 份，付費額度 ${paywall.credits} 份。先用免費試都得。`, `Your free trial paper is still available; paid credits: ${paywall.credits}. You can use the free trial first.`)
                  : tr('每個帳戶免費試 1 份。登入後先睇到你嘅免費試同額度。', 'Every account gets 1 free trial paper. Sign in to see your trial and credits.')}
              </li>
              <li>{tr('下一步：撳掣去 Stripe 付款，成功後額度自動加入帳戶，再返嚟揀科生成。生成成功先扣額，出唔到卷唔扣。', 'Next step: tap to pay with Stripe. Credits are added automatically after payment, then come back to choose a subject and generate. A credit is only used when generation succeeds.')}</li>
              <li>
                {tr('退款：買錯或付款後冇加額，電郵我哋並提供付款日期同金額，唔好電郵卡號。如經 Stripe 退款，未用額度按比例扣回，已生成嘅卷唔收回。', 'Refunds: for a mistaken purchase or credits not added, email us with the payment date and amount. Do not email card numbers. If refunded through Stripe, unused credits are deducted in proportion; papers already generated are not taken back.')}{' '}
                <Link href="/terms" className="btn-text !min-h-11 px-1 font-semibold">
                  {tr('睇條款', 'Read the terms')}
                </Link>
              </li>
            </ul>
            {paywall !== null && !paywall.configured && (
              <p className="mt-2" role="status">
                {tr('購買掣暫時停用，因為收費未開啟；現時列印維持免費，唔會收錢。', 'Buy buttons are paused because charging is not on yet; printing stays free for now and nothing is charged.')}
              </p>
            )}
            {buying !== null && (
              <p className="mt-2" role="status">
                {tr('前往付款期間，其他購買掣會暫停，避免重複付款。', 'While checkout opens, the other buy button pauses to avoid double payment.')}
              </p>
            )}
          </div>
          {checkoutMsg && (
            <p
              className={`ds-status mt-3 flex items-start gap-2 ${checkoutMsg.tone === 'success' ? 'ds-status-success' : checkoutMsg.tone === 'warning' ? 'ds-status-warning' : checkoutMsg.tone === 'error' ? 'ds-status-error' : ''}`}
              role={checkoutMsg.tone === 'error' ? 'alert' : 'status'}
            >
              {checkoutMsg.tone === 'success' ? <CheckCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-success" /> : checkoutMsg.tone === 'warning' ? <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-warning" /> : checkoutMsg.tone === 'error' ? <AlertCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-error" /> : <Info size={18} aria-hidden className="mt-0.5 shrink-0 text-info" />}
              <span>{checkoutMsg.text}</span>
            </p>
          )}
          <p className="mt-3 text-xs text-ink-muted">
            {tr(
              '列印卷係 DSE Level Up 原創模擬練習，非香港考試及評核局試卷；練習唔保證任何考試成績。',
              'These are original DSE Level Up mock practice papers, not HKEAA papers; practice does not guarantee any exam result.',
            )}
          </p>

          {/* ── 推薦獎勵碼：雙向各送 5 份 ─────────────────────────────── */}
          <div className="mt-5 border-t border-line pt-4">
            <h3 className="text-sm font-medium text-ink">
              {tr('同朋友一齊學，雙向各送 5 份', 'Learn together with a friend, 5 free papers each')}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              {tr(
                '將你嘅推薦碼分享俾朋友，朋友註冊後 48 小時內兌換，你哋兩個各加 5 份列印卷額度。一齊學，兩個人一齊得益。每個帳戶只可以兌換一次，每組碼最多成功兌換 20 次。',
                'Share your referral code: when a friend redeems it within 48 hours of signing up, you both get 5 printable paper credits. Learning together helps you both. One redemption per account; each code works up to 20 times.',
              )}
            </p>
            {referral && !referral.loggedIn && (
              <div className="mt-3">
                <p className="text-sm text-ink-soft" role="status">
                  {/^[A-Z0-9]{8}$/.test(redeemCode)
                    ? tr('朋友嘅推薦碼已經填好。登入後會自動返嚟呢頁，撳「兌換 +5 份」就完成，唔使再打一次。', "Your friend's referral code is ready. Sign in and you will return here automatically, then tap Redeem +5 papers. No need to type it again.")
                    : tr('登入後會見到你嘅專屬推薦碼同分享連結。', 'Sign in to see your personal referral code and share link.')}
                </p>
                {/^[A-Z0-9]{8}$/.test(redeemCode) && (
                  <GoogleSignInButton
                    next={`/paper-warrior?ref=${redeemCode}`}
                    className="btn-primary mt-3 min-h-12 w-full sm:w-auto"
                  />
                )}
              </div>
            )}
            {referral?.loggedIn && referral.code && (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="rounded-lg bg-surface-sunken px-3 py-2 font-mono text-base tracking-widest text-ink">
                  {referral.code}
                </span>
                <button
                  type="button"
                  onClick={() => void copyReferralLink()}
                  className="btn-secondary text-sm"
                >
                  {tr('複製分享連結', 'Copy share link')}
                </button>
                <span className="text-xs text-ink-muted">
                  {tr(
                    `已成功推薦 ${referral.referralCount ?? 0}／${referral.cap ?? 20} 次`,
                    `Successful referrals: ${referral.referralCount ?? 0}/${referral.cap ?? 20}`,
                  )}
                </span>
              </div>
            )}
            {referral?.loggedIn && !referral.redeemed && (
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="sr-only" htmlFor="referral-code-input">
                  {tr('朋友嘅推薦碼', "Friend's referral code")}
                </label>
                <input
                  id="referral-code-input"
                  value={redeemCode}
                  onChange={(e) => setRedeemCode(e.target.value.toUpperCase().slice(0, 8))}
                  placeholder={tr('輸入朋友嘅推薦碼', "Enter a friend's code")}
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-invalid={referralMsg?.tone === 'error'}
                  aria-describedby={referralMsg ? 'referral-msg' : undefined}
                  className="min-h-12 w-52 rounded-lg border border-line-strong bg-surface px-3 font-mono text-base tracking-widest text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void redeem()}
                  disabled={redeeming || redeemCode.trim().length !== 8}
                  className="btn-secondary text-sm"
                >
                  {redeeming ? tr('兌換緊…', 'Redeeming…') : tr('兌換 +5 份', 'Redeem +5 papers')}
                </button>
                {redeemCode.trim().length !== 8 && (
                  <span className="text-xs text-ink-muted" role="status">
                    {tr(`輸入完整 8 位推薦碼先可以兌換（而家 ${redeemCode.trim().length}／8 位）。`, `Enter the full 8-character code to redeem (${redeemCode.trim().length}/8 so far).`)}
                  </span>
                )}
                {!referral.canRedeem && (
                  <span className="text-xs text-ink-muted">
                    {tr('兌換只限註冊後 48 小時內。', 'Redemption is only available within 48 hours of signing up.')}
                  </span>
                )}
              </div>
            )}
            {referral?.loggedIn && referral.redeemed && (
              <p className="mt-2 text-sm text-ink-soft" role="status">
                {tr('你已經兌換過推薦碼，獎勵已經入帳。', 'You have already redeemed a referral code — the reward is in your account.')}
              </p>
            )}
            {referralMsg && (
              <p
                id="referral-msg"
                className={`ds-status mt-3 flex items-start gap-2 ${referralMsg.tone === 'success' ? 'ds-status-success' : referralMsg.tone === 'warning' ? 'ds-status-warning' : referralMsg.tone === 'error' ? 'ds-status-error' : ''}`}
                role={referralMsg.tone === 'error' ? 'alert' : 'status'}
              >
                {referralMsg.tone === 'success' ? <CheckCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-success" /> : referralMsg.tone === 'warning' ? <AlertTriangle size={18} aria-hidden className="mt-0.5 shrink-0 text-warning" /> : referralMsg.tone === 'error' ? <AlertCircle size={18} aria-hidden className="mt-0.5 shrink-0 text-error" /> : <Info size={18} aria-hidden className="mt-0.5 shrink-0 text-info" />}
                <span className="break-all">{referralMsg.text}</span>
              </p>
            )}
          </div>
        </section>

        <div id="paper-generate" className="scroll-mt-24 rounded-2xl border border-line bg-surface-raised p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{tr('科目', 'Subject')}</span>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value)
                  setTopic('')
                  setPaper(null)
                }}
                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-soft focus:border-accent focus:outline-none"
              >
                {activeSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {en ? s.nameEn : s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">{tr('課題', 'Topic')}</span>
              <select
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value)
                  setPaper(null)
                }}
                className="min-h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-soft focus:border-accent focus:outline-none"
              >
                <option value="">{tr('全部課題', 'All topics')}</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {en ? (t.en ?? t.zh) : t.zh}（{t.liveCount ?? '—'}）
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!liveCounts && (
            <p className="mt-3 text-xs text-ink-muted" role="status">
              {tr('題數載入緊，你可以照揀科目同課題出卷。', 'Question counts are loading. You can still choose a subject and topic.')}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">
                {tr('甲部 · 選擇題題數', 'Section A · MC questions')}
              </span>
              <div className="flex flex-wrap gap-2">
                {PAPER_SIZES.map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      setSize(n)
                      setPaper(null)
                    }}
                    className={optionButton(size === n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">
                {tr('卷面語言', 'Paper language')}
              </span>
              {isChineseOnlyPaperSubject(subject) || isEnglishPaperSubject(subject) ? (
                <p className="flex min-h-11 items-center text-sm text-ink-muted">
                  {isChineseOnlyPaperSubject(subject)
                    ? tr('本科只設中文卷', 'Chinese paper only for this subject')
                    : tr('本科只設英文卷', 'English paper only for this subject')}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setPaperLangChoice('zh')} className={optionButton(paperLangChoice === 'zh')}>
                    {tr('中文卷', 'Chinese paper')}
                  </button>
                  <button onClick={() => setPaperLangChoice('en')} className={optionButton(paperLangChoice === 'en')}>
                    {tr('英文卷', 'English paper')}
                  </button>
                </div>
              )}
              {/* 作答語言標籤：介面語言跟 useLocale，唔跟卷面語言；
                  倫理與宗教揀英文卷照出佛教例外句。 */}
              {answerLanguageLabel(subject, locale) && (
                <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                  {answerLanguageLabel(subject, locale)}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">
              {tr('難度分佈（易：中：難）', 'Difficulty mix (easy : medium : hard)')}
            </span>
            <div className="flex flex-wrap gap-2">
              {DIFF_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    setDiff(d.id)
                    setPaper(null)
                  }}
                  className={optionButton(diff === d.id)}
                >
                  {tr(d.zh, d.en)} {d.ratio}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {tr(
                '易、中、難係我哋內部標籤，比例亦係內部設定，唔係考評局嘅分佈。部分科目以稍高過公開試水平為目標，其他科目以接近公開試水平為目標。全部未經考生樣本校準。呢份卷只供練習，唔代表公開試等級。',
                'Easy, medium and hard are our internal labels, and the mix is set by us. It is not an HKEAA distribution. Some subjects aim a little above public-exam level and others aim close to it. None of this has been calibrated with a sample of candidates. This paper is for practice only and does not stand for a public-exam grade.',
              )}
            </p>
          </div>

          {subjectHasWritten && (
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-medium text-ink-soft">
                {tr('乙部 · 書寫題', 'Section B · written')}
              </span>
              <div className="flex flex-wrap gap-2">
                {WRITTEN_SIZES.map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      setWritten(n)
                      setPaper(null)
                    }}
                    className={optionButton(written === n)}
                  >
                    {n === 0 ? tr('唔要', 'None') : n}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {tr(
                  '書寫題冇客觀對錯，對答案時出參考答案同評分準則畀你自評，唔會計入甲部分數。最多 15 題，接近完整卷嘅書寫量。',
                  'Written questions have no objective right answer: the answer booklet shows a model answer and marking scheme for you to self-assess. They never count toward the Section A score. Up to 15 questions — close to a full paper’s written load.',
                )}
              </p>
            </div>
          )}

          <label className="mt-4 flex min-h-11 items-center gap-2.5">
            <input
              type="checkbox"
              checked={withExplain}
              onChange={(e) => {
                requestSeq.current += 1
                setWithExplain(e.target.checked)
                setPaper(null)
                setRevealCode(false)
                setBuildError(false)
              }}
              className="h-4 w-4 accent-accent-strong"
            />
            <span className="text-sm text-ink-soft">
              {tr('連答案卷一齊印（分開列印）', 'Include the answer booklet (printed separately)')}
              <span className="ml-1 text-xs text-ink-muted">
                {tr('唔剔＝純題目卷，可以計時做。生成後先加答案卷要重新生成，會再用一份額度。', 'Unchecked = questions only, so you can sit it timed. Adding the answer booklet after generating means a new paper and uses another credit.')}
              </span>
            </span>
          </label>

          <div aria-live="polite" className="mt-5 rounded-2xl border border-line bg-surface-raised p-4 text-sm leading-relaxed">
            <p className="text-ink">{!paywall?.loggedIn
              ? tr('登入之後先睇到餘額。每個帳戶免費試 1 份；之後單份 HK$12、10 份套裝 HK$79。2026 年 12 月 15 日開始收費。', 'Sign in to see your balance. Every account gets 1 free trial paper; after that a single paper is HK$12 and a pack of 10 is HK$79. Charging starts on 15 December 2026.')
              : !paywall.trialUsed
                ? tr(`今次用免費試用 1 份。現有付費額度 ${paywall.credits} 份；生成後付費額度不變。生成失敗唔扣額。`, `This paper uses your free trial. Paid credits now: ${paywall.credits}; unchanged after generating. If generation fails, nothing is deducted.`)
                : tr(`今次扣 1 份額度。現有餘額 ${paywall.credits} 份；生成後剩 ${Math.max(paywall.credits - 1, 0)} 份。生成失敗唔扣額。`, `This paper costs 1 credit. Balance now: ${paywall.credits}; after generating: ${Math.max(paywall.credits - 1, 0)}. If generation fails, nothing is deducted.`)}</p>
            <p className="mt-2 text-ink-soft">{tr('每次成功生成一份新卷扣 1 份額度，包括同一規格再生成（題目會重新抽），同改科目、課題、難度、語言，或者生成後先加答案卷。生成失敗或中斷後重試唔重扣。重印同一份已生成嘅卷唔扣額。基本功能免費，冇廣告；收費項目係列印練習卷，同未公開開賣嘅付費筆記。', 'Each successfully generated new paper costs 1 credit, including generating again with the same specification (questions are newly drawn), and changing subject, topics, difficulty or language, or adding the answer booklet afterwards. Retrying after a failed or interrupted generation does not deduct again. Reprinting the same generated paper costs nothing. Core features are free with no ads; the paid items are printable papers and paid notes, which are not on public sale yet.')}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {paywall !== null && !paywall.loggedIn && !paper ? (
              <Link
                href={`/sign-in?next=${encodeURIComponent(`/paper-warrior?subject=${subject}${topic ? `&topic=${topic}` : ''}`)}`}
                className="btn-primary !min-h-[52px] text-sm"
              >
                {tr('登入後用免費試生成', 'Sign in to generate with the free trial')}
              </Link>
            ) : (
            <button
              onClick={generate}
              disabled={busy}
              aria-busy={busy}
              className="btn-primary !min-h-[52px] text-sm"
            >
              <RefreshCw size={15} className={busy ? 'animate-spin' : undefined} />
              {busy ? tr('出緊卷…', 'Building…') : paper ? tr('重新生成新卷（再扣 1 份額度）', 'Generate a new paper (uses 1 more credit)') : paywall?.loggedIn && !paywall.trialUsed ? tr('生成試卷（用免費試用）', 'Generate paper (uses free trial)') : tr('生成試卷（扣 1 份額度）', 'Generate paper (uses 1 credit)')}
            </button>
            )}
            {paper && (
              <>
                <button
                  onClick={() => printPaper('paper')}
                  className="btn-secondary text-sm"
                >
                  <Printer size={15} /> {tr('只印試卷', 'Print paper only')}
                </button>
                {paper.withExplain && (
                  <button
                    onClick={() => printPaper('all')}
                    className="btn-secondary text-sm"
                  >
                    <Printer size={15} /> {tr('試卷＋答案卷', 'Paper + answer booklet')}
                  </button>
                )}
              </>
            )}
          </div>
          {paper && (
            <p className="mt-2 text-xs text-ink-muted">
              {tr(
                '喺列印視窗揀「另存為 PDF」就有電子檔；建議用 A4、黑白、實際大小（100%）。',
                'Choose “Save as PDF” in the print dialog for a file. A4, black and white, actual size (100%) works best.',
              )}
            </p>
          )}

          {paper && (
            <div className="mt-4 rounded-xl border border-accent/25 bg-surface-sunken p-3 text-sm text-accent-strong">
              <p>
                {tr(
                  `已生成甲部 ${paper.items.length} 題${paper.writtenItems.length ? `、乙部 ${paper.writtenItems.length} 題` : ''}，全卷 ${totalMarks} 分，建議時限 ${suggestedMinutes} 分鐘。`,
                  `${paper.items.length} Section A questions${paper.writtenItems.length ? ` and ${paper.writtenItems.length} Section B questions` : ''} ready — ${totalMarks} marks, suggested time ${suggestedMinutes} minutes.`,
                )}
              </p>
              <div className="mt-3 rounded-xl bg-surface-raised p-3">
                <p className="text-base font-medium text-ink">{tr('先存好呢份卷', 'Save this paper first')}</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {paper.historySaved
                    ? tr('已存入「我的列印卷」，關咗頁都開得返、重印唔扣額。亦可以而家另存 PDF。', 'Saved to My printable papers. Reopen it after closing the page; reprinting costs nothing. You can also save a PDF now.')
                    : paper.historyReason === 'consent'
                      ? tr('未同意現行私隱政策，所以未存入歷史。請先另存 PDF 或抄低卷號，關頁後未必搵得返。', 'Not saved to history because the current privacy policy is not agreed yet. Save a PDF or copy the paper code first; after closing, it may not be recoverable.')
                      : tr('歷史未存成功。請先另存 PDF 或抄低卷號，關頁後未必搵得返。', 'History could not be saved. Save a PDF or copy the paper code first; after closing, it may not be recoverable.')}
                </p>
                <p className="mt-2 text-lg font-medium tracking-wider text-ink">{paper.code}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className="btn-secondary min-h-11 text-sm" onClick={() => { void navigator.clipboard?.writeText(paper.code).then(() => setCodeCopied(true)).catch(() => {}) }}>
                    {codeCopied ? tr('卷號已複製', 'Code copied') : tr('複製卷號', 'Copy paper code')}
                  </button>
                  <button type="button" className="btn-secondary min-h-11 text-sm" onClick={() => printPaper(paper.withExplain ? 'all' : 'paper')}>
                    {tr('列印或另存 PDF', 'Print or save as PDF')}
                  </button>
                </div>
              </div>
              {paper.withExplain ? (
                <p className="mt-1">
                  {tr('做完紙筆之後，去 ', 'When you have finished on paper, go to ')}
                  <Link href={`/answer-sheet?p=${encodeURIComponent(paper.code)}`} className="font-medium underline underline-offset-2">
                    {tr('對答案頁', 'the answer sheet')}
                  </Link>
                  {tr('（卷號已印喺答案卷封面，任何裝置都開得返同一份）。', ' (the paper code is printed on the answer booklet cover — it reopens the same paper on any device).')}
                </p>
              ) : !revealCode ? (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setRevealCode(true)}
                    className="btn-secondary text-sm"
                  >
                    {tr('我做完了，顯示對答案連結', 'I have finished — show the answer link')}
                  </button>
                  <p className="mt-1 text-xs text-ink-muted">
                    {tr(
                      '未做完就不用按。純題目卷不印 QR，也不印卷號。',
                      'Do not press this until you have finished. The questions-only paper prints neither a QR code nor a paper code.',
                    )}
                  </p>
                </div>
              ) : (
                <div className="mt-2">
                  <p>
                    {tr(
                      '對答案頁會再問一次你是否做完，然後才顯示答案。',
                      'The answer sheet asks once more before it shows any answers.',
                    )}
                  </p>
                  <p className="mt-1">
                    <Link href={`/answer-sheet?p=${encodeURIComponent(paper.code)}`} className="font-medium underline underline-offset-2">
                      {tr('對答案頁', 'Answer sheet')}
                    </Link>
                    <span className="ml-2 tracking-wider">{paper.code}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {gateError && (
            <p className="mt-4 text-sm text-ink-soft" role="status">
              {gateError === 'login_required' ? (
                <>
                  {tr('列印卷免費試用要先登入帳戶。', 'Sign in to use your free trial printable paper.')}{' '}
                  <Link href={`/sign-in?next=${encodeURIComponent(`/paper-warrior?subject=${subject}${topic ? `&topic=${topic}` : ''}`)}`} className="font-medium underline underline-offset-2">
                    {tr('登入', 'Sign in')}
                  </Link>
                </>
              ) : (
                tr(
                  '免費試用已用完，額度亦已用晒。可以喺上面買單份 HK$12 或套裝 HK$79（10 份）。',
                  'Your free trial and credits are used up. Buy a single paper for HK$12 or the 10-paper pack for HK$79 above.',
                )
              )}
            </p>
          )}

          {paper === null && (
            <p className="mt-4 text-xs text-ink-muted" role={buildError ? 'status' : undefined}>
              {buildError
                ? chargeUnknown
                  ? tr(
                      '未能確認扣額狀態。再按一次會用同一份規格重試，總共只會扣一次，唔會重扣。',
                      'We could not confirm the charge status. Press again to retry the same paper — you will only be charged once in total.',
                    )
                  : tr(
                      '這次未能生成試卷，冇扣免費試用／額度。可以再按一次。',
                      'The paper could not be built this time, and no trial or credit was used. You can try again.',
                    )
                : tr('撳「生成試卷」就會即刻喺下面出現預覽。', 'Press “Generate paper” and a preview appears below.')}
            </p>
          )}
        </div>
      </div>

      {/* ── 模擬考試卷（螢幕預覽 + 列印本體）──────────────────────────── */}
      {paper && (
        <article className="exam-paper paper-sheet mt-8 rounded-2xl border border-line bg-white p-8 text-neutral-900">
          <style>{`
            .exam-paper { font-family: "Noto Serif TC", "Songti TC", "PMingLiU", serif; }
            .exam-paper .exam-sans { font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif; }
            .exam-ruled {
              background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #c9c9c9 27px, #c9c9c9 28px);
              -webkit-print-color-adjust: exact; print-color-adjust: exact;
            }
            @media print {
              @page {
                size: A4;
                margin: 16mm 15mm 18mm;
                @top-left { content: "DSE Level Up ${ptr('模擬練習卷', 'Mock Practice Paper')} — ${subjectName.replace(/"/g, '')}"; font-size: 9pt; color: #555; }
                @bottom-center { content: "${ptr('第', 'Page')} " counter(page) " ${ptr('頁（共', 'of')} " counter(pages) "${ptr('頁）', '')}"; font-size: 9pt; color: #555; }
                @bottom-right { content: "${ptr('非香港考試及評核局試卷', 'Not an HKEAA paper')}"; font-size: 8pt; color: #777; }
              }
              .exam-paper { border: 0 !important; padding: 0 !important; margin: 0 !important; border-radius: 0 !important; font-size: 11.5pt; line-height: 1.55; break-inside: auto; }
              .exam-page-break { break-before: page; page-break-before: always; }
              .exam-cover { break-after: page; page-break-after: always; }
              .exam-q { break-inside: avoid; }
              .exam-q-long { break-inside: auto; }
              .exam-subq { break-inside: avoid; }
              .exam-keep-next { break-after: avoid; }
              .exam-ruled-line { break-inside: avoid; }
              .exam-paper h3, .exam-paper h4 { break-after: avoid; }
              .exam-end { break-before: avoid; }
              .exam-paper table thead { display: table-header-group; }
              .exam-paper table tr { break-inside: avoid; }
              body[data-print-scope="paper"] .answer-booklet { display: none !important; }
            }
          `}</style>

          {/* 封面 */}
          <section className="exam-cover">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/logo-owl.png" alt="" aria-hidden width={52} height={52} className="h-[52px] w-[52px] rounded-lg" />
                <div>
                  <p className="exam-sans text-lg font-bold tracking-wide">DSE Level Up</p>
                  <p className="exam-sans text-sm">{ptr('模擬練習卷', 'Mock Practice Paper')}</p>
                </div>
              </div>
              <div className="exam-sans border border-neutral-800 px-3 py-2 text-sm leading-7">
                <p>{ptr('姓名', 'Name')}：＿＿＿＿＿＿＿＿＿＿</p>
                <p>{ptr('班別', 'Class')}：＿＿＿＿＿　{ptr('學號', 'No.')}：＿＿＿＿</p>
                <p>{ptr('日期', 'Date')}：＿＿＿＿＿＿＿＿＿＿</p>
              </div>
            </div>

            <div className="mt-10 text-center">
              <h2 className="text-3xl font-bold tracking-wide">{subjectName}</h2>
              <p className="mt-2 text-lg">{topicName}</p>
              <p className="exam-sans mt-4 text-base">
                {ptr(`建議時限：${suggestedMinutes} 分鐘`, `Suggested time: ${suggestedMinutes} minutes`)}
                {'　｜　'}
                {ptr(`全卷滿分：${totalMarks} 分`, `Total: ${totalMarks} marks`)}
              </p>
              <p className="exam-sans mt-1 text-sm text-neutral-600">
                {ptr(
                  `甲部選擇題 ${paper.items.length} 題（${mcMarks} 分）${paper.writtenItems.length ? `；乙部書寫題 ${paper.writtenItems.length} 題（${writtenMarks} 分）` : ''}；本卷以${pen ? '英文' : '中文'}作答。`,
                  `Section A: ${paper.items.length} multiple-choice questions (${mcMarks} marks)${paper.writtenItems.length ? `; Section B: ${paper.writtenItems.length} written questions (${writtenMarks} marks)` : ''}. Answer in English.`,
                )}
              </p>
            </div>

            <div className="mt-10">
              <h3 className="exam-sans text-base font-bold">{ptr('考生須知', 'Instructions')}</h3>
              <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-[15px] leading-relaxed">
                <li>{ptr('開始前先在封面填寫姓名、班別及日期；未獲指示前不要翻開試卷。', 'Fill in your name, class and date on this cover. Do not open the paper until you are told to start.')}</li>
                <li>{ptr('本卷所有題目均須作答。按每題分數分配時間，建議時限只供參考。', 'Attempt all questions. Use the marks for each question to pace yourself; the suggested time is a guide.')}</li>
                <li>{ptr('甲部在每題後的答題格內剔選一個答案，或在卷末答題紙上填寫。', 'For Section A, tick one box after each question, or mark your choices on the answer grid at the end of the paper.')}</li>
                {paper.writtenItems.length > 0 && (
                  <li>{ptr('乙部在題目下預留的橫線上作答，字體須清晰可讀；空間不足時可在草稿紙續寫並註明題號。', 'For Section B, write on the ruled lines provided, legibly. If you run out of space, continue on the rough-work page and label the question number.')}</li>
                )}
                <li>{ptr('草稿紙上的內容不會評分。不要在頁邊作答，頁邊答案不予評閱。', 'Rough work is not marked. Do not write answers in the margins; they will not be marked.')}</li>
                <li>{ptr('除題目另有指示外，計算步驟須清楚列明；答案按題目要求的小數位或有效數字寫出。', 'Unless a question says otherwise, show your working clearly and give answers to the decimal places or significant figures asked for.')}</li>
                <li>{ptr('完成後先自行檢查一次，再對照答案卷或對答案頁核對。', 'When you finish, check your work once before marking it against the answer booklet or answer sheet.')}</li>
              </ol>
            </div>

            <div className="exam-sans mt-10 border border-neutral-800 px-4 py-3 text-center text-sm font-medium">
              {ptr(
                '本卷由 DSE Level Up 獨立編製，只作練習用途，並非香港考試及評核局試卷，題目亦非官方試題。',
                'This paper was prepared independently by DSE Level Up for practice only. It is not a Hong Kong Examinations and Assessment Authority paper, and the questions are not official examination questions.',
              )}
            </div>
          </section>

          {/* 甲部 */}
          <section>
            <h3 className="exam-sans border-b-2 border-neutral-800 pb-1 text-lg font-bold">
              {ptr(`甲部　選擇題（${mcMarks} 分）`, `Section A — Multiple Choice (${mcMarks} marks)`)}
            </h3>
            <ol className="mt-5 space-y-6">
              {paper.items.map((item, i) => (
                <li key={item.id} className="exam-q paper-q">
                  <div className="flex items-start justify-between gap-4">
                    <div className="leading-relaxed">
                      <span className="font-bold">{i + 1}.</span>{' '}
                      <MathText>{pText(item.content, item.contentEn)}</MathText>
                    </div>
                    <span className="exam-sans flex shrink-0 flex-col items-end gap-0.5 text-sm text-neutral-600">
                      {item.displayId ? <span data-question-display-id={item.displayId} className="font-mono text-[11px] tracking-wide">{item.displayId}</span> : null}
                      <span>{ptr(`（${item.marks || 1} 分）`, `(${item.marks || 1} ${item.marks === 1 ? 'mark' : 'marks'})`)}</span>
                    </span>
                  </div>
                  <QuestionMedia image={item.image} en={pen} print />
                  <ul className="mt-2 space-y-1.5 pl-6">
                    {item.options.map((opt, oi) => (
                      <li key={oi} className="leading-relaxed">
                        {LETTERS[oi]}.{' '}
                        <MathText>{pText(opt, item.optionsEn[oi])}</MathText>
                      </li>
                    ))}
                  </ul>
                  <p className="exam-sans mt-2 pl-6 text-sm tracking-wide">
                    {ptr('作答', 'Answer')}：
                    {item.options.map((_, oi) => (
                      <span key={oi} className="mr-4">
                        ☐ {LETTERS[oi]}
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* 乙部 */}
          {paper.writtenItems.length > 0 && (
            <section className="exam-page-break">
              <h3 className="exam-sans border-b-2 border-neutral-800 pb-1 text-lg font-bold">
                {ptr(`乙部　書寫題（${writtenMarks} 分）`, `Section B — Written Questions (${writtenMarks} marks)`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                {ptr(
                  '在每題下預留的橫線上作答。書寫題沒有唯一客觀答案，完成後對照答案卷的參考答案及評分準則自評。',
                  'Write on the ruled lines under each question. Written questions have no single objective answer; mark them against the model answers and marking schemes in the answer booklet.',
                )}
              </p>
              <ol className="mt-5 space-y-8">
                {paper.writtenItems.map((q, i) => {
                  const lines = Math.min(28, Math.max(6, q.marks * 2))
                  return (
                    <li key={q.id} className={q.type === 'long' ? 'exam-q-long' : 'exam-q paper-q'}>
                      <div className="exam-keep-next flex items-start justify-between gap-4">
                        <div className="leading-relaxed">
                          <span className="font-bold">{paper.items.length + i + 1}.</span>{' '}
                          <MathText>{pText(q.content, q.contentEn)}</MathText>
                        </div>
                        <span className="exam-sans flex shrink-0 flex-col items-end gap-0.5 text-sm text-neutral-600">
                          {q.displayId ? <span data-question-display-id={q.displayId} className="font-mono text-[11px] tracking-wide">{q.displayId}</span> : null}
                          <span>{ptr(
                            `（${q.marks} 分${q.suggestedMinutes ? `，建議 ${q.suggestedMinutes} 分鐘` : ''}）`,
                            `(${q.marks} marks${q.suggestedMinutes ? `, ~${q.suggestedMinutes} min` : ''})`,
                          )}</span>
                        </span>
                      </div>
                      <QuestionMedia image={q.image} en={pen} print />
                      {q.format === 'table' && isRenderableTable(pen && q.tableEn ? q.tableEn : q.table) ? (
                        <div className="mt-3">
                          <PrintTable
                            table={(pen && q.tableEn ? q.tableEn : q.table)!}
                            mode="blank"
                            en={pen}
                          />
                        </div>
                      ) : (q.format === 'matching' &&
                          isRenderableMatching(pen && q.matchingEn ? q.matchingEn : q.matching)) ||
                        (q.format === 'cloze' &&
                          isRenderableCloze(pen && q.clozeEn ? q.clozeEn : q.cloze)) ||
                        (q.format === 'true_false' &&
                          isRenderableTrueFalse(pen && q.trueFalseEn ? q.trueFalseEn : q.trueFalse)) ||
                        (q.format === 'ordering' &&
                          isRenderableOrdering(pen && q.orderingEn ? q.orderingEn : q.ordering)) ||
                        (q.format === 'labelling' &&
                          isRenderableLabelling(pen && q.labellingEn ? q.labellingEn : q.labelling)) ||
                        (q.format === 'note_taking' &&
                          isRenderableNoteTaking(pen && q.noteTakingEn ? q.noteTakingEn : q.noteTaking)) ? (
                        <div className="mt-3">
                          <PrintInteractive
                            format={
                              q.format as
                                | 'matching'
                                | 'cloze'
                                | 'true_false'
                                | 'ordering'
                                | 'labelling'
                                | 'note_taking'
                            }
                            matching={(pen && q.matchingEn ? q.matchingEn : q.matching) as MatchingSpec | undefined}
                            cloze={(pen && q.clozeEn ? q.clozeEn : q.cloze) as ClozeSpec | undefined}
                            trueFalse={
                              (pen && q.trueFalseEn ? q.trueFalseEn : q.trueFalse) as
                                | TrueFalseSpec
                                | undefined
                            }
                            ordering={(pen && q.orderingEn ? q.orderingEn : q.ordering) as OrderingSpec | undefined}
                            labelling={(pen && q.labellingEn ? q.labellingEn : q.labelling) as LabellingSpec | undefined}
                            noteTaking={(pen && q.noteTakingEn ? q.noteTakingEn : q.noteTaking) as NoteTakingSpec | undefined}
                            mode="blank"
                            en={pen}
                          />
                        </div>
                      ) : (q.format === 'drawing' &&
                          isRenderableDrawing(pen && q.drawingEn ? q.drawingEn : q.drawing)) ||
                        (q.format === 'stimulus' &&
                          isRenderableStimulus(pen && q.stimulusEn ? q.stimulusEn : q.stimulus)) ||
                        (q.format === 'code' &&
                          isRenderableCode(pen && q.codeEn ? q.codeEn : q.code)) ||
                        (q.format === 'staff_notation' &&
                          isRenderableStaffNotation(
                            pen && q.staffNotationEn ? q.staffNotationEn : q.staffNotation,
                          )) ? (
                        <div className="mt-3">
                          <PrintWrittenFormat
                            format={q.format as 'drawing' | 'stimulus' | 'code' | 'staff_notation'}
                            drawing={(pen && q.drawingEn ? q.drawingEn : q.drawing) as DrawingSpec | undefined}
                            stimulus={(pen && q.stimulusEn ? q.stimulusEn : q.stimulus) as StimulusSpec | undefined}
                            code={(pen && q.codeEn ? q.codeEn : q.code) as CodeSpec | undefined}
                            staffNotation={
                              (pen && q.staffNotationEn ? q.staffNotationEn : q.staffNotation) as
                                | StaffNotationSpec
                                | undefined
                            }
                            mode="blank"
                            en={pen}
                            stemText={pText(q.content, q.contentEn)}
                          />
                        </div>
                      ) : (
                        <RuledLines lines={lines} className="mt-3" />
                      )}
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          <p className="exam-end exam-sans mt-10 text-center text-base font-bold tracking-[0.5em]">
            {ptr('全卷完', 'END OF PAPER')}
          </p>
          {sectionFooter}

          {/* 甲部答題紙 */}
          <section className="exam-page-break">
            <h3 className="exam-sans border-b-2 border-neutral-800 pb-1 text-lg font-bold">
              {ptr('甲部答題紙', 'Section A Answer Grid')}
            </h3>
            <p className="exam-sans mt-2 text-sm text-neutral-700">
              {ptr('姓名', 'Name')}：＿＿＿＿＿＿＿＿　{ptr('班別', 'Class')}：＿＿＿＿＿
              <span className="ml-3">{ptr('在每題所選答案的格內填滿或剔選。', 'Fill or tick one box for each question.')}</span>
            </p>
            <div className="exam-sans mt-4 grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-4">
              {paper.items.map((item, i) => (
                <div key={item.id} className="flex items-center gap-2 border-b border-neutral-300 py-1.5">
                  <span className="w-7 font-bold">{i + 1}.</span>
                  {item.options.map((_, oi) => (
                    <span key={oi} className="tracking-wide">☐{LETTERS[oi]}</span>
                  ))}
                </div>
              ))}
            </div>
          </section>

          {/* 草稿紙 */}
          <section className="exam-page-break">
            <h3 className="exam-sans border-b-2 border-neutral-800 pb-1 text-lg font-bold">
              {ptr('草稿紙（不計分）', 'Rough Work (not marked)')}
            </h3>
            <RuledLines lines={23} className="mt-4" />
          </section>

          {/* 答案卷（分開列印） */}
          {paper.withExplain && (
            <section className="answer-booklet exam-page-break">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icons/logo-owl.png" alt="" aria-hidden width={40} height={40} className="h-10 w-10 rounded-md" />
                <div>
                  <h3 className="exam-sans text-xl font-bold">
                    {ptr('答案卷', 'Answer Booklet')} — {subjectName}
                  </h3>
                  <p className="exam-sans text-sm text-neutral-600">
                    {ptr('DSE Level Up 模擬練習卷，非香港考試及評核局試卷。', 'DSE Level Up mock practice paper — not an HKEAA paper.')}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-4 border border-neutral-400 px-4 py-3">
                <QRCode value={answerSheetUrl(paper.spec)} size={84} className="shrink-0 rounded" />
                <div className="exam-sans min-w-0 text-sm leading-relaxed">
                  <p className="font-medium">
                    {ptr('卷號', 'Paper code')}：<span className="tracking-wider">{paper.code}</span>
                  </p>
                  <p className="mt-0.5 text-neutral-700">
                    {ptr(
                      '掃描左邊 QR 或輸入卷號，可在任何裝置開啟對答案頁，錯題會入錯題紀錄。',
                      'Scan the QR code or enter the paper code on any device to open the answer sheet; mistakes feed your error log.',
                    )}
                  </p>
                </div>
              </div>

              <h4 className="exam-sans mt-6 text-base font-bold">
                {ptr('甲部答案', 'Section A answers')}
              </h4>
              <div className="exam-sans mt-2 grid grid-cols-4 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-8">
                {paper.items.map((item, i) => (
                  <p key={item.id} className="border-b border-neutral-300 py-1">
                    <span className="font-bold">{i + 1}.</span>{' '}
                    {item.answerIndex !== undefined ? LETTERS[item.answerIndex] : '—'}
                  </p>
                ))}
              </div>

              <h4 className="exam-sans mt-6 text-base font-bold">
                {ptr('甲部解析', 'Section A explanations')}
              </h4>
              <ol className="mt-3 space-y-4">
                {paper.items.map((item, i) => (
                  <li key={item.id} className="exam-q leading-relaxed">
                    <span className="font-bold">{i + 1}.</span>{' '}
                    {item.displayId ? <span data-question-display-id={item.displayId} className="exam-sans font-mono text-[11px] tracking-wide text-neutral-600">{item.displayId}　</span> : null}
                    {item.answerIndex !== undefined && (
                      <span className="exam-sans font-medium">
                        {ptr('答案', 'Answer')} {LETTERS[item.answerIndex]}：
                        <MathText>{pText(item.options[item.answerIndex], item.optionsEn[item.answerIndex])}</MathText>
                        {'　'}
                      </span>
                    )}
                    <MathText>{pText(item.explanation, item.explanationEn)}</MathText>
                  </li>
                ))}
              </ol>

              {paper.writtenItems.length > 0 && (
                <>
                  <h4 className="exam-sans mt-8 text-base font-bold">
                    {ptr('乙部參考答案及評分準則', 'Section B model answers and marking schemes')}
                  </h4>
                  <ol className="mt-3 space-y-6">
                    {paper.writtenItems.map((q, i) => (
                      <li key={q.id} className="exam-q-long leading-relaxed">
                        <p>
                          <span className="font-bold">{paper.items.length + i + 1}.</span>{' '}
                          {q.displayId ? <span data-question-display-id={q.displayId} className="exam-sans font-mono text-[11px] tracking-wide text-neutral-600">{q.displayId}　</span> : null}
                          <span className="exam-sans text-sm text-neutral-600">
                            {ptr(`（${q.marks} 分）`, `(${q.marks} marks)`)}
                          </span>
                        </p>
                        {q.format === 'table' && isRenderableTable(pen && q.tableEn ? q.tableEn : q.table) && (
                          <div className="mt-2">
                            <PrintTable
                              table={(pen && q.tableEn ? q.tableEn : q.table)!}
                              mode="answer"
                              en={pen}
                            />
                          </div>
                        )}
                        {((q.format === 'matching' &&
                          isRenderableMatching(pen && q.matchingEn ? q.matchingEn : q.matching)) ||
                          (q.format === 'cloze' &&
                            isRenderableCloze(pen && q.clozeEn ? q.clozeEn : q.cloze)) ||
                          (q.format === 'true_false' &&
                            isRenderableTrueFalse(
                              pen && q.trueFalseEn ? q.trueFalseEn : q.trueFalse,
                            )) ||
                          (q.format === 'ordering' &&
                            isRenderableOrdering(pen && q.orderingEn ? q.orderingEn : q.ordering)) ||
                          (q.format === 'labelling' &&
                            isRenderableLabelling(pen && q.labellingEn ? q.labellingEn : q.labelling)) ||
                          (q.format === 'note_taking' &&
                            isRenderableNoteTaking(
                              pen && q.noteTakingEn ? q.noteTakingEn : q.noteTaking,
                            ))) && (
                          <div className="mt-2">
                            <PrintInteractive
                              format={
                                q.format as
                                  | 'matching'
                                  | 'cloze'
                                  | 'true_false'
                                  | 'ordering'
                                  | 'labelling'
                                  | 'note_taking'
                              }
                              matching={
                                (pen && q.matchingEn ? q.matchingEn : q.matching) as
                                  | MatchingSpec
                                  | undefined
                              }
                              cloze={
                                (pen && q.clozeEn ? q.clozeEn : q.cloze) as ClozeSpec | undefined
                              }
                              trueFalse={
                                (pen && q.trueFalseEn ? q.trueFalseEn : q.trueFalse) as
                                  | TrueFalseSpec
                                  | undefined
                              }
                              ordering={(pen && q.orderingEn ? q.orderingEn : q.ordering) as OrderingSpec | undefined}
                              labelling={(pen && q.labellingEn ? q.labellingEn : q.labelling) as LabellingSpec | undefined}
                              noteTaking={(pen && q.noteTakingEn ? q.noteTakingEn : q.noteTaking) as NoteTakingSpec | undefined}
                              mode="answer"
                              en={pen}
                            />
                          </div>
                        )}
                        {((q.format === 'drawing' &&
                          isRenderableDrawing(pen && q.drawingEn ? q.drawingEn : q.drawing)) ||
                          (q.format === 'stimulus' &&
                            isRenderableStimulus(pen && q.stimulusEn ? q.stimulusEn : q.stimulus)) ||
                          (q.format === 'code' &&
                            isRenderableCode(pen && q.codeEn ? q.codeEn : q.code)) ||
                          (q.format === 'staff_notation' &&
                            isRenderableStaffNotation(
                              pen && q.staffNotationEn ? q.staffNotationEn : q.staffNotation,
                            ))) && (
                          <div className="mt-2">
                            <PrintWrittenFormat
                              format={q.format as 'drawing' | 'stimulus' | 'code' | 'staff_notation'}
                              drawing={(pen && q.drawingEn ? q.drawingEn : q.drawing) as DrawingSpec | undefined}
                              stimulus={(pen && q.stimulusEn ? q.stimulusEn : q.stimulus) as StimulusSpec | undefined}
                              code={(pen && q.codeEn ? q.codeEn : q.code) as CodeSpec | undefined}
                              staffNotation={
                                (pen && q.staffNotationEn ? q.staffNotationEn : q.staffNotation) as
                                  | StaffNotationSpec
                                  | undefined
                              }
                              mode="answer"
                              en={pen}
                              stemText={pText(q.content, q.contentEn)}
                            />
                          </div>
                        )}
                        {q.referenceAnswer && (
                          <div className="mt-1.5">
                            <span className="exam-sans font-medium">{ptr('參考答案', 'Model answer')}：</span>
                            <MathText>{pText(q.referenceAnswer, q.referenceAnswerEn)}</MathText>
                          </div>
                        )}
                        {q.markingScheme && (
                          <div className="mt-1.5">
                            <span className="exam-sans font-medium">{ptr('評分準則', 'Marking scheme')}：</span>
                            <MathText>{pText(q.markingScheme, q.markingSchemeEn)}</MathText>
                          </div>
                        )}
                        {q.explanation && (
                          <div className="mt-1.5">
                            <span className="exam-sans font-medium">{ptr('解析', 'Notes')}：</span>
                            <MathText>{pText(q.explanation, q.explanationEn)}</MathText>
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </>
              )}

              <p className="exam-end exam-sans mt-10 text-center text-base font-bold tracking-[0.5em]">
                {ptr('答案卷完', 'END OF ANSWER BOOKLET')}
              </p>
              {sectionFooter}
            </section>
          )}
        </article>
      )}

      {paper === null && (
        <div className="no-print mt-8 rounded-2xl border border-line bg-surface-raised p-8 text-center text-sm text-ink-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/illustrations/empty-print.svg" alt="" aria-hidden width={640} height={427} loading="lazy" className="mx-auto mb-4 w-60 rounded-2xl object-cover" />
          <h2 className="mb-1 text-lg font-semibold text-ink">{tr('仲未有卷', 'No paper yet')}</h2>
          <p>{tr('仲未有卷。撳上面「生成試卷」開始。', 'No paper yet — press “Generate paper” above to start.')}</p>
        </div>
      )}

      <p className="no-print mt-6 text-center text-sm">
        <Link href="/answer-sheet" className="btn-text">
          {tr('已經做完紙筆？去對答案', 'Already finished on paper? Check your answers')} <ArrowRight size={15} />
        </Link>
      </p>
    </div>
  )
}
