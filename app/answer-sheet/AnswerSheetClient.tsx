'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ClipboardCheck, Lightbulb, ArrowRight, Check, RotateCcw, Save, Bookmark, BookmarkCheck, Square, SquareCheck } from 'lucide-react'
import SubjectMark from '@/components/marks/SubjectMark'
import CauseMark from '@/components/marks/CauseMark'
import { useLocale } from '@/lib/i18n'
import { paperText } from '@/lib/localePreference'
import MathText from '@/components/MathText'
import ExplanationBody from '@/components/ExplanationBody'
import { isGenericMarkingScale, isGenericWritingGuide } from '@/lib/genericWritingGuide'
import { subjects } from '@/data/subjects'
// The key is loaded from the server after the student confirms they have finished.
// The browser bundle for this page does not include the question banks.
import type { SelfAssessment, WrittenQuestion } from '@/data/questions/types'
import { logReverseError, type ReverseCause } from '@/lib/reverseLog'
import { recordAttempt } from '@/lib/progress'
import { recordTopicOutcomes } from '@/lib/topicStats'
import { predictGrade } from '@/lib/grading'
import { getPracticeCutoffs } from '@/data/cutoffs'
import { decodePaperCode, LETTERS, type PaperItem, type PaperSpec } from '@/lib/paper/paper'
import { addBookmark, isBookmarked, removeBookmark } from '@/lib/bookmarks'

// 紙筆對答案 —— 一入嚟就係一份【答案紙】。
//
// 2026-08-14 改版：原本要逐題撳返你喺紙上揀咗邊個字母，先至肯揭答案。做完紙筆
// 再喺電話上重輸二十次 A/B/C/D，係一重冇必要嘅苦工 —— 學生手上已經有張紙，
// 2026-11-26: the page does not show answers until the student confirms they have finished.
//
// 代價講清楚：舊流程「先自報、後揭曉」順帶擋住咗「睇完答案先話自己啱」。而家
// 呢層冇咗，自評屬誠信制。呢個係可以接受嘅 —— 成績只入自己部機、冇人比較、
// 冇排名，呃到嘅只有自己。換返嚟嘅係真係有人肯用。
//
// 錯因自診完整保留：剔「未揀中」先出三維自診，一樣寫入 dse_reverse_log 餵錯因雷達。

const REVERSE_CAUSES: {
  key: ReverseCause; zh: string; zhDesc: string; en: string; enDesc: string
}[] = [
  { key: 'A', zh: '概念盲區', en: 'Conceptual Blindspot',
    zhDesc: '未完全理解定理底層邏輯（如忽略定義域或公式前提條件）',
    enDesc: "Didn't fully grasp the underlying theorem (e.g. ignored a domain or a formula precondition)" },
  { key: 'B', zh: '審題陷阱', en: 'HKEAA Reading Trap',
    zhDesc: '踩中題目隱蔽字眼、關鍵限制或雙重否定句',
    enDesc: 'Fell for a hidden keyword, constraint or double-negative in the question' },
  { key: 'C', zh: '運算粗心', en: 'Execution / Calculator Error',
    zhDesc: '按錯計算機或純運算失誤，思路其實正確',
    enDesc: 'Mis-keyed the calculator or a pure arithmetic slip — the method was right' },
]

type Mark = 'right' | 'wrong'

// `react-hooks/purity` 唔准喺 component body 內直接叫 Date.now()。時間戳確實要
// 喺事件發生嗰刻先取（唔可以喺 render 期預先算），所以抽去 module scope。
const nowMs = () => Date.now()

// 乙部自評三級 → 課題掌握度權重。同 LongPracticeSession 嘅 CREDIT 一致：
// 「部分明白」記半分而非 0 —— 寫得出部分步驟同完全唔識唔應該當同一件事。
const WRITTEN_CREDIT: Record<WrittenLevel, number> = { full: 1, partial: 0.5, none: 0 }
type WrittenLevel = Extract<SelfAssessment, 'full' | 'partial' | 'none'>

const WRITTEN_LEVELS: { key: WrittenLevel; zh: string; en: string; cls: string }[] = [
  { key: 'full', zh: '大致對到', en: 'Mostly matches', cls: 'border-accent/50 bg-surface-sunken text-accent-strong' },
  { key: 'partial', zh: '對到部分', en: 'Partly', cls: 'border-gold/50 bg-surface-sunken text-gold-strong' },
  { key: 'none', zh: '未對到', en: 'Not yet', cls: 'border-line-strong bg-line text-ink-soft' },
]

export default function AnswerSheetClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)
 const params = useSearchParams()

 const [code, setCode] = useState('')
 const [paper, setPaper] = useState<
    { spec: PaperSpec; items: PaperItem[]; writtenItems: WrittenQuestion[] } | null
  >(null)
 const [writtenLevels, setWrittenLevels] = useState<Record<string, WrittenLevel>>({})
  const [error, setError] = useState(false)
  const [errorKind, setErrorKind] = useState<'login' | 'not_owned' | 'other'>('other')
  // 題目改成按需載入，所以開卷有一段等待。冇呢個狀態嘅話，撳「開卷」之後
  // 畫面幾百毫秒完全冇反應 —— 學生只會再撳多次。
  const [busy, setBusy] = useState(false)
  const [marks, setMarks] = useState<Record<string, Mark>>({})
  const [causes, setCauses] = useState<Record<string, ReverseCause>>({})
  const [scoreInput, setScoreInput] = useState('')
  const [minutesInput, setMinutesInput] = useState('')
  const [saved, setSaved] = useState<{ score: number; total: number; grade: string; topics: number } | null>(null)
  // 對答案方式：quick＝開卷即出答案逐題自剔（原有流程，掃紙最快）；
  // exam＝先入返紙上揀咗嘅 A/B/C/D，交卷先一次過對（或逐題即時對）。
  const [mode, setMode] = useState<'quick' | 'exam'>('quick')
  const [revealMode, setRevealMode] = useState<'submit' | 'instant'>('submit')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [filter, setFilter] = useState<'all' | 'wrong' | 'unmarked'>('all')
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({})
  const [writtenChecks, setWrittenChecks] = useState<Record<string, string[]>>({})

  const load = useCallback(async (raw: string) => {
    const spec = decodePaperCode(raw)
    if (!spec) {
      setError(true)
      setPaper(null)
      return
    }
    setBusy(true)
    setError(false)
    try {
      const res = await fetch('/api/paper/key', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: raw.trim() }),
      })
      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { error?: string } | null
        setErrorKind(
          errBody?.error === 'login_required'
            ? 'login'
            : errBody?.error === 'paper_not_owned'
              ? 'not_owned'
              : 'other',
        )
        setError(true)
        setPaper(null)
        return
      }
      const body = (await res.json()) as {
        spec: PaperSpec
        items: PaperItem[]
        writtenItems: WrittenQuestion[]
      }
      if (!body.items?.length) {
        setError(true)
        setPaper(null)
        return
      }
      setMarks({})
      setCauses({})
      setWrittenLevels({})
      setAnswers({})
      setSubmitted(false)
      setConfirmSubmit(false)
      setFilter('all')
      setWrittenChecks({})
      setBookmarked(Object.fromEntries(body.items.map((it) => [it.question.id, isBookmarked(body.spec.subject, it.question.id)])))
      setScoreInput('')
      setMinutesInput('')
      setSaved(null)
      setPaper({ spec: body.spec, items: body.items, writtenItems: body.writtenItems ?? [] })
    } catch {
      setError(true)
      setPaper(null)
    } finally {
      setBusy(false)
    }
  }, [])

  // Prefill from ?p= but do not fetch the key until the student confirms.
  useEffect(() => {
    const p = params.get('p')
    if (p) setCode(p)
  }, [params])

  const subjectMeta = subjects.find((s) => s.id === paper?.spec.subject)

  // 鍵盤入答案：考試模式按 A–D 入第一條未入嘅題，入完跳去下一條未入。
  useEffect(() => {
    if (!paper || mode !== 'exam' || submitted) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      const idx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase())
      if (idx < 0) return
      const item = paper.items.find((it) => answers[it.question.id] === undefined && idx < it.options.length)
      if (!item) return
      e.preventDefault()
      chooseAnswer(item, idx)
      const next = paper.items.find((it) => it.question.id !== item.question.id && answers[it.question.id] === undefined)
      if (next) jumpTo(next.question.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // chooseAnswer/jumpTo 只用 state setter 同 DOM，唔入 deps 避免每 render 重綁
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper, mode, submitted, answers, revealMode])

  const tally = useMemo(() => {
    const values = Object.values(marks)
    const right = values.filter((m) => m === 'right').length
    return { marked: values.length, right, wrong: values.length - right }
  }, [marks])

  const revealed = mode === 'quick' || submitted
  const answeredCount = paper ? paper.items.filter((it) => answers[it.question.id] !== undefined).length : 0
  const unanswered = paper ? paper.items.length - answeredCount : 0
  const wrongItems = paper ? paper.items.filter((it) => marks[it.question.id] === 'wrong') : []
  const sectionAMarks = paper ? paper.items.reduce((n, it) => n + (it.question.marks || 1), 0) : 0
  const sectionAEarned = paper
    ? paper.items.reduce((n, it) => n + (marks[it.question.id] === 'right' ? it.question.marks || 1 : 0), 0)
    : 0
  const sectionBMarks = paper ? paper.writtenItems.reduce((n, q) => n + (q.marks || 0), 0) : 0
  const writtenDone = paper ? paper.writtenItems.filter((q) => writtenLevels[q.id]).length : 0

  function chooseAnswer(item: PaperItem, idx: number) {
    setAnswers((prev) => ({ ...prev, [item.question.id]: idx }))
    if (revealMode === 'instant' || submitted) {
      setMarks((prev) => ({ ...prev, [item.question.id]: idx === item.answerIndex ? 'right' : 'wrong' }))
    }
  }

  function submitExam() {
    if (!paper) return
    if (unanswered > 0 && !confirmSubmit) {
      setConfirmSubmit(true)
      return
    }
    setMarks(Object.fromEntries(
      paper.items
        .filter((it) => answers[it.question.id] !== undefined)
        .map((it) => [it.question.id, answers[it.question.id] === it.answerIndex ? 'right' : 'wrong'] as const),
    ))
    setSubmitted(true)
    setConfirmSubmit(false)
  }

  function jumpTo(id: string) {
    document.getElementById(`paper-q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function jumpNextUnmarked() {
    if (!paper) return
    const target = mode === 'exam' && !submitted
      ? paper.items.find((it) => answers[it.question.id] === undefined)
      : paper.items.find((it) => !marks[it.question.id])
    if (target) jumpTo(target.question.id)
  }

  function toggleBookmarkItem(item: PaperItem) {
    if (!paper) return
    const id = item.question.id
    if (bookmarked[id]) removeBookmark(paper.spec.subject, id)
    else addBookmark({ subjectId: paper.spec.subject, questionId: id, topic: item.question.topicZh, folder: tr('紙筆錯題', 'Paper mistakes') })
    setBookmarked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function bookmarkAllWrong() {
    if (!paper) return
    for (const it of wrongItems) {
      addBookmark({ subjectId: paper.spec.subject, questionId: it.question.id, topic: it.question.topicZh, folder: tr('紙筆錯題', 'Paper mistakes') })
    }
    setBookmarked((prev) => ({ ...prev, ...Object.fromEntries(wrongItems.map((it) => [it.question.id, true])) }))
  }

  // 錯因自診 → 寫入 reverseLog（同 practice 用同一條 key，錯因雷達即時見到）
  function chooseCause(item: PaperItem, cause: ReverseCause) {
    if (!paper) return
    setCauses((prev) => ({ ...prev, [item.question.id]: cause }))
    logReverseError({
      subjectId: paper.spec.subject,
      questionId: item.question.id,
      topic: item.question.topicZh,
      topicId: item.question.topic,
      cause,
      // 紙筆流程冇收集學生實際揀咗邊個選項（佢張紙先有），故留空而唔係老作一個
      selected: '',
      correct: item.options[item.answerIndex],
      ts: nowMs(),
      difficulty: item.question.difficulty,
    })
  }

  /**
   * 乙部自評 —— 跟足 2026-07-31 Brian 拍板嘅規則（見 LongPracticeSession 檔頭）：
   * 只寫 topicStats（同 reverseLog，若學生肯揀錯因），**唔會**入 recordAttempt，
   * 所以唔會流入甲部成績、整體準確率或等級預測。自評係學生自己講嘅嘢，
   * 混入客觀指標就等於把主觀數據當客觀分展示。
   */
  function assessWritten(q: WrittenQuestion, level: WrittenLevel) {
    if (!paper || writtenLevels[q.id]) return // 一題只計一次，防止重複疊加課題掌握度
    setWrittenLevels((prev) => ({ ...prev, [q.id]: level }))
    recordTopicOutcomes(paper.spec.subject, [
      {
        topic: q.topic,
        label: en ? (q.topicEn ?? q.topicZh) : q.topicZh,
        correct: WRITTEN_CREDIT[level],
        total: 1,
      },
    ])
  }

  function logWrittenCause(q: WrittenQuestion, cause: ReverseCause) {
    if (!paper) return
    setCauses((prev) => ({ ...prev, [q.id]: cause }))
    logReverseError({
      subjectId: paper.spec.subject,
      questionId: q.id,
      topic: en ? (q.topicEn ?? q.topicZh) : q.topicZh,
      topicId: q.topic,
      cause,
      selected: tr('（書寫題自評）', '(written self-assessment)'),
      correct: q.referenceAnswer.slice(0, 120),
      ts: nowMs(),
      difficulty: q.difficulty,
    })
  }

  function setMark(item: PaperItem, mark: Mark) {
    setMarks((prev) => {
      const next = { ...prev }
      if (next[item.question.id] === mark) delete next[item.question.id]
      else next[item.question.id] = mark
      return next
    })
  }

  /**
   * 存入進度。
   *
   * 誠實規則：`topicResults` 只由【真係剔過】嘅題目組成。淨係填總分冇逐題剔嘅
   * 話，我哋根本唔知邊個課題錯咗，就唔會砌一份課題分佈出嚟 —— 老作課題分佈
   * 等於教學生去補一個佢可能根本冇錯嘅課題。
   */
  function save() {
    if (!paper) return
    const total = paper.items.length
    const typed = scoreInput.trim()
    const scoreNum = typed === ''
      ? tally.right
      : Math.max(0, Math.min(total, Math.round(Number(typed) || 0)))

    // AttemptRecord.topicResults 嘅 `topic` 存【顯示標籤】；recordTopicOutcomes
    // 嘅 `topic` 存【topic id】+ 另有 label。兩者語義唔同，要分開砌。
    const byTopic = new Map<string, { id: string; label: string; correct: number; total: number }>()
    for (const it of paper.items) {
      const mk = marks[it.question.id]
      if (!mk) continue
      const id = it.question.topic
      const row = byTopic.get(id) ?? { id, label: it.question.topicZh, correct: 0, total: 0 }
      row.total++
      if (mk === 'right') row.correct++
      byTopic.set(id, row)
    }
    const rows = [...byTopic.values()]

    const minutes = Number(minutesInput.trim())
    const elapsed = Number.isFinite(minutes) && minutes > 0 ? Math.round(minutes * 60) : 0

    const grade = predictGrade(scoreNum, getPracticeCutoffs(total, paper.spec.subject), paper.spec.subject).grade
    recordAttempt({
      subjectId: paper.spec.subject,
      subjectName: subjectMeta?.name ?? paper.spec.subject,
      topicFilter: paper.spec.topic || null,
      score: scoreNum,
      total,
      grade,
      topicResults: rows.map((r) => ({ topic: r.label, correct: r.correct, total: r.total })),
      elapsed,
      timestamp: Date.now(),
    })
    if (rows.length) {
      recordTopicOutcomes(
        paper.spec.subject,
        rows.map((r) => ({ topic: r.id, label: r.label, correct: r.correct, total: r.total })),
      )
    }
    setSaved({ score: scoreNum, total, grade, topics: rows.length })
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
 <header className="mb-6">
 <h1 className="flex items-center gap-2 text-2xl font-medium text-ink">
 <ClipboardCheck size={22} className="text-accent" />
          {tr('紙筆對答案', 'Paper answer sheet')}
        </h1>
 <p className="mt-1 text-sm text-ink-muted">
          {tr(
            '確認你已經做完，先會顯示正確答案同解析。未做完可以留低卷號，遲啲再嚟。',
            'Answers and explanations appear after you confirm that you have finished. You can keep the code and come back later.',
          )}
        </p>
 </header>

      {/* 入卷號 */}
      <div className="rounded-2xl border border-line bg-surface-raised p-5">
 <label className="block">
 <span className="mb-1.5 block text-sm font-medium text-ink-soft">{tr('卷號', 'Paper code')}</span>
 <div className="flex flex-wrap gap-2">
 <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load(code)}
 placeholder="math~all~20~k3q7"
 className="min-h-11 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-soft placeholder:text-ink-muted focus:border-accent focus:outline-none"
 />
 <button
              onClick={() => load(code)}
              disabled={busy}
              aria-busy={busy}
              className="min-h-11 rounded-lg bg-accent-strong px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
            >
              {busy ? tr('載入答案…', 'Loading answers…') : tr('我做完了，顯示答案', 'I have finished — show answers')}
            </button>
 </div>
 </label>
        <div className="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label={tr('對答案方式', 'Checking mode')}>
          <button type="button" onClick={() => setMode('quick')} aria-pressed={mode === 'quick'}
            className={`min-h-11 rounded-xl border p-3 text-left transition-colors ${mode === 'quick' ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:border-brand/50'}`}>
            <span className="block text-sm font-medium text-ink">{tr('快速對答案', 'Quick check')}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{tr('開卷即出答案，對住張紙逐題剔啱／未揀中。', 'Answers appear at once; mark each against your paper.')}</span>
          </button>
          <button type="button" onClick={() => setMode('exam')} aria-pressed={mode === 'exam'}
            className={`min-h-11 rounded-xl border p-3 text-left transition-colors ${mode === 'exam' ? 'border-brand bg-brand-soft/40' : 'border-line bg-surface hover:border-brand/50'}`}>
            <span className="block text-sm font-medium text-ink">{tr('考試模式入答案', 'Exam mode')}</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">{tr('入返紙上揀咗嘅 A／B／C／D，先至對。', 'Enter the A/B/C/D you chose on paper, then check.')}</span>
          </button>
        </div>
        {mode === 'exam' && (
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={tr('揭曉方式', 'Reveal timing')}>
            <button type="button" onClick={() => setRevealMode('submit')} aria-pressed={revealMode === 'submit'}
              className={`min-h-11 rounded-lg border px-3 text-sm transition-colors ${revealMode === 'submit' ? 'border-brand bg-brand-soft/40 text-ink' : 'border-line bg-surface text-ink-muted'}`}>
              {tr('交卷先一次過對', 'Check all on submit')}
            </button>
            <button type="button" onClick={() => setRevealMode('instant')} aria-pressed={revealMode === 'instant'}
              className={`min-h-11 rounded-lg border px-3 text-sm transition-colors ${revealMode === 'instant' ? 'border-brand bg-brand-soft/40 text-ink' : 'border-line bg-surface text-ink-muted'}`}>
              {tr('逐題即時對', 'Check each at once')}
            </button>
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed text-ink-muted">
          {tr('對答案要登入返生成嗰份卷嘅帳戶；紀錄會存喺呢部裝置，登入並同意後先會跟帳戶同步，情緒記錄唔上雲。', 'Sign in with the account that generated this paper to check answers. Records stay on this device until you sign in and agree to sync them; mood records are never uploaded.')}
        </p>
        {error && (
          <p className="mt-3 rounded-lg border border-gold/30 bg-surface-sunken p-3 text-sm text-gold-strong">
            {errorKind === 'login'
              ? tr('請先登入生成嗰份卷嘅帳戶，先至對到答案。', 'Please sign in with the account that generated this paper first.')
              : errorKind === 'not_owned'
                ? tr('呢個帳戶未生成過呢個卷號，所以開唔到答案。請用返生成嗰陣嘅帳戶登入，或者去列印練習卷重新生成一份。', 'This account has not generated that paper code, so its answers cannot be opened. Sign in with the generating account, or generate a new paper.')
                : tr('搵唔到呢個卷號。再對一對卷號？', 'That code did not match a paper. Check it and try again.')}
          </p>
        )}
        {!paper && !error && (
          <p className="mt-3 text-xs text-ink-muted">
            {tr('未有卷？', 'No paper yet?')}{' '}
            <Link href="/paper-warrior" className="text-accent-strong underline underline-offset-2">
              {tr('去「列印練習卷」印一份', 'Print one from the printable practice set page')}
            </Link>
 </p>
 )}
 </div>

      {paper && (
        <>
 <div className="mt-6 rounded-2xl border border-line bg-surface-raised p-4">
 <p className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              {subjectMeta ? <SubjectMark subject={subjectMeta} size="sm" /> : null}
              <span>
              {en ? subjectMeta?.nameEn : subjectMeta?.name} ·{' '}
              </span>
              {tr(`${paper.items.length} 題`, `${paper.items.length} questions`)}
            </p>
 <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {tr(
                '下面係全部正確答案。對住你張紙逐題剔返啱定未揀中 —— 剔咗先知道邊個課題要補。',
                'Every correct answer is below. Mark each one against your paper — the marks are what tell you which topics to work on.',
              )}
            </p>
 <p className="mt-2 text-sm font-medium text-accent-strong">
              {tr(
                `已剔 ${tally.marked} / ${paper.items.length} · 啱 ${tally.right} · 未揀中 ${tally.wrong}`,
                `Marked ${tally.marked} of ${paper.items.length} · ${tally.right} right · ${tally.wrong} to revisit`,
              )}
            </p>
 </div>

 <div className="sticky top-2 z-20 mt-4 rounded-2xl border border-line bg-surface-raised/95 p-3 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium text-ink">
                {mode === 'exam' && !submitted
                  ? tr(`已入 ${answeredCount} / ${paper.items.length} 題`, `${answeredCount} of ${paper.items.length} entered`)
                  : tr(`已剔 ${tally.marked} / ${paper.items.length} · 啱 ${tally.right}`, `${tally.marked} of ${paper.items.length} marked · ${tally.right} right`)}
              </span>
              <span className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
                <span className="block h-full bg-brand transition-all duration-200" style={{ width: `${paper.items.length ? ((mode === 'exam' && !submitted ? answeredCount : tally.marked) / paper.items.length) * 100 : 0}%` }} />
              </span>
              <button type="button" onClick={jumpNextUnmarked} className="min-h-11 rounded-lg border border-line bg-surface px-3 text-sm text-ink-soft">
                {mode === 'exam' && !submitted ? tr('去未入嗰題', 'Next unanswered') : tr('去未剔嗰題', 'Next unmarked')}
              </button>
              {mode === 'exam' && !submitted && (
                <button type="button" onClick={submitExam} className="min-h-11 rounded-lg bg-accent-strong px-4 text-sm font-medium text-on-accent">
                  {confirmSubmit ? tr(`仲有 ${unanswered} 題未入，照交？`, `${unanswered} unanswered — submit anyway?`) : tr('交卷對答案', 'Submit and check')}
                </button>
              )}
            </div>
            {(revealed || revealMode === 'instant') && (
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={tr('篩選題目', 'Filter questions')}>
                {([['all', tr('全部', 'All')], ['wrong', tr(`只睇未揀中（${tally.wrong}）`, `To revisit (${tally.wrong})`)], ['unmarked', tr('只睇未剔', 'Unmarked')]] as const).map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key}
                    className={`min-h-11 rounded-lg border px-3 text-sm transition-colors ${filter === key ? 'border-brand bg-brand-soft/40 text-ink' : 'border-line bg-surface text-ink-muted'}`}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

 <ol className="mt-4 space-y-3">
            {paper.items.map((item, i) => {
              const mark = marks[item.question.id]
              const myAnswer = answers[item.question.id]
              const showAnswer = revealed || (mode === 'exam' && revealMode === 'instant' && myAnswer !== undefined)
              if (filter === 'wrong' && mark !== 'wrong') return null
              if (filter === 'unmarked' && mark) return null
              return (
                <li key={item.question.id} id={`paper-q-${item.question.id}`} className="scroll-mt-36 rounded-2xl border border-line bg-surface-raised p-4">
 <div className="text-sm font-medium leading-relaxed text-ink">
                    {i + 1}.{' '}
                    <MathText>{paperText(paper.spec.subject, item.question.content, item.question.contentEn)}</MathText>
 </div>

                  {mode === 'exam' && (
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label={tr(`第 ${i + 1} 題你揀咗邊個`, `Your answer for question ${i + 1}`)}>
                      {item.options.map((opt, oi) => (
                        <button key={oi} type="button" onClick={() => chooseAnswer(item, oi)} aria-pressed={myAnswer === oi}
                          className={`min-h-14 rounded-xl border p-2 text-left transition-colors ${myAnswer === oi ? 'border-brand bg-brand-soft/50' : 'border-line bg-surface hover:border-brand/50'} ${showAnswer && oi === item.answerIndex ? 'ring-2 ring-brand/60' : ''} ${showAnswer && myAnswer === oi && oi !== item.answerIndex ? 'border-gold/60' : ''}`}>
                          <span className="block text-base font-semibold text-ink">{LETTERS[oi]}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                            <MathText>{paperText(paper.spec.subject, opt, item.optionsEn[oi])}</MathText>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {showAnswer && (
                    <>
 <p className="mt-2 text-sm text-ink-soft">
 <span className="font-medium text-accent-strong">{tr('正確答案', 'Correct answer')}：{LETTERS[item.answerIndex]} </span>
 <MathText>{paperText(paper.spec.subject, item.options[item.answerIndex], item.optionsEn[item.answerIndex])}</MathText>
                        {mode === 'exam' && myAnswer !== undefined && (
                          <span className="ml-2 text-xs text-ink-muted">
                            {myAnswer === item.answerIndex ? tr('你揀啱咗，慢慢睇解析確認思路。', 'You chose correctly — skim the explanation to confirm the reasoning.') : tr(`你揀咗 ${LETTERS[myAnswer]}，未揀中，慢慢睇。`, `You chose ${LETTERS[myAnswer]} — not this time; take your time with the explanation.`)}
                          </span>
                        )}
 </p>
                      <details open={mark === 'wrong'} className="mt-1.5 rounded-lg border border-line bg-surface p-2.5">
                        <summary className="cursor-pointer text-xs font-medium text-ink-soft">{tr('解析', 'Explanation')}</summary>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
 <MathText>
                      {paperText(paper.spec.subject, item.question.explanation, item.question.explanationEn)}
                    </MathText>
                        </p>
                      </details>
                    </>
                  )}

                  {/* 自剔。再撳一次可取消，改錯咗唔使重開成份卷。考試模式由入嘅答案自動判定。 */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {mode === 'quick' && (<>
 <button
                      onClick={() => setMark(item, 'right')}
                      aria-pressed={mark === 'right'}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors ${
 mark === 'right'
 ? 'border-accent/50 bg-surface-sunken text-accent-strong'
 : 'border-line bg-surface text-ink-muted hover:border-accent/40'
 }`}
                    >
 <Check size={15} aria-hidden /> {tr('我啱咗', 'I got it')}
                    </button>
 <button
                      onClick={() => setMark(item, 'wrong')}
                      aria-pressed={mark === 'wrong'}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-sm font-medium transition-colors ${
 mark === 'wrong'
 ? 'border-gold/50 bg-surface-sunken text-gold-strong'
 : 'border-line bg-surface text-ink-muted hover:border-gold/40'
 }`}
                    >
 <RotateCcw size={15} aria-hidden /> {tr('我未揀中', 'Not yet')}
                    </button>
                    </>)}
                    {showAnswer && (
                      <button type="button" onClick={() => toggleBookmarkItem(item)} aria-pressed={!!bookmarked[item.question.id]}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-sm transition-colors ${bookmarked[item.question.id] ? 'border-brand bg-brand-soft/40 text-ink' : 'border-line bg-surface text-ink-muted hover:border-brand/50'}`}>
                        {bookmarked[item.question.id] ? <BookmarkCheck size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}
                        {bookmarked[item.question.id] ? tr('已收藏', 'Bookmarked') : tr('收藏重溫', 'Bookmark to revisit')}
                      </button>
                    )}
 </div>

                  {mark === 'wrong' && (
                    <div className="mt-3 rounded-xl border border-gold/25 bg-gold/[0.06] p-3">
 <p className="flex items-center gap-1.5 text-sm font-medium text-gold-strong">
 <Lightbulb size={15} /> {tr('你發現咗一個新盲點 係邊一種？', 'You found a new blind spot which kind?')}
                      </p>
 <div className="mt-2 space-y-1.5">
                        {REVERSE_CAUSES.map((c) => {
                          const chosen = causes[item.question.id] === c.key
                          return (
                            <button
                              key={c.key}
                              onClick={() => chooseCause(item, c.key)}
                              className={`flex w-full items-start gap-2 rounded-lg border p-2 text-left transition-colors ${
 chosen
 ? 'border-accent/50 bg-accent/[0.08]'
 : 'border-line bg-surface-raised hover:border-accent/40'
 }`}
                            >
 <CauseMark cause={c.key} size="sm" className="mt-0.5" />
 <span className="min-w-0">
 <span className="block text-sm font-medium text-ink">{tr(c.zh, c.en)}</span>
 <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                                  {tr(c.zhDesc, c.enDesc)}
                                </span>
 </span>
 </button>
 )
 })}
 </div>
                      {causes[item.question.id] && (
                        <p className="mt-2 text-xs text-accent-strong">
                          {tr('已記低，錯因雷達會見到。', 'Logged — it will show up in your error radar.')}
                        </p>
 )}
 </div>
 )}
 </li>
 )
 })}
 </ol>

          {paper.writtenItems.length > 0 && (
 <section className="mt-8">
 <h2 className="text-base font-medium text-ink">{tr('乙部 · 書寫題', 'Section B · Written')}</h2>
 <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {tr(
                  '書寫題永遠唔會由機器批改。下面出參考答案同評分準則，你自己對住張紙評 —— 呢部分唔會計入上面個分數，只會記入你嘅課題練習紀錄。',
                  'Written questions are never machine-marked. Below is a model answer and marking scheme for you to judge your own work — this section never counts toward the score above; it only goes into your topic practice record.',
                )}
              </p>

 <ol className="mt-4 space-y-3">
                {paper.writtenItems.map((q, i) => {
                  const level = writtenLevels[q.id]
                  return (
                    <li key={q.id} className="rounded-2xl border border-line bg-surface-raised p-4">
 <div className="text-sm font-medium leading-relaxed text-ink">
                        {paper.items.length + i + 1}.{' '}
                        <MathText>{paperText(paper.spec.subject, q.content, q.contentEn)}</MathText>
 <span className="ml-1 text-xs font-normal text-ink-muted">
                          （{q.marks} {tr('分', q.marks === 1 ? 'mark' : 'marks')}）
                        </span>
 </div>

 <div className="mt-2.5 rounded-xl border border-accent/25 bg-accent/[0.05] p-3">
 <p className="text-xs font-medium text-accent-strong">{tr('參考答案', 'Model answer')}</p>
 <div className="mt-1 text-sm leading-relaxed text-ink-soft">
 <MathText>{paperText(paper.spec.subject, q.referenceAnswer, q.referenceAnswerEn)}</MathText>
 </div>
 </div>

                      {/* 評分準則只有 LongQuestion 先有；TextQuestion（短答）冇呢欄 */}
                      {q.type === 'long' && q.markingScheme && (
                        <details className="mt-2 rounded-xl border border-line bg-surface p-3">
 <summary className="cursor-pointer text-xs font-medium text-ink-soft">
                            {isGenericMarkingScale(paperText(paper.spec.subject, q.markingScheme, q.markingSchemeEn))
                              ? tr('練習用自評尺度（不是這題的評卷參考）', 'Practice self-check scale (not a mark scheme for this question)')
                              : tr('評分準則', 'Marking scheme')}
                          </summary>
 <div className="mt-1.5 text-xs leading-relaxed text-ink-muted">
 <MathText>{paperText(paper.spec.subject, q.markingScheme, q.markingSchemeEn)}</MathText>
 </div>
                          {(() => {
                            const scheme = paperText(paper.spec.subject, q.markingScheme, q.markingSchemeEn) ?? ''
                            const lines = scheme.split(/\n+/).map((l) => l.trim()).filter(Boolean)
                            const points = (lines.length > 1 ? lines : scheme.split(/(?=\[1M\])/).map((l) => l.trim()).filter(Boolean)).slice(0, 12)
                            if (points.length < 2) return null
                            const ticked = writtenChecks[q.id] ?? []
                            return (
                              <div className="mt-3 border-t border-line pt-3">
                                <p className="text-xs font-medium text-ink-soft">
                                  {tr(`逐分自剔：你寫中咗邊啲得分點？（已剔 ${ticked.length} / ${points.length}）`, `Tick the marking points you covered (${ticked.length} of ${points.length})`)}
                                </p>
                                <p className="mt-1 text-xs text-ink-muted">
                                  {tr('呢個係俾你自己對照，唔係 AI 評分，亦唔會影響練習表現估算。', 'This is for your own comparison — not AI marking, and it does not affect the practice performance estimate.')}
                                </p>
                                <ul className="mt-2 space-y-1.5">
                                  {points.map((point, pi) => {
                                    const key = `${pi}:${point.slice(0, 40)}`
                                    const on = ticked.includes(key)
                                    return (
                                      <li key={key}>
                                        <button type="button" aria-pressed={on}
                                          onClick={() => setWrittenChecks((prev) => ({ ...prev, [q.id]: on ? ticked.filter((k) => k !== key) : [...ticked, key] }))}
                                          className={`flex min-h-11 w-full items-start gap-2 rounded-lg border p-2 text-left text-xs leading-relaxed transition-colors ${on ? 'border-brand bg-brand-soft/40 text-ink' : 'border-line bg-surface-raised text-ink-muted'}`}>
                                          <span aria-hidden className="mt-0.5 shrink-0">{on ? <SquareCheck size={15} /> : <Square size={15} />}</span>
                                          <span><MathText>{point}</MathText></span>
                                        </button>
                                      </li>
                                    )
                                  })}
                                </ul>
                              </div>
                            )
                          })()}
 </details>
                      )}

                      {q.explanation && (
                        <details className="mt-2 rounded-xl border border-line bg-surface p-3">
 <summary className="cursor-pointer text-xs font-medium text-ink-soft">
                            {isGenericWritingGuide(paperText(paper.spec.subject, q.explanation, q.explanationEn))
                              ? tr('通用自評方向', 'Shared self-check note')
                              : tr('解題思路', 'How to approach it')}
                          </summary>
 <div className="mt-1.5 text-xs leading-relaxed text-ink-muted">
 <ExplanationBody text={paperText(paper.spec.subject, q.explanation, q.explanationEn)} />
 </div>
 </details>
 )}

 <p className="mt-3 text-xs text-ink-muted">
                        {tr('對住你張紙，你覺得自己寫成點？', 'Comparing with your paper, how did you do?')}
                      </p>
 <div className="mt-1.5 flex flex-wrap gap-2">
                        {WRITTEN_LEVELS.map((l) => (
 <button
                            key={l.key}
                            onClick={() => assessWritten(q, l.key)}
                            disabled={!!level}
                            aria-pressed={level === l.key}
                            className={`min-h-11 rounded-xl border px-3 text-sm font-medium transition-colors disabled:opacity-60 ${
 level === l.key ? l.cls : 'border-line bg-surface text-ink-muted hover:border-accent/40'
 }`}
                          >
                            {tr(l.zh, l.en)}
                          </button>
 ))}
 </div>

                      {/* 未完全掌握先出錯因【邀請】。刻意唔強制：唔記錄好過捏造一個 cause。 */}
                      {level && level !== 'full' && (
                        <div className="mt-3 rounded-xl border border-gold/25 bg-gold/[0.06] p-3">
 <p className="flex items-center gap-1.5 text-sm font-medium text-gold-strong">
 <Lightbulb size={15} /> {tr('想記低係邊種盲點？（唔想就跳過）', 'Want to log the kind of gap? (skip if you prefer)')}
                          </p>
 <div className="mt-2 space-y-1.5">
                            {REVERSE_CAUSES.map((c) => {
                              const chosen = causes[q.id] === c.key
                              return (
                                <button
                                  key={c.key}
                                  onClick={() => logWrittenCause(q, c.key)}
                                  className={`flex w-full items-start gap-2 rounded-lg border p-2 text-left transition-colors ${
 chosen ? 'border-accent/50 bg-accent/[0.08]' : 'border-line bg-surface-raised hover:border-accent/40'
 }`}
                                >
 <CauseMark cause={c.key} size="sm" className="mt-0.5" />
 <span className="min-w-0">
 <span className="block text-sm font-medium text-ink">{tr(c.zh, c.en)}</span>
 <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                                      {tr(c.zhDesc, c.enDesc)}
                                    </span>
 </span>
 </button>
 )
 })}
 </div>
 </div>
 )}
 </li>
 )
 })}
 </ol>
 </section>
          )}

          {/* 甲乙拆分總結 */}
          <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-soft/25 p-5">
            <h2 className="text-base font-medium text-ink">{tr('今次對答案總結', 'This check, in short')}</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink-muted">{tr('甲部（選擇題）', 'Section A (MC)')}</dt>
                <dd className="mt-0.5 font-medium text-ink">{tr(`啱 ${tally.right} / ${paper.items.length} 題 · ${sectionAEarned} / ${sectionAMarks} 分`, `${tally.right} of ${paper.items.length} · ${sectionAEarned} of ${sectionAMarks} marks`)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{tr('乙部（書寫自評）', 'Section B (self-checked)')}</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {paper.writtenItems.length
                    ? tr(`已自評 ${writtenDone} / ${paper.writtenItems.length} 題 · 卷面 ${sectionBMarks} 分`, `${writtenDone} of ${paper.writtenItems.length} self-checked · ${sectionBMarks} marks on paper`)
                    : tr('呢份卷冇乙部', 'No Section B in this paper')}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">{tr('要重溫', 'To revisit')}</dt>
                <dd className="mt-0.5 font-medium text-ink">{tr(`${tally.wrong} 題未揀中`, `${tally.wrong} questions`)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {wrongItems.length > 0 && (
                <button type="button" onClick={bookmarkAllWrong} className="min-h-11 rounded-xl border border-brand bg-surface px-4 text-sm font-medium text-ink">
                  {tr(`錯題全部收藏（${wrongItems.length}）`, `Bookmark all ${wrongItems.length} to revisit`)}
                </button>
              )}
              <Link href={`/practice?subject=${encodeURIComponent(paper.spec.subject)}`} className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm text-ink-soft">
                {tr('再做同科練習', 'Practise this subject again')}
              </Link>
              <Link href="/paper-warrior" className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm text-ink-soft">
                {tr('印多一份卷', 'Print another paper')}
              </Link>
            </div>
          </div>

          {/* 成績存檔 */}
          <div className="mt-6 rounded-2xl border border-line bg-surface-raised p-5">
 <h2 className="text-base font-medium text-ink">{tr('入返你張紙嘅成績', 'Log your paper result')}</h2>
 <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {tr(
                '入咗之後會併入你嘅進度同錯因雷達，下次一眼睇返自己邊度進步咗。',
                'Saved into your progress and error radar, so you can see how you are moving over time.',
              )}
            </p>

 <div className="mt-4 flex flex-wrap items-end gap-4">
 <label className="block">
 <span className="mb-1 block text-xs font-medium text-ink-soft">{tr('啱咗幾多題', 'Number correct')}</span>
 <div className="flex items-center gap-1.5">
 <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={paper.items.length}
                    value={scoreInput}
                    onChange={(e) => setScoreInput(e.target.value)}
                    placeholder={String(tally.right)}
                    className="min-h-11 w-20 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-soft placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
 <span className="text-sm text-ink-muted">/ {paper.items.length}</span>
 </div>
 </label>

 <label className="block">
 <span className="mb-1 block text-xs font-medium text-ink-soft">
                  {tr('用咗幾多分鐘（可以唔填）', 'Minutes taken (optional)')}
                </span>
 <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={minutesInput}
                  onChange={(e) => setMinutesInput(e.target.value)}
 placeholder="—"
 className="min-h-11 w-24 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-soft placeholder:text-ink-muted focus:border-accent focus:outline-none"
 />
 </label>
 </div>

            {scoreInput.trim() === '' && (
              <p className="mt-2 text-xs text-ink-muted">
                {tr(
                  `唔填就當你上面剔咗嘅 ${tally.right} 題。`,
                  `Leave it blank and we use the ${tally.right} you marked above.`,
                )}
              </p>
            )}
            {tally.marked === 0 && (
              <p className="mt-2 text-xs leading-relaxed text-gold-strong">
                {tr(
                  '你未逐題剔過。淨係入總分一樣存到，但因為唔知邊幾題錯，就唔會有課題分析 —— 我哋唔會靠估砌一份出嚟。',
                  'You have not marked individual questions. The total alone still saves, but without knowing which ones you missed there is no topic breakdown — we will not guess one.',
                )}
              </p>
 )}

 <button
              onClick={save}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover"
            >
 <Save size={15} aria-hidden /> {tr('存入我嘅進度', 'Save to my progress')}
            </button>

            {saved && (
              <div className="mt-4 rounded-xl border border-accent/30 bg-accent/[0.07] p-3" role="status">
                {/* 吉祥物只喺存檔後嘅結果時刻出現（同 /result 一樣），對答案期間唔擺，
                    守 lib/mascot 規則②精神；用 img 資產唔用 <Mascot> 貼紙系統。 */}
                {/* eslint-disable-next-line @next/next/no-img-element -- static local mascot SVG, fixed size, no optimization needed */}
                <img src="/illustrations/mascot-celebrate.svg" alt="" aria-hidden width={640} height={515} className="mascot mx-auto mb-2 w-36 sm:w-44" />
 <p className="text-sm font-medium text-accent-strong">
                  {tr(
                    `已存：${saved.total} 題入面啱咗 ${saved.score} 題`,
                    `Saved: ${saved.score} of ${saved.total} correct`,
                  )}
                </p>
 <p className="mt-1 text-xs text-ink-muted">
                  {saved.topics > 0
                    ? tr(
                        `${saved.topics} 個課題嘅表現已併入錯因雷達。`,
                        `${saved.topics} topics folded into your error radar.`,
                      )
                    : tr(
                        '成績已記低。下次逐題剔，就會連埋課題分析。',
                        'Result logged. Mark question by question next time to get the topic breakdown too.',
                      )}
                </p>
 </div>
 )}
 </div>

 <p className="mt-6 text-center text-sm">
 <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-1.5 text-accent-strong hover:underline">
              {tr('去睇錯因雷達', 'See your error radar')} <ArrowRight size={15} />
 </Link>
 </p>
 </>
 )}
 </div>
  )
}
