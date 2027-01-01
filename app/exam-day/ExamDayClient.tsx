'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, CloudSun, TrainFront, Clock, RefreshCw, Bus, Footprints } from 'lucide-react'
import { useLocale } from '@/lib/i18n'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import ExamPlanner, { PLANNER_KEY, PLANNER_EVENT } from './ExamPlanner'
import { TIMETABLE_2027, withCoreSubjects } from '@/lib/examDay/timetable2027'
import { writePushConfig, examDateOf } from '@/lib/push/client'
import { markSyncExtraChanged, CLOUD_EXTRA_EVENT } from '@/lib/syncMark'
import PushSettings, { readSlots, type SlotPrefs } from './PushSettings'
import {
  resolvePlace, planJourney, stationLabel, lineLabel,
  type Journey,
} from '@/lib/examDay/network'
import {
  parseAls, parseLandsd, mergePlaces, haversineKm, estimateMinutes, departureTimes, placeCategory,
  type GovPlace,
} from '@/lib/examDay/placeSearch'
import { subjects } from '@/data/subjects'

// 考試日管家（報告 v4.0 §6）
//
// ══ 呢一版改咗啲乜（2026-09-03）══
// 舊版收「出發站代碼（例：TSW）」同「輕鐵站編號」，然後由考試時間扣一個
// 寫死嘅 40／55 分鐘。三個問題：
//   1. 冇目的地 —— 所以嗰個「建議出門時間」根本唔關你住邊、去邊事。
//      天水圍去柴灣同天后去銅鑼灣攞返同一個答案。
//   2. 要人填代碼 —— 冇學生記得自己個站係 TSW 定 TWW，仲要分清楚
//      荃灣（TSW）同天水圍（TIS）。一個要查表先填得到嘅輸入框，
//      等於冇。
//   3. 搭巴士嘅學生冇位可以填。
// 而家：打地方名（將軍澳、小西灣、銅鑼灣都得，唔使係車站名），
// 出發同目的地兩格都有，車程由 lib/examDay/network.ts 真計，
// 唔搭港鐵嘅有巴士／步行模式。
//
// ══ 隱私：目的地唔會離開部機 ══
// 所有設定只寫 localStorage。傳去伺服器嘅【只有上車站】（要攞嗰個站嘅
// 實時班次同延誤旗）。試場係邊、幾時考、住邊 —— 伺服器一律唔知。
// 憲章 §16.E：上雲白名單（lib/sync.ts）新增任何一個 key 都要創辦人
// 書面批准，所以呢啲嘢冇入 sync。
//
// ══ 推送（§6.3）——做咗兩個時段，第三個做唔到 ══
// 規格要求三樣：22:00 準備清單、06:30 綜合 brief、天氣突變即時推送。
//   ✓ 前兩樣做咗（Vercel Cron 每日兩次）。
//   ✗ 「天氣突變即時推送」做唔到 —— Vercel Hobby 嘅 cron 每個一日
//     淨係行得一次，冇任何辦法做到「突變即時」。寫得出但兌現唔到嘅
//     承諾，喺考試朝早會令學生等一個永遠唔會嚟嘅通知，
//     所以介面上面一個字都唔會提「即時」。
//
// 訂閱表【冇】user id、考試日期、試場（supabase/migrations/0012）。
// 伺服器send嘅推送冇任何內容，「今日關唔關我事」由 public/sw.js
// 喺學生部機上面讀 IndexedDB 判斷。伺服器永遠唔知發生過乜。

interface Buffer { code: string; zh: string; en: string; minutes: number }
interface Note { zh: string; en: string }
interface Brief {
  weather: {
    warnings: string[]
    temperature: number | null
    rainfallMm: number
    rainfallPlace: string | null
    updateTime: string | null
  }
  mtr: {
    line: string | null
    station: string | null
    next: { dest: string; platform: string; minutes: number; at: string }[]
    disrupted: boolean
    noticeUrl: string | null
  }
  buffers: Buffer[]
  notes: Note[]
  arriveEarlyMinutes: number
  degraded: boolean
  fetchedAt: Record<string, string | null>
  source: string
}

type Mode = 'mtr' | 'bus' | 'self'

const KEY = 'dse_exam_day_prefs'
interface Prefs {
  examAt: string
  /** 出門跟科目：揀邊科邊日，日期自動帶入，時間跟准考證填 */
  examKey: string
  examTime: string
  mode: Mode
  from: string
  to: string
  /** 政府搜尋確認咗嘅地點；未確認（null）唔計車程 */
  fromPlace: GovPlace | null
  toPlace: GovPlace | null
  /** 由屋企去到上車站（行路／小巴／輕鐵／搭車都算） */
  toStation: number
  /** 落車之後行去試場 */
  toVenue: number
  /** 巴士／自己去：由出門到入到試場，成程幾耐 */
  doorToDoor: number
}
const EMPTY: Prefs = { examAt: '', examKey: '', examTime: '', mode: 'mtr', from: '', to: '', fromPlace: null, toPlace: null, toStation: 10, toVenue: 8, doorToDoor: 45 }

/** localStorage 讀返嚟嘅嘢唔可以信 —— 逐格檢查，壞一格唔好拖冧成頁。 */
function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const o = JSON.parse(raw) as Record<string, unknown>
 const num = (v: unknown, d: number) =>
 typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 240 ? Math.round(v) : d
    const str = (v: unknown) => (typeof v === 'string' ? v.slice(0, 40) : '')
    const place = (v: unknown): GovPlace | null => {
      if (!v || typeof v !== 'object') return null
      const x = v as Record<string, unknown>
      const g = (k: string) => (typeof x[k] === 'string' ? (x[k] as string).slice(0, 80) : '')
      const c = (k: string) => (typeof x[k] === 'number' && Number.isFinite(x[k]) ? (x[k] as number) : null)
      if (!g('nameZh') && !g('nameEn')) return null
      const d = (k: string) => (typeof x[k] === 'string' ? (x[k] as string).slice(0, 160) : '')
      return {
        nameZh: g('nameZh'), nameEn: g('nameEn'), districtZh: g('districtZh'), districtEn: g('districtEn'),
        addressZh: g('addressZh'), addressEn: g('addressEn'),
        ...(d('detailZh') ? { detailZh: d('detailZh') } : {}),
        ...(d('detailEn') ? { detailEn: d('detailEn') } : {}),
        lat: c('lat'), lng: c('lng'),
        source: x.source === 'landsd' ? 'landsd' : 'als',
      }
    }
    return {
      examAt: str(o.examAt),
      examKey: str(o.examKey),
      examTime: str(o.examTime),
      mode: o.mode === 'bus' || o.mode === 'self' ? o.mode : 'mtr',
      from: str(o.from),
      to: str(o.to),
      fromPlace: place(o.fromPlace),
      toPlace: place(o.toPlace),
      toStation: num(o.toStation, EMPTY.toStation),
      toVenue: num(o.toVenue, EMPTY.toVenue),
      doorToDoor: num(o.doorToDoor, EMPTY.doorToDoor),
    }
  } catch {
    return EMPTY // 讀唔到就用預設，唔好因為 storage 壞咗而白畫面
  }
}

export default function ExamDayClient() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e: string) => (en ? e : zh)

 const [prefs, setPrefs] = useState<Prefs>(EMPTY)
 const [brief, setBrief] = useState<Brief | null>(null)
 const [loading, setLoading] = useState(false)
 const [err, setErr] = useState<string | null>(null)
  /**
   * 請求序號 —— 改出發地嗰陣會連環開幾個 fetch（打一個字就一個）。
   * 冇呢個號碼嘅話，早開嗰個遲返嚟就會覆蓋咗遲開嗰個，
   * 結果係螢幕上面出【另一個站】嘅班次，而且睇落完全正常。
   * 考試朝早睇錯咗個站嘅班次，比乜都唔出仲差。
   */
  const seq = useRef(0)

  const [slots, setSlots] = useState<SlotPrefs>({ night: true, morning: true })
  useEffect(() => {
    setPrefs(readPrefs())
    const onCloud = () => setPrefs(readPrefs())
    window.addEventListener(CLOUD_EXTRA_EVENT, onCloud)
    return () => window.removeEventListener(CLOUD_EXTRA_EVENT, onCloud)
  }, [])

  useEffect(() => { setSlots(readSlots()) }, [])

  // 把考試日期鏡一份落 IndexedDB —— service worker 冇 localStorage，
  // 讀唔到就永遠判斷唔到「今日係咪你考試」，於是永遠唔會出通知。
  const [plannerDates, setPlannerDates] = useState<string[]>([])
  const [plannerSubjects, setPlannerSubjects] = useState<string[]>([])
  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem(PLANNER_KEY)
        // 必修四科永遠包埋，舊存檔未補齊都唔會漏推送日期。
        const ids: string[] = withCoreSubjects(raw ? (JSON.parse(raw).subjects ?? []) : [])
        const dates = TIMETABLE_2027
          .filter((e) => ids.includes(e.subjectId) && !e.tentative)
          .flatMap((e) => e.dates)
        setPlannerDates([...new Set(dates)])
        setPlannerSubjects(ids)
      } catch { setPlannerDates([]) }
    }
    read()
    window.addEventListener(PLANNER_EVENT, read)
    return () => window.removeEventListener(PLANNER_EVENT, read)
  }, [])

  useEffect(() => {
    const manual = examDateOf(prefs.examAt)
    void writePushConfig({
      examDate: manual,
      examDates: [...new Set([...(manual ? [manual] : []), ...plannerDates])],
      night: slots.night,
      morning: slots.morning,
      lang: en ? 'en' : 'zh',
    })
  }, [prefs.examAt, en, plannerDates, slots])

  const [savedAt, setSavedAt] = useState<string | null>(null)
  const save = (p: Prefs) => {
    setPrefs(p)
    setSavedAt(new Date().toLocaleTimeString(en ? 'en-HK' : 'zh-HK', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }))
    try { localStorage.setItem(KEY, JSON.stringify(p)); markSyncExtraChanged(KEY) } catch { /* 私隱模式寫唔入，唔阻功能 */ }
  }
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => save({ ...prefs, [k]: v })

  // 出門跟科目：已揀科目逐場列出，日期自動帶入；時間由學生跟准考證填。
  const examOptions = useMemo(() => TIMETABLE_2027
    .filter((e) => plannerSubjects.includes(e.subjectId))
    .flatMap((e) => e.dates.map((d) => ({ key: `${e.subjectId}|${d}`, subjectId: e.subjectId, date: d, tentative: !!e.tentative })))
    .sort((a, b) => a.date.localeCompare(b.date)), [plannerSubjects])
  const examOpt = examOptions.find((o) => o.key === prefs.examKey) ?? examOptions[0] ?? null
  const effectiveExamAt = examOpt && prefs.examTime ? `${examOpt.date}T${prefs.examTime}` : prefs.examAt
  const subjectName = (id: string) => {
    const s = subjects.find((x) => x.id === id)
    return s ? (en ? s.nameEn : s.name) : id
  }
  const fromR = useMemo(() => resolvePlace(prefs.from), [prefs.from])
  const toR = useMemo(() => resolvePlace(prefs.to), [prefs.to])

  const confirmed = !!prefs.fromPlace && !!prefs.toPlace
  const missing: string[] = [
    ...(!prefs.fromPlace ? [tr('出發地未確認', 'starting place not confirmed')] : []),
    ...(!prefs.toPlace ? [tr('試場未確認', 'exam centre not confirmed')] : []),
    ...(!prefs.examTime ? [tr('開考時間未填', 'start time not entered')] : []),
  ]
  const complete = missing.length === 0
  const journey: Journey | null = useMemo(() => {
    if (prefs.mode !== 'mtr' || !confirmed) return null
    const a = resolvePlace(prefs.fromPlace!.nameZh) ?? fromR
    const b = resolvePlace(prefs.toPlace!.nameZh) ?? toR
    if (!a || !b) return null
    return planJourney(a.station.id, b.station.id)
  }, [prefs.mode, confirmed, prefs.fromPlace, prefs.toPlace, fromR, toR])
  // 冇車站路線就用座標距離自己計估算（寫明估算，唔扮實時）
  const distanceKm = useMemo(() => {
    const a = prefs.fromPlace, b = prefs.toPlace
    if (!a || !b || a.lat === null || a.lng === null || b.lat === null || b.lng === null) return null
    return haversineKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng })
  }, [prefs.fromPlace, prefs.toPlace])

  const load = useCallback(async (line: string | null, sta: string | null) => {
    const mine = ++seq.current
    setLoading(true); setErr(null)
    try {
      const q = new URLSearchParams()
      if (line && sta) { q.set('line', line); q.set('sta', sta) }
      const r = await fetch(`/api/exam-day/brief?${q}`)
      if (!r.ok) throw new Error(String(r.status))
      const data = (await r.json()) as Brief
      if (mine === seq.current) setBrief(data) // 已經有新請求開咗就丟咗佢
    } catch {
      if (mine === seq.current) {
        setErr(tr('攞唔到最新資料。可能係網絡，亦可能係上游暫時唔通 —— 出門前請以現場公告為準。',
                  'Could not fetch the latest data. Check the notices at the venue before you leave.'))
      }
    } finally {
      if (mine === seq.current) setLoading(false)
    }
  }, [en]) // eslint-disable-line react-hooks/exhaustive-deps

  // 上車站一變就重攞（要嗰個站嘅實時班次）。冇港鐵就淨係攞天氣。
  const boardLine = journey?.boardLine ?? null
  const boardSta = journey?.boardStation ?? null
  useEffect(() => { void load(boardLine, boardSta) }, [boardLine, boardSta]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── 出門時間 ────────────────────────────────────────────────────────
  // 逐格加，並且原封不動咁列出嚟。一個學生應該睇得出個數字係點嚟嘅 ——
  // 睇唔出嘅話，佢就冇辦法判斷可唔可以信。
  const rows = useMemo(() => {
    if (!brief) return null
    const r: { key: string; label: string; minutes: number }[] = []
    if (!confirmed) return null
    if (prefs.mode === 'mtr' && !journey) {
      if (distanceKm === null) return null
      r.push({ key: 'wait', minutes: 5, label: tr('等車（估算）', 'Waiting (estimate)') })
      r.push({ key: 'ride', minutes: estimateMinutes(distanceKm, 'mtr'), label: tr(`車程粗略估算（直線約 ${distanceKm.toFixed(1)} 公里，已加繞路同鬆動，包等車轉乘估算，唔係實時）`, `Journey estimate (about ${distanceKm.toFixed(1)} km straight line, our calculation, not live)`) })
      if (prefs.toVenue > 0)
        r.push({ key: 'walk', minutes: prefs.toVenue, label: tr('落車行去試場', 'Walk to the exam centre') })
    } else if (prefs.mode === 'mtr') {
      if (!journey) return null
      if (prefs.toStation > 0)
        r.push({ key: 'feed', minutes: prefs.toStation, label: tr(`去到${stationLabel(journey.boardStation)}站`, `Get to ${stationLabel(journey.boardStation, true)} Station`) })
      r.push({ key: 'wait', minutes: journey.waitMinutes, label: tr('月台等車', 'Waiting on platforms') })
      r.push({
        key: 'ride',
        minutes: journey.minutes,
        label: journey.interchanges
          ? tr(`車程（轉車 ${journey.interchanges} 次）`, `On the train (${journey.interchanges} interchange${journey.interchanges > 1 ? 's' : ''})`)
          : tr('車程（直達）', 'On the train (direct)'),
      })
      if (prefs.toVenue > 0)
        r.push({ key: 'walk', minutes: prefs.toVenue, label: tr('落車行去試場', 'Walk to the exam centre') })
    } else {
      const mins = prefs.doorToDoor > 0 ? prefs.doorToDoor : distanceKm !== null ? estimateMinutes(distanceKm, prefs.mode) : 0
      if (mins <= 0) return null
      r.push({
        key: 'd2d',
        minutes: mins,
        label: prefs.mode === 'bus' ? tr('成程車（你自己填嘅）', 'Whole trip (your own figure)') : tr('由出門到入到試場', 'Door to door'),
      })
    }
    for (const b of brief.buffers) {
      // 港鐵延誤緩衝唔應該加落巴士乘客身上 —— 佢根本唔搭。
      if (b.code === 'mtr' && prefs.mode !== 'mtr') continue
      r.push({ key: `buf-${b.code}`, minutes: b.minutes, label: en ? b.en : b.zh })
    }
    r.push({ key: 'early', minutes: brief.arriveEarlyMinutes, label: tr('提早到場', 'Arrive early') })
    return r
  }, [brief, journey, prefs, en, confirmed, distanceKm]) // eslint-disable-line react-hooks/exhaustive-deps

  const totalMinutes = rows?.reduce((a, b) => a + b.minutes, 0) ?? 0
  const leaveBy = useMemo(() => {
    if (!rows || !effectiveExamAt) return null
    const t = Date.parse(effectiveExamAt)
    if (!Number.isFinite(t)) return null
    return departureTimes(t, totalMinutes, brief?.arriveEarlyMinutes ?? 30)
  }, [rows, effectiveExamAt, totalMinutes, brief])

  const hhmm = (d: Date | string | null) => {
    if (!d) return '—'
    const dt = typeof d === 'string' ? new Date(d) : d
    // 24 小時制：一個叫你六點四十七出門嘅畫面，唔應該仲要人分「上午」定「下午」。
    return dt.toLocaleTimeString(en ? 'en-HK' : 'zh-HK', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  }

  const allDates = [...new Set([...(examDateOf(effectiveExamAt) ? [examDateOf(effectiveExamAt)!] : []), ...plannerDates])].sort()

  const field = 'mt-1 block w-full min-w-0 max-w-full box-border min-h-11 rounded-xl border border-line-strong bg-surface-sunken px-3 text-sm text-ink'

  const MODES: { id: Mode; zh: string; en: string; Icon: typeof Bus }[] = [
    { id: 'mtr', zh: '港鐵', en: 'MTR', Icon: TrainFront },
    { id: 'bus', zh: '巴士、小巴', en: 'Bus / minibus', Icon: Bus },
    { id: 'self', zh: '行路、家人車', en: 'Walk / lift', Icon: Footprints },
  ]

  return (
    <div className="min-h-screen px-4 pt-10 pb-32 bg-surface text-ink-soft">
 <div className="max-w-2xl mx-auto">
 <div className="sticky top-16 z-30 -mt-2 pt-2 pb-2 mb-1 bg-surface flex items-center gap-2 text-sm">
 <Link
            href="/dashboard"
            aria-label={tr('返回我的進度', 'Back to progress')}
            className="-ml-2 inline-flex items-center gap-0.5 min-h-11 pl-1 pr-2 rounded-lg text-ink-muted hover:text-ink transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
 <ChevronLeft size={16} aria-hidden />
 <span className="text-xs">{tr('返回', 'Back')}</span>
 </Link>
 <span className="text-ink-soft font-medium">{tr('考試日管家', 'Exam-day brief')}</span>
 </div>

 <p className="text-sm text-ink-muted mb-6 leading-relaxed">
          {tr('考試朝早，先照顧好自己，再準時到場就可以。打返你住邊、去邊試場，我哋一齊計幾點出門口，一步一步嚟。',
              'On exam morning, take care of yourself first, then arrive on time. Tell us where you start and where the centre is. We work out your leaving time together, step by step.')}
        </p>

        <ExamPlanner en={en} />

        {/* ── 設定 ── */}
        <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4 ml-q-enter">
 <div className="grid gap-3 sm:grid-cols-2 mb-4">
 <label className="block text-xs text-ink-muted">
            {tr('邊科邊日考？（跟你上面揀嘅科目）', 'Which exam? (from your subjects above)')}
            <select value={examOpt?.key ?? ''} onChange={(e) => set('examKey', e.target.value)} className={field}>
              {examOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {subjectName(o.subjectId)} · {o.date}{o.tentative ? tr('（日期待落實）', ' (date TBC)') : ''}
                </option>
              ))}
            </select>
 </label>
 <label className="block text-xs text-ink-muted">
            {tr('開考時間（跟准考證填）', 'Start time (from your admission form)')}
            <input type="time" value={prefs.examTime} onChange={(e) => set('examTime', e.target.value)} className={`${field} appearance-none`} />
            {!prefs.examTime && <span className="block mt-1.5 text-xs">{tr('未填時間，計唔到出門。唔好估，跟准考證。', 'No start time yet, so no departure time. Do not guess; check your admission form.')}</span>}
 </label>
 </div>
 <fieldset className="mb-4">
 <legend className="text-xs text-ink-muted mb-1.5">{tr('你點去試場？（預設港鐵，可改）', 'How do you get there? (MTR by default, changeable)')}</legend>
 <div className="grid grid-cols-3 gap-2">
              {MODES.map((m) => (
 <button
                  key={m.id}
                  type="button"
                  aria-pressed={prefs.mode === m.id}
                  onClick={() => set('mode', m.id)}
                  className={`ml-press min-h-11 rounded-xl border px-2 py-2 text-xs inline-flex flex-col items-center justify-center gap-1 transition-colors ${
 prefs.mode === m.id
 ? 'border-accent bg-surface-sunken text-ink font-medium'
 : 'border-line-strong text-ink-muted hover:text-ink'
 }`}
                >
 <m.Icon size={16} aria-hidden />
                  {en ? m.en : m.zh}
                </button>
 ))}
 </div>
 </fieldset>

          <>
 <div className="grid gap-3 sm:grid-cols-2">
 <GovPlaceField label={tr('由邊度出發？', 'Starting from')} placeholder={tr('打屋苑、街道或地標名', 'Estate, street or landmark')} value={prefs.from} place={prefs.fromPlace} en={en} tr={tr} field={field}
   kind="from" onText={(v) => save({ ...prefs, from: v, fromPlace: null })} onConfirm={(pl) => save({ ...prefs, from: en ? pl.nameEn : pl.nameZh, fromPlace: pl })} />
 <GovPlaceField label={tr('試場喺邊？（跟准考證學校名同地址對）', 'Exam centre (match your admission form)')} placeholder={tr('打學校名', 'School name')} value={prefs.to} place={prefs.toPlace} en={en} tr={tr} field={field}
   kind="to" onText={(v) => save({ ...prefs, to: v, toPlace: null })} onConfirm={(pl) => save({ ...prefs, to: en ? pl.nameEn : pl.nameZh, toPlace: pl })} />
 </div>
 <p className="text-xs text-ink-muted mt-2 leading-relaxed">{tr('地點用政府搜尋（地址搜尋同地政總署），搜尋字直接去政府，唔經我哋伺服器，唔儲存；你確認後嘅地點、座標同開考時間，登入並同意後先同步，未確認草稿唔同步。出發地唔使交屋企 exact 地址，屋苑門口、附近地標或港鐵站都得。同名地點睇區同地址分，確認咗先計。', 'Places use government search (ALS and Lands Department). Your search goes straight to the government, not our server, and is not stored. Confirmed places, coordinates and start time sync only after sign-in and consent; unconfirmed drafts do not sync. No need for your exact home address; an estate entrance, landmark or station works. Tell same-name places apart by district and address; we only calculate after you confirm.')}</p>
          {prefs.mode === 'mtr' ? (
            <div className="grid gap-3 sm:grid-cols-2 mt-3">
 <label className="text-xs text-ink-muted">
                  {tr('由屋企去到上車站要幾耐？（分鐘，預設 10，可改）', 'Minutes to reach your first station (default 10, changeable)')}
                  <input type="number" inputMode="numeric" min={0} max={120} value={prefs.toStation}
                    onChange={(e) => set('toStation', Math.max(0, Math.min(120, Number(e.target.value) || 0)))} className={field} />
 </label>
 <label className="text-xs text-ink-muted">
                  {tr('落車行去試場要幾耐？（分鐘，預設 8，可改）', 'Minutes from station to the centre (default 8, changeable)')}
                  <input type="number" inputMode="numeric" min={0} max={120} value={prefs.toVenue}
                    onChange={(e) => set('toVenue', Math.max(0, Math.min(120, Number(e.target.value) || 0)))} className={field} />
 </label>
            </div>
          ) : (
 <label className="block text-xs text-ink-muted">
              {prefs.mode === 'bus'
                ? tr('平時由屋企去到試場，成程要幾耐？（分鐘，預設 45，可改）', 'Your usual door-to-door trip (minutes, default 45, changeable)')
                : tr('由出門到入到試場要幾耐？（分鐘，預設 45，可改）', 'Door to door (minutes, default 45, changeable)')}
              <input
                type="number" inputMode="numeric" min={0} max={240}
                value={prefs.doorToDoor}
                onChange={(e) => set('doorToDoor', Math.max(0, Math.min(240, Number(e.target.value) || 0)))}
                className={field}
              />
 <span className="block mt-1.5 text-xs text-ink-muted leading-relaxed">
                {prefs.mode === 'bus'
                  ? tr('紅 van、電車冇官方 ETA，巴士時間都係估計。呢格要你自己填 —— 你平時搭嗰程車幾耐，你自己最清楚。填一個唔趕嘅日子嘅時間，落雨嗰陣我會再幫你加返緩衝。',
                      'There is no free journey-time API for buses, so this one is yours to fill in — you know your usual trip best. Use a relaxed, non-rushed day; the rain buffer is added on top.')
                  : tr('包埋落車、行入試場、上樓搵課室嗰段時間。',
                      'Include getting dropped off, walking in, and finding the room.')}
              </span>
              {prefs.doorToDoor <= 0 && <span className="block mt-1.5 text-xs text-warn">{tr('填咗 0 分鐘，咁計唔到。改返你平時真係用幾耐，或者留空用距離估算。', '0 minutes cannot work. Enter your real usual time, or leave it for a distance estimate.')}</span>}
 </label>
          )}
 </>

 {/* 未齊資料時更新掣降次要，唔用主色扮完全可用（2026-12-26 預覽）。 */}
 <button
            onClick={() => void load(boardLine, boardSta)}
            disabled={loading}
            className={complete
              ? 'ml-press mt-4 w-full min-h-11 rounded-xl bg-accent-strong hover:bg-accent-hover text-on-accent font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60'
              : 'ml-press mt-4 w-full min-h-11 rounded-xl border border-line-strong bg-transparent text-ink-muted font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60'}
          >
 <RefreshCw size={15} aria-hidden className={loading ? 'animate-spin' : ''} />
            {loading ? tr('攞緊…', 'Fetching…') : tr('更新今日天氣同交通消息', "Refresh today's weather & transport news")}
          </button>
          <p className="text-xs text-ink-muted mt-2">{tr('呢個掣只更新今日資料，唔會計出門時間。', 'This button only refreshes today\u2019s data; it does not work out your departure time.')}</p>
          {!complete && (
            <p className="text-xs text-ink-muted mt-2">{tr(`仲欠：${missing.join('、')}。未齊唔會出車程結果，唔會用預設值扮計好。`, `Still missing: ${missing.join(', ')}. No journey result until these are done, and defaults never fake a result.`)}</p>
          )}
          {(prefs.fromPlace || prefs.toPlace) && (
            <button type="button" onClick={() => save({ ...prefs, from: '', to: '', fromPlace: null, toPlace: null })}
              className="mt-3 min-h-11 rounded-lg border border-line-strong px-4 text-xs text-ink">
              {tr('清除已確認地點（座標即刻刪走）', 'Clear confirmed places (coordinates deleted at once)')}
            </button>
          )}
          {savedAt && <p className="text-xs text-ink-muted mt-2">{complete
            ? tr(`已確認資料 ${savedAt} 存喺呢部機，登入並同意後先同步。`, `Confirmed details saved on this device at ${savedAt}; syncs only after sign-in and consent.`)
            : tr(`草稿 ${savedAt} 只存喺呢部機，尚未同步。`, `Draft saved on this device only at ${savedAt}, not synced yet.`)}</p>}
          <PushSettings en={en} dates={allDates} onSlots={setSlots} />

          {/* 呢句要跟模式變。巴士模式根本乜都唔傳，照出「傳去伺服器嘅淨係一個 */}
          {/* 上車站」就係喺私隱聲明度講咗一句唔啱嘅嘢 —— 講少咗都係講錯。 */}
          <p className="text-xs text-ink-muted mt-3 leading-relaxed">
            {prefs.mode === 'mtr'
              ? tr('未登入時呢啲設定只存喺你部機；登入並同意同步後，會跟帳戶同步到你其他裝置（包括已確認出發同試場地點同座標）。攞實時班次嗰陣，傳去伺服器嘅淨係一個上車站。',
                   'Signed out, these settings stay on your device. Signed in with sync consent, they follow your account to your other devices, including confirmed places, coordinates and start time. Live train times send only your boarding station.')
              : tr('未登入時呢啲設定只存喺你部機；登入並同意同步後，會跟帳戶同步到你其他裝置（包括已確認出發同試場地點同座標）。呢個模式攞天氣唔使話俾伺服器聽你喺邊。',
                   'Signed out, these settings stay on your device. Signed in with sync consent, they follow your account to your other devices, including confirmed places, coordinates and start time. Weather fetching never tells the server where you are.')}
          </p>
 </div>

        {err && (
          <div className="bg-surface-sunken border-l-[3px] border-gold rounded-xl px-4 py-3 mb-4 text-sm text-ink">
            {err}
          </div>
        )}

        {brief && (
          <>
            {brief.degraded && (
              <p className="text-xs text-ink-muted mb-3">
                {tr('部分資料係最後一次成功取得嘅版本（上游暫時唔通），時間見下面。',
                    'Some figures are the last successfully fetched values — timestamps below.')}
              </p>
            )}

            {/* ── 出門時間 + 逐格拆解 ── */}
            <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4 ml-reveal">
 <div className="flex items-center gap-2 text-xs text-ink-muted mb-1">
 <Clock size={14} aria-hidden /> {tr('建議出門時間', 'Suggested departure')}
              </div>

              {!effectiveExamAt ? (
                <p className="text-sm text-ink">{tr('揀科目再填准考證開考時間先計到。', 'Pick the exam and enter the start time from your admission form first.')}</p>
 ) : !rows ? (
 <p className="text-sm text-ink">
                  {tr('出發地同試場都要喺政府搜尋結果揀中再確認，先計到。未確認唔計，唔會用錯同名地點扮準確。',
                      'Pick and confirm both places from the government search results first. Unconfirmed places are never calculated, so a same-name place cannot fake accuracy.')}
                </p>
 ) : (
 <>
 <p className="text-4xl font-semibold text-ink tabular-nums">{hhmm(leaveBy?.suggested ?? null)}</p>
 <p className="text-xs text-ink-muted mt-1 mb-4">
                    {tr(`合共 ${totalMinutes} 分鐘，開考 ${hhmm(new Date(effectiveExamAt))}。呢個時間預咗早到約 30 分鐘，係預鬆唔係保證；最遲出門 ${hhmm(leaveBy?.latest ?? null)}，遲過就開考先到。車程係估算，班次同天氣係今日實時，分開睇。`,
                        `${totalMinutes} minutes in total, exam starts ${hhmm(new Date(effectiveExamAt))}. This leaves about 30 minutes spare; it is a buffer, not a guarantee. Latest departure ${hhmm(leaveBy?.latest ?? null)}. Journey time is an estimate; trains and weather below are live today.`)}
                  </p>
 <ul className="space-y-1 border-t border-line pt-3">
                    {rows.map((r) => (
 <li key={r.key} className="flex items-baseline justify-between gap-3 text-sm">
 <span className="text-ink-soft">{r.label}</span>
 <span className="tabular-nums text-ink shrink-0">
                          {r.minutes} {tr('分', 'min')}
                        </span>
 </li>
 ))}
 </ul>
                  {journey && journey.legs.length > 0 && (
 <p className="text-xs text-ink-muted mt-3 leading-relaxed">
                      {tr('路線：', 'Route: ')}
                      {journey.legs.map((l) =>
                        l.line === 'WALK'
                          ? tr(`行去${stationLabel(l.toId)}`, `walk to ${stationLabel(l.toId, true)}`)
                          : tr(`${stationLabel(l.fromId)} —${lineLabel(l.line)}→ ${stationLabel(l.toId)}`,
                               `${stationLabel(l.fromId, true)} —${lineLabel(l.line, true)}→ ${stationLabel(l.toId, true)}`),
                      ).join(en ? ', ' : '，')}
                    </p>
 )}
 </>
 )}
 </div>

            {brief.notes.map((n) => (
 <div key={n.zh} className="bg-surface-sunken border-l-[3px] border-warn rounded-xl px-4 py-3 mb-4 text-sm text-ink leading-relaxed">
                {en ? n.en : n.zh}
              </div>
            ))}

            {/* ── 天氣 ── */}
            <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4 ml-reveal">
 <div className="flex items-center gap-2 text-xs text-ink-muted mb-2">
 <CloudSun size={14} aria-hidden /> {tr('今日天氣（唔係考試日）', 'Weather today (not exam day)')}
              </div>
              {brief.weather.warnings.length ? (
                <ul className="mb-2 space-y-1">
                  {brief.weather.warnings.map((w) => (
 <li key={w} className="text-sm text-ink bg-surface-sunken border-l-[3px] border-warn rounded-lg px-3 py-2">{w}</li>
 ))}
 </ul>
 ) : (
 <p className="text-sm text-ink mb-2">{tr('現時冇生效警告。', 'No active warnings.')}</p>
 )}
 <div className="text-sm text-ink-soft space-y-0.5">
                {brief.weather.temperature !== null && (
                  <p>{tr('氣溫', 'Temperature')}：{brief.weather.temperature}°C</p>
 )}
 <p>
                  {brief.weather.rainfallMm > 0
                    ? tr(`過去一個鐘各區最大雨量：${brief.weather.rainfallPlace ?? ''} ${brief.weather.rainfallMm} 毫米`,
                         `Heaviest rainfall in the past hour: ${brief.weather.rainfallPlace ?? ''} ${brief.weather.rainfallMm} mm`)
                    : tr('過去一個鐘各區都冇錄到雨量。', 'No rainfall recorded anywhere in the past hour.')}
                </p>
 </div>
 </div>

            {/* ── 港鐵 ── */}
            {prefs.mode === 'mtr' && brief.mtr.station && (
              <div className="bg-surface-raised border border-line rounded-2xl p-5 mb-4 ml-reveal">
 <div className="flex items-center gap-2 text-xs text-ink-muted mb-2">
 <TrainFront size={14} aria-hidden />
                  {tr('港鐵實時班次（而家）', 'MTR live trains (now)')} · {stationLabel(brief.mtr.station, en)}
                  {brief.mtr.line ? ` · ${lineLabel(brief.mtr.line, en)}` : ''}
                </div>
                {brief.mtr.disrupted && (
                  <p className="text-sm text-ink bg-surface-sunken border-l-[3px] border-warn rounded-lg px-3 py-2 mb-2">
                    {tr('港鐵掛住延誤或者特別安排。', 'The MTR is flagging a delay or special arrangement.')}
                    {brief.mtr.noticeUrl && (
                      <ExternalLinkGate
                        href={brief.mtr.noticeUrl}
                        platform={tr('港鐵', 'MTR')}
                        className="underline ml-1 text-accent"
                      >
                        {tr('睇港鐵公告', 'MTR notice')}
                      </ExternalLinkGate>
 )}
 </p>
                )}
                {brief.mtr.next.length > 0 ? (
 <>
 <ul className="space-y-1.5">
                      {brief.mtr.next.map((t, i) => (
 <li key={i} className="flex items-center justify-between text-sm bg-surface-sunken rounded-lg px-3 py-2">
                          {/* 港鐵回嘅 dest 係站代碼（例：KET）。一定要過 stationLabel —— */}
                          {/* 唔係嘅話，我哋啱啱先由輸入框剷走嘅代碼會由上游繞返入顯示層。 */}
                          <span className="text-ink">{tr('往', 'To')} {stationLabel(t.dest, en)} · {tr('月台', 'Plat')} {t.platform}</span>
 <span className="tabular-nums text-ink font-medium">{t.minutes} {tr('分鐘', 'min')}</span>
 </li>
 ))}
 </ul>
 <p className="text-xs text-ink-muted mt-2 leading-relaxed">
                      {tr('呢幾班係而家嗰幾班，唔係你出門嗰陣嗰幾班 —— 擺喺度係俾你睇下條線而家順唔順。',
                          'These are the trains right now, not the ones you will catch — they are here so you can see whether the line is running smoothly.')}
                    </p>
 </>
 ) : (
 <p className="text-sm text-ink-muted">{tr('而家攞唔到呢個站嘅班次。', 'No live times for this station right now.')}</p>
 )}
 </div>
            )}

            {/* ── 資料來源 + 免責聲明 ── */}
            <div className="text-xs text-ink-muted leading-relaxed space-y-2">
 <p>
                {tr('資料來源：', 'Source: ')}{brief.source}。
                {tr('取得時間 — 警告 ', 'Fetched — warnings ')}{hhmm(brief.fetchedAt.warnings)}
                {tr('、天氣 ', ', weather ')}{hhmm(brief.fetchedAt.weather)}
                {brief.fetchedAt.mtr ? `${tr('、港鐵 ', ', MTR ')}${hhmm(brief.fetchedAt.mtr)}` : ''}。
                {prefs.mode === 'mtr'
                  ? tr('車程係按港鐵網絡自行估算，唔係港鐵官方行程規劃。',
                       'Journey times are our own estimate from the MTR network, not the official MTR trip planner.')
                  : ''}
              </p>
 <p className="border-t border-line pt-2">
 <strong className="text-ink-soft">{tr('免責聲明：', 'Disclaimer: ')}</strong>
                {tr('本頁嘅出門時間係按公開數據計出嚟嘅估算，唔係承諾。實際路況、班次、天氣同試場安排隨時會變，我哋唔會亦冇能力保證你準時到場。因參考本頁而遲到、缺席或引致任何損失，DSE Level Up 及其團隊概不負責，亦不承擔任何法律責任。出門前請以香港考試及評核局公布、學校指示同現場實況為準，並自行預留額外時間。',
                    'The departure time on this page is an estimate from public data, not a promise. Road conditions, train service, weather and exam-centre arrangements can change at any time, and we cannot and do not guarantee that you will arrive on time. DSE Level Up and its team accept no responsibility and no legal liability for any lateness, absence or loss arising from reliance on this page. Always follow HKEAA announcements, your school’s instructions and conditions on the ground, and leave extra time of your own.')}
              </p>
 </div>
 </>
 )}
 </div>
 </div>
  )
}

/** 政府搜尋地點格：打字出結果（名＋區＋地址），揀中要確認，未確認唔計。 */
function GovPlaceField({ label, placeholder, value, place, en, tr, field, kind, onText, onConfirm }: {
  label: string; placeholder: string; value: string; place: GovPlace | null; kind: 'from' | 'to'
  en: boolean; tr: (zh: string, e: string) => string; field: string
  onText: (v: string) => void; onConfirm: (p: GovPlace) => void
}) {
  const [results, setResults] = useState<GovPlace[]>([])
  const [pending, setPending] = useState<GovPlace | null>(null)
  const [busy, setBusy] = useState(false)
  const [failState, setFailState] = useState<'none' | 'error' | 'partial' | null>(null)
  const [retry, setRetry] = useState(0)
  const seq = useRef(0)
  useEffect(() => {
    const q = value.trim()
    if (place || q.length < 2) { setResults([]); return }
    const mine = ++seq.current
    const timer = setTimeout(async () => {
      setBusy(true); setFailState(null)
      try {
        const [als, landsd] = await Promise.allSettled([
          fetch(`https://www.als.gov.hk/lookup?q=${encodeURIComponent(q)}&n=8`, { headers: { Accept: 'application/json' } }).then((r) => r.json()),
          fetch(`https://www.map.gov.hk/gs/api/v1.0.0/locationSearch?q=${encodeURIComponent(q)}`).then((r) => r.json()),
        ])
        if (mine !== seq.current) return
        const merged = mergePlaces(
          als.status === 'fulfilled' ? parseAls(als.value) : [],
          landsd.status === 'fulfilled' ? parseLandsd(landsd.value) : [],
        )
        setResults(merged)
        const failedCount = [als, landsd].filter((x) => x.status === 'rejected').length
        if (failedCount === 2) setFailState('error')
        else if (!merged.length) setFailState('none')
        else if (failedCount === 1) setFailState('partial')
      } catch { if (mine === seq.current) setFailState('error') }
      finally { if (mine === seq.current) setBusy(false) }
    }, 450)
    return () => clearTimeout(timer)
  }, [value, place, retry])
  // 清單同已確認只出簡短地址；詳細地址（樓層／共用設施）唔入清單搶眼。
  const line = (p: GovPlace) => en
    ? [p.nameEn, p.districtEn, p.addressEn].filter(Boolean).join(' · ')
    : [p.nameZh, placeCategory(p.nameZh), p.districtZh, p.addressZh].filter(Boolean).join(' · ')
  const detail = (p: GovPlace) => (en ? p.detailEn : p.detailZh) || ''
  return (
    <div className="text-xs text-ink-muted">
      <label className="block">{label}
        <input value={value} placeholder={placeholder} onChange={(e) => { setPending(null); onText(e.target.value) }} className={field} autoComplete="off" />
      </label>
      {place && <p className="mt-1.5 text-xs text-ink">✓ {line(place)}</p>}
      {place && detail(place) && (
        <p className="mt-1 text-xs text-ink-muted leading-relaxed">
          {tr(`政府紀錄詳細地址：${detail(place)}`, `Government record detail: ${detail(place)}`)}
          {/共用|shared/i.test(detail(place)) && tr('。詳細地址入面另一間學校名係共用設施紀錄，唔係你嘅試場名。', '. Any other school name in the detail is a shared-facility record, not your exam centre.')}
        </p>
      )}
      {!place && busy && <p className="mt-1.5 text-xs">{tr('政府搜尋緊…', 'Searching government data…')}</p>}
      {!place && failState === 'none' && !busy && value.trim().length >= 2 && (
        <p className="mt-1.5 text-xs">{tr('政府搜尋搵唔到。試下打街道、屋苑或學校全名；揀唔到就唔會計，唔好亂揀同名地點。', 'No match in government search. Try a street, estate or full school name. Without a confirmed place we do not calculate.')}</p>
      )}
      {!place && failState === 'error' && !busy && (
        <p className="mt-1.5 text-xs">{tr('政府搜尋暫時唔通，唔係你打錯。', 'Government search is temporarily unavailable; it is not your typing.')}
          <button type="button" onClick={() => setRetry((r) => r + 1)} className="underline ml-1 min-h-11">{tr('再試', 'Retry')}</button>
        </p>
      )}
      {!place && failState === 'partial' && !busy && (
        <p className="mt-1.5 text-xs">{tr('其中一個政府來源暫時唔通，下面結果可能唔齊，睇區同地址小心揀。', 'One government source is unavailable, so results may be incomplete. Check district and address carefully.')}</p>
      )}
      {!place && !pending && results.length > 0 && (
        <>
        <p className="mt-1.5 text-xs">{results.length === 1
          ? tr('只搜尋到 1 個結果，都要你確認，唔會自動揀。', 'Only 1 result found. You still confirm it; nothing is auto-picked.')
          : tr(`搜尋到 ${results.length} 個結果，睇區同地址揀，唔會自動揀第一個。`, `${results.length} results. Choose by district and address; the first is never auto-picked.`)}</p>
        <ul className="mt-1.5 space-y-1">
          {results.map((p, i) => (
            <li key={`${p.nameZh}-${p.districtZh}-${i}`}>
              <button type="button" onClick={() => setPending(p)} className="w-full min-h-11 text-left rounded-lg border border-line-strong px-3 py-2 text-xs text-ink hover:bg-surface-sunken">
                {line(p)}
              </button>
            </li>
          ))}
        </ul>
        </>
      )}
      {pending && !place && (
        <div className="mt-2 rounded-xl bg-surface-sunken px-3 py-3">
          <p className="text-sm text-ink">{tr('係呢度？', 'Is this the place?')}</p>
          {/* 地址分層：全名、類別、區、簡短地址先；詳細地址次要。 */}
          <p className="text-sm font-medium text-ink mt-1">{en ? pending.nameEn : pending.nameZh}</p>
          <p className="text-xs mt-1">{en
            ? [pending.districtEn, pending.addressEn && `Short address: ${pending.addressEn}`].filter(Boolean).join(' · ')
            : [placeCategory(pending.nameZh), pending.districtZh, pending.addressZh && `簡短地址：${pending.addressZh}`].filter(Boolean).join(' · ')}</p>
          {detail(pending) && (
            <p className="text-xs text-ink-muted mt-1.5 leading-relaxed border-l-[3px] border-gold pl-2">
              {tr(`政府紀錄詳細地址：${detail(pending)}`, `Government record detail: ${detail(pending)}`)}
              {/共用|shared/i.test(detail(pending)) && tr('。詳細地址入面另一間學校名係共用設施紀錄，唔係你嘅試場名。', '. Any other school name in the detail is a shared-facility record, not your exam centre.')}
            </p>
          )}
          <p className="text-xs mt-1">{kind === 'to'
            ? tr('請同准考證逐項對：學校全名、區、簡短地址全部啱先確認。座標未確認前唔出車程。', 'Check against your admission form: full school name, district and short address must all match. No journey time before you confirm.')
            : tr('請對清楚全名、區同簡短地址，啱先確認。', 'Check the full name, district and short address before confirming.')}</p>
          <div className="flex gap-2 mt-2">
            <button type="button" onClick={() => { onConfirm(pending); setPending(null); setResults([]) }} className="min-h-11 rounded-lg bg-accent-strong text-on-accent px-4 text-xs font-medium">{kind === 'to' ? tr('係，確認呢個試場', 'Yes, confirm this centre') : tr('係，確認呢個出發地', 'Yes, confirm this starting place')}</button>
            <button type="button" onClick={() => setPending(null)} className="min-h-11 rounded-lg border border-line-strong px-4 text-xs text-ink">{tr('唔係，睇其他結果／重新搜尋', 'No, see other results / search again')}</button>
          </div>
        </div>
      )}
    </div>
  )
}
