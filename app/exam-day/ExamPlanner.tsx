'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { CalendarDays, Check, Download, Heart, ListChecks, Wind } from 'lucide-react'
import { subjects } from '@/data/subjects'
import {
  TIMETABLE_2027, WRITTEN_START, RESULTS_DATE,
  OFFICIAL_SOURCE_ZH, OFFICIAL_SOURCE_EN, daysUntil,
  CORE_SUBJECT_IDS, isCoreSubject, withCoreSubjects,
} from '@/lib/examDay/timetable2027'
import { markSyncExtraChanged, CLOUD_EXTRA_EVENT } from '@/lib/syncMark'
import ExternalLinkGate from '@/components/ExternalLinkGate'

// 考試日管家升級（2026-12-16）：官方時間表、自選科目、清單、備忘、
// 家長版、放榜清單。2026-12-20 起登入＋同意後同步（含備忘文字）。科目由用戶自己揀，
// 唔係個人化溫習計劃。倒數只喺呢頁顯示，唔催迫、唔排名。

export const PLANNER_KEY = 'dse_exam_planner_v1'
export const PLANNER_EVENT = 'dse-exam-planner'

interface PlannerState {
  subjects: string[]
  checks: Record<string, boolean>
  memo: string
}
const EMPTY: PlannerState = { subjects: [...CORE_SUBJECT_IDS], checks: {}, memo: '' }

function readState(): PlannerState {
  try {
    const raw = localStorage.getItem(PLANNER_KEY)
    if (!raw) return EMPTY
    const o = JSON.parse(raw) as Record<string, unknown>
    return {
      // 舊用戶自動補齊四科必修，選修保留，唔刪唔重複。
      subjects: withCoreSubjects(
        Array.isArray(o.subjects) ? o.subjects.filter((s): s is string => typeof s === 'string') : [],
      ),
      checks: o.checks && typeof o.checks === 'object' ? (o.checks as Record<string, boolean>) : {},
      memo: typeof o.memo === 'string' ? o.memo.slice(0, 2000) : '',
    }
  } catch {
    return EMPTY
  }
}

export default function ExamPlanner({ en }: { en: boolean }) {
  const tr = (zh: string, e: string) => (en ? e : zh)
  const [state, setState] = useState<PlannerState>(EMPTY)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const next = readState()
    setState(next)
    // 補齊必修後寫返一次，推送同其他裝置先跟到；之後唔再重複寫。
    try {
      const raw = localStorage.getItem(PLANNER_KEY)
      const stored = raw ? (JSON.parse(raw).subjects ?? []) : []
      if (JSON.stringify(stored) !== JSON.stringify(next.subjects)) {
        localStorage.setItem(PLANNER_KEY, JSON.stringify(next))
        markSyncExtraChanged(PLANNER_KEY)
        window.dispatchEvent(new Event(PLANNER_EVENT))
      }
    } catch { /* private mode */ }
    setMounted(true)
    const onCloud = () => setState(readState())
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [])

  const save = (s: PlannerState) => {
    setState(s)
    try { localStorage.setItem(PLANNER_KEY, JSON.stringify(s)); markSyncExtraChanged(PLANNER_KEY) } catch { /* private mode */ }
    window.dispatchEvent(new Event(PLANNER_EVENT))
  }

  const toggleSubject = (id: string) => {
    if (isCoreSubject(id)) return // 必修自動加入，唔可以取消
    const has = state.subjects.includes(id)
    save({ ...state, subjects: has ? state.subjects.filter((s) => s !== id) : [...state.subjects, id] })
  }
  const toggleCheck = (id: string) =>
    save({ ...state, checks: { ...state.checks, [id]: !state.checks[id] } })

  const nameOf = (id: string) => {
    const s = subjects.find((x) => x.id === id)
    return s ? (en ? s.nameEn : s.name) : id
  }

  const myEntries = useMemo(
    () =>
      TIMETABLE_2027.filter((e) => state.subjects.includes(e.subjectId)).sort((a, b) =>
        a.dates[0].localeCompare(b.dates[0]),
      ),
    [state.subjects],
  )

  const fmtDate = (iso: string) =>
    new Date(`${iso}T00:00:00+08:00`).toLocaleDateString(en ? 'en-HK' : 'zh-HK', {
      month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Hong_Kong',
    })

  const downloadIcs = () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DSE Level Up//Exam Day//ZH']
    for (const e of myEntries) {
      for (const d of e.dates) {
        const ymd = d.replaceAll('-', '')
        lines.push(
          'BEGIN:VEVENT',
          `UID:${e.subjectId}-${ymd}@dselevelup.com`,
          `DTSTART;VALUE=DATE:${ymd}`,
          `SUMMARY:${nameOf(e.subjectId)} ${en ? 'exam' : '考試'}${e.tentative ? (en ? ' (tentative date)' : '（日期待落實）') : ''}`,
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT2H',
          `DESCRIPTION:${en ? 'Pack your bag tonight. You have got this.' : '今晚執好書包，慢慢嚟，你做到。'}`,
          'END:VALARM', 'END:VEVENT',
        )
      }
    }
    lines.push('END:VCALENDAR')
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'dse-2027-my-exams.ics'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const packList = [
    { id: 'admission', labelZh: '准考證', labelEn: 'Admission form' },
    { id: 'id', labelZh: '身份證明文件', labelEn: 'Identity document' },
    { id: 'pens', labelZh: '黑色或藍色原子筆（多帶一支）', labelEn: 'Black or blue pens (bring a spare)' },
    { id: 'pencil', labelZh: '鉛筆、擦膠、間尺', labelEn: 'Pencil, eraser, ruler' },
    { id: 'calc', labelZh: '計算機（如科目需要，先換電）', labelEn: 'Calculator if needed (fresh batteries)' },
    { id: 'water', labelZh: '水樽、紙巾', labelEn: 'Water bottle and tissues' },
    { id: 'jacket', labelZh: '薄外套（試場冷氣可能好凍）', labelEn: 'Light jacket (venues can be cold)' },
    { id: 'route', labelZh: '出門時間同路線睇一次', labelEn: 'Check your leaving time and route' },
  ]
  const parentList = [
    { id: 'p-sleep', labelZh: '幫佢留一個安靜嘅睡眠環境', labelEn: 'Keep the night quiet for sleep' },
    { id: 'p-food', labelZh: '準備平常食開嘅早餐，唔好臨考先試新食物', labelEn: 'Serve a familiar breakfast, nothing new on exam day' },
    { id: 'p-ask', labelZh: '問「需要我幫你做啲乜」好過問「溫成點」', labelEn: 'Ask “how can I help” rather than “how is revision going”' },
    { id: 'p-compare', labelZh: '唔同其他考生比較，唔提排名', labelEn: 'No comparisons with other candidates, no rankings' },
    { id: 'p-backup', labelZh: '交通有後備方案，提早少少出門', labelEn: 'Have a backup route and leave a little early' },
  ]
  const resultsList = [
    { id: 'r-login', labelZh: '記低查成績同改選要用嘅帳戶資料', labelEn: 'Keep account details for checking results and choices' },
    { id: 'r-plan', labelZh: '預先諗好幾個升學方向，唔使放榜日先諗', labelEn: 'Think through a few pathways before results day' },
    { id: 'r-people', labelZh: '放榜日搵一個信任嘅人陪你', labelEn: 'Have someone you trust with you on results day' },
    { id: 'r-rest', labelZh: '成績係一站，唔係定義你嘅全部', labelEn: 'Results are one stop, not your whole definition' },
  ]

  const checkSection = (title: string, items: { id: string; labelZh: string; labelEn: string }[]) => (
    <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
      <div className="flex items-center gap-2 text-sm font-medium text-ink mb-3">
        <ListChecks size={16} aria-hidden /> {title}
      </div>
      <ul className="space-y-1">
        {items.map(({ id, labelZh, labelEn }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={!!state.checks[id]}
              onClick={() => toggleCheck(id)}
              className="w-full min-h-11 flex items-center gap-3 text-left text-sm rounded-lg px-2 py-2 hover:bg-surface-sunken"
            >
              <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${state.checks[id] ? 'bg-accent-strong text-on-accent border-accent' : 'border-line-strong'}`}>
                {state.checks[id] && <Check size={13} aria-hidden />}
              </span>
              <span className={state.checks[id] ? 'text-ink-muted line-through' : 'text-ink-soft'}>{en ? labelEn : labelZh}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )

  const toWritten = mounted ? daysUntil(WRITTEN_START) : null
  const toResults = mounted ? daysUntil(RESULTS_DATE) : null

  return (
    <section aria-label={tr('考試日管家', 'Exam-day planner')}>
      {/* 官方日期 + 倒數 */}
      <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink mb-2">
          <CalendarDays size={16} aria-hidden /> {tr('2027 DSE 官方日期', '2027 HKDSE official dates')}
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-xl bg-surface-sunken px-3 py-4">
            <p className="text-3xl font-semibold text-ink tabular-nums">{toWritten ?? '—'}</p>
            <p className="text-xs text-ink-muted mt-1">{tr('日後筆試開始（4 月 6 日）', 'days to written exams (6 Apr)')}</p>
          </div>
          <div className="rounded-xl bg-surface-sunken px-3 py-4">
            <p className="text-3xl font-semibold text-ink tabular-nums">{toResults ?? '—'}</p>
            <p className="text-xs text-ink-muted mt-1">{tr('日後放榜（7 月 14 日，暫定）', 'days to results (14 Jul, tentative)')}</p>
          </div>
        </div>
        <p className="text-xs text-ink-muted mt-3 leading-relaxed">
          {tr('核心科目 4 月 8 至 10 日同 12 至 13 日。日子係俾你安排生活，唔係催你。資料嚟自考評局，2026 年 12 月 16 日核實。',
              'Core subjects run 8-10 and 12-13 April. These dates help you plan your days; they are not here to rush you. Source: HKEAA, checked 16 Dec 2026.')}{' '}
          <ExternalLinkGate
            href={en ? OFFICIAL_SOURCE_EN : OFFICIAL_SOURCE_ZH}
            platform={tr('香港考試及評核局', 'HKEAA')}
            className="underline text-accent"
          >
            {tr('考評局重要日期', 'HKEAA important dates')}
          </ExternalLinkGate>
        </p>
      </div>

      {/* 必修自動加入 + 自選選修 */}
      <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
        <p className="text-sm font-medium text-ink mb-1">{tr('你嘅考試科目', 'Your exam subjects')}</p>
        <p className="text-xs text-ink-muted mb-3">
          {tr('四科必修已自動加入，唔使揀。你只需要揀選修科，我哋幫你排好日期。未登入只存喺你部機；登入並同意同步後跟帳戶去其他裝置。',
              'The four core subjects are added for you. Just choose your electives and we line up the dates. Signed out they stay on this device; signed in with sync consent they follow your account.')}
        </p>
        <ul className="space-y-1 mb-4" aria-label={tr('必修科目，已自動加入', 'Core subjects, added for you')}>
          {CORE_SUBJECT_IDS.map((id) => (
            <li key={id} className="flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 text-sm">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border bg-accent-strong text-on-accent border-accent">
                <Check size={13} aria-hidden />
              </span>
              <span className="text-ink font-medium">{nameOf(id)}</span>
              <span className="text-xs text-ink-muted">{tr('必修 · 已加入', 'Core · added')}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm font-medium text-ink mb-2">{tr('揀你嘅選修科', 'Choose your electives')}</p>
        <div className="flex flex-wrap gap-2">
          {TIMETABLE_2027.filter((e) => !isCoreSubject(e.subjectId)).map((e) => (
            <button
              key={e.subjectId}
              type="button"
              aria-pressed={state.subjects.includes(e.subjectId)}
              onClick={() => toggleSubject(e.subjectId)}
              className={`min-h-11 rounded-full border px-3 py-2 text-xs ${state.subjects.includes(e.subjectId) ? 'border-accent bg-surface-sunken text-ink font-medium' : 'border-line-strong text-ink-muted'}`}
            >
              {nameOf(e.subjectId)}
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-muted mt-3">
          {tr(`必修 4 科加選修 ${state.subjects.length - CORE_SUBJECT_IDS.length} 科，一共 ${state.subjects.length} 科。`,
              `4 core plus ${state.subjects.length - CORE_SUBJECT_IDS.length} electives, ${state.subjects.length} subjects in total.`)}
        </p>

        {myEntries.length > 0 && (
          <>
            <ul className="mt-4 space-y-2">
              {myEntries.map((e) => (
                <li key={e.subjectId} className="rounded-xl bg-surface-sunken px-3 py-3 text-sm">
                  <span className="font-medium text-ink">{nameOf(e.subjectId)}</span>
                  <span className="text-xs text-ink-muted"> · {isCoreSubject(e.subjectId) ? tr('必修', 'Core') : tr('選修', 'Elective')}</span>
                  <span className="block text-ink-soft mt-0.5">
                    {e.dates.map(fmtDate).join(en ? ' / ' : '／')}
                    {e.tentative && <span className="text-ink-muted"> · {tr('日期待落實', 'date to be finalised')}</span>}
                  </span>
                  {(e.noteZh || e.noteEn) && (
                    <span className="block text-xs text-ink-muted mt-0.5">{en ? e.noteEn : e.noteZh}</span>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={downloadIcs}
              className="mt-3 w-full min-h-11 rounded-xl border border-line-strong text-sm text-ink inline-flex items-center justify-center gap-2"
            >
              <Download size={15} aria-hidden />
              {tr('下載日曆提醒（前一晚 10 點）', 'Download calendar reminders (10 pm the night before)')}
            </button>
            <p className="text-xs text-ink-muted mt-2">
              {tr('開咗下面嘅推送，前一晚同考試朝早亦會提你。實際開考時間同試場以准考證為準。',
                  'Turn on push below and we will also remind you the night before and on the morning. Exact times and venues follow your admission form.')}
            </p>
          </>
        )}
      </div>

      {checkSection(tr('前一晚執書包清單', 'Night-before packing list'), packList)}

      {/* 考場 / 交通備忘 */}
      <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
        <label className="block text-sm font-medium text-ink mb-1" htmlFor="exam-memo">
          {tr('考場同交通備忘', 'Venue and transport memo')}
        </label>
        <p className="text-xs text-ink-muted mb-2">
          {tr('寫低試場、座位、後備路線。未登入只存喺你部機；登入並同意同步後，備忘文字會存喺伺服器跟帳戶同步。', 'Note your venue, seat and backup route. Signed out it stays on this device; signed in with sync consent, the memo text is stored on the server to sync with your account.') }
        </p>
        <textarea
          id="exam-memo"
          value={state.memo}
          onChange={(ev) => save({ ...state, memo: ev.target.value.slice(0, 2000) })}
          rows={3}
          placeholder={tr('例如：試場喺邊、搭邊架車、後備路線係乜', 'e.g. venue, which bus, backup route')}
          className="w-full rounded-xl border border-line-strong bg-surface-sunken px-3 py-2 text-sm text-ink"
        />
      </div>

      {/* 呼吸空間 */}
      <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink mb-1">
          <Wind size={16} aria-hidden /> {tr('呼吸空間', 'Breathing space')}
        </div>
        <p className="text-sm text-ink-soft mb-3">
          {tr('緊張係正常嘅。入試場之前，俾自己一分鐘慢慢呼吸。', 'Feeling nervous is normal. Give yourself one slow minute before you go in.')}
        </p>
        <Link href="/relax/breathing" className="inline-flex min-h-11 items-center rounded-xl bg-accent-strong px-4 text-sm font-medium text-on-accent">
          {tr('去呼吸練習', 'Open breathing exercise')}
        </Link>
      </div>

      {/* 家長版 */}
      <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-2 text-sm font-medium text-ink mb-1">
          <Heart size={16} aria-hidden /> {tr('家長版：陪考清單', 'For parents: supporting your candidate')}
        </div>
        <p className="text-xs text-ink-muted mb-3">
          {tr('你嘅陪伴已經好重要。以下幾樣，幫到手又唔加壓力。', 'Your presence already matters. These help without adding pressure.')}
        </p>
        <ul className="space-y-1">
          {parentList.map(({ id, labelZh, labelEn }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={!!state.checks[id]}
                onClick={() => toggleCheck(id)}
                className="w-full min-h-11 flex items-center gap-3 text-left text-sm rounded-lg px-2 py-2 hover:bg-surface-sunken"
              >
                <span className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border ${state.checks[id] ? 'bg-accent-strong text-on-accent border-accent' : 'border-line-strong'}`}>
                  {state.checks[id] && <Check size={13} aria-hidden />}
                </span>
                <span className={state.checks[id] ? 'text-ink-muted line-through' : 'text-ink-soft'}>{en ? labelEn : labelZh}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href="/guardians" className="mt-2 inline-flex min-h-11 items-center text-sm underline text-accent">
          {tr('家長指南', 'Parent guide')}
        </Link>
      </div>

      {checkSection(tr('放榜清單（7 月 14 日，暫定）', 'Results-day list (14 Jul, tentative)'), resultsList)}

      <div className="mb-4">
        <Link href="/waiting" className="inline-flex min-h-11 items-center rounded-xl border border-line-strong px-4 text-sm text-ink">
          {tr('放榜前空間', 'Before results day')}
        </Link>
      </div>
    </section>
  )
}
