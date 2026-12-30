'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Lock, Search, Printer, SlidersHorizontal } from 'lucide-react'
import BottomSheet from '@/components/BottomSheet'
import Illustration from '@/src/components/ui/Illustration'
import SubjectMark from '@/components/marks/SubjectMark'
import {
  subjects,
  type SubjectMeta,
} from '@/data/subjects'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { formatCount } from '@/lib/formatCount'
import BankCountScope from '@/components/BankCountScope'
import { subjectGapSentence } from '@/lib/notPractisedHere'
import { subjectInventory, livePracticePath, topicInventory } from './liveInventory'
import { searchTopics } from './topicSearch'
import { useLocale } from '@/lib/i18n'
import { searchSubjects } from '@/lib/subjectSearch'
import { recentSubjectIds } from '@/lib/quickStart'
import { loadAttempts } from '@/lib/progress'
import { getTopicStats, topicLabel } from '@/lib/topicStats'
import { SESSION_SIZE } from '@/lib/entitlements'
import { hasUsedGuestFreeSession, isAuthUiEnabled } from '@/lib/guestPracticeQuota'
import { useAuthSession } from '@/lib/auth/session'
import SharePracticeButton from '@/components/SharePracticeButton'
import { currentSearch, trackAggregateEvent, withAttribution } from '@/lib/attribution'

// Tailwind needs literal class names, so map accents explicitly.
// 2026-09-02（規格 v4.0-B §1.3）：原本 16 隻高飽和 Tailwind 色收斂成六個
// 莫蘭迪家族。色值定義喺 globals.css --color-subj-*，跟主題走。
// 用途只係 hover 色彩編碼，唔載字，所以門檻係 3:1（圖形／UI 邊界）。
const accentRing: Record<string, string> = {
  sage: 'hover:border-subj-sage/50 hover:bg-subj-sage/5',
  moss: 'hover:border-subj-moss/50 hover:bg-subj-moss/5',
  mist: 'hover:border-subj-mist/50 hover:bg-subj-mist/5',
  clay: 'hover:border-subj-clay/50 hover:bg-subj-clay/5',
  rose: 'hover:border-subj-rose/50 hover:bg-subj-rose/5',
  stone: 'hover:border-subj-stone/50 hover:bg-subj-stone/5',
}

export default function SubjectsView() {
  const { t, locale } = useLocale()
  const tl = t.subjectsList
  const counts = useLiveBankCounts()
  const activeCount = counts === null ? null : subjects.filter((s) => (subjectInventory(counts, s.id)?.total ?? 0) > 0).length
  const written = counts === null ? [] : subjects.filter((s) => (subjectInventory(counts, s.id)?.total ?? 0) > 0).map((s) => subjectInventory(counts, s.id)!.written)
  const writtenMin = written.length ? Math.min(...written) : 0
  const writtenMax = written.length ? Math.max(...written) : 0
  const name = (s: SubjectMeta) => (locale === 'en' ? s.nameEn : s.name)
  const desc = (s: SubjectMeta) => (locale === 'en' ? s.descriptionEn : s.description)
  const en = locale === 'en'

  // 最近練過的科目（UX 循環 LOOP 16）：只讀本機現有的練習紀錄，掛載後才讀，避免 SSR 不一致。
  const [recent, setRecent] = useState<SubjectMeta[]>([])
  // 科目卡個人化（六項大改⑥）：只用本機真實紀錄（登入同步後同樣喺本機）。
  // 冇紀錄嘅科目唔顯示任何數字，卡上描述本身就係代表課題。
  const [personal, setPersonal] = useState<Record<string, { done: number; recentTopic: string }>>({})
  const { status: authStatus } = useAuthSession()
  const [guestUsed, setGuestUsed] = useState(false)
  const [search, setSearch] = useState('')
  useEffect(() => { setSearch(currentSearch()) }, [])
  useEffect(() => { setGuestUsed(hasUsedGuestFreeSession()) }, [])
  // 聚合量度：訪客用完免費節橫額出現／揀次要連結，只計類別。
  const guestBannerViewedRef = useRef(false)
  useEffect(() => {
    if (guestBannerViewedRef.current) return
    if (!(isAuthUiEnabled() && authStatus === 'unauthenticated' && guestUsed)) return
    guestBannerViewedRef.current = true
    trackAggregateEvent('signup_prompt_view', { placement: 'subjects_guest_banner' })
  }, [authStatus, guestUsed])
  // 題數載入中同載入失敗喺 useLiveBankCounts 都係 counts === null（失敗會
  // 自動重試，唔清走舊數）。等太耐就講明未能確認，唔好扮仲載入緊；
  // 期間卡上入口只去科目頁，唔出「開始 N 題」假入口（見 SubjectCard）。
  const [countsSlow, setCountsSlow] = useState(false)
  useEffect(() => {
    if (counts !== null) { setCountsSlow(false); return }
    const timer = window.setTimeout(() => setCountsSlow(true), 8_000)
    return () => window.clearTimeout(timer)
  }, [counts])
  useEffect(() => {
    const live = (id: string) => counts !== null && (subjectInventory(counts, id)?.total ?? 0) > 0
    const attempts = loadAttempts()
    setRecent(recentSubjectIds(attempts, live).map((id) => subjects.find((s) => s.id === id)!))
    const map: Record<string, { done: number; recentTopic: string }> = {}
    for (const e of getTopicStats()) {
      const cur = map[e.subjectId] ?? { done: 0, recentTopic: '' }
      cur.done += e.total
      map[e.subjectId] = cur
    }
    // 最近課題：最近一節入面做得最多嗰個課題標籤（topicStats 有顯示名）
    const labelByKey = new Map(getTopicStats().map((e) => [`${e.subjectId}::${e.topic}`, e]))
    for (const a of [...attempts].sort((x, y) => y.timestamp - x.timestamp)) {
      const cur = map[a.subjectId]
      if (!cur || cur.recentTopic) continue
      const top = [...(a.topicResults ?? [])].sort((x, y) => y.total - x.total)[0]
      const entry = top ? labelByKey.get(`${a.subjectId}::${top.topic}`) : undefined
      if (entry) cur.recentTopic = topicLabel(entry, locale === 'en')
    }
    setPersonal(map)
  }, [counts, locale])

  // Search / category / sort — over the single free, open subject grid.
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | 'core' | 'extended' | 'elective'>('all')
  // 記住搜尋同分類，入科目頁再返嚟唔使重新搵（P0 25科尋找）
  useEffect(() => {
    try {
      const q = sessionStorage.getItem('subjects-query'); if (q) setQuery(q)
      const c = sessionStorage.getItem('subjects-category')
      if (c === 'core' || c === 'extended' || c === 'elective') setCategory(c)
    } catch {}
  }, [])
  useEffect(() => {
    try { sessionStorage.setItem('subjects-query', query); sessionStorage.setItem('subjects-category', category) } catch {}
  }, [query, category])
 const [sort, setSort] = useState<'default' | 'az' | 'live'>('default')
  const [filterOpen, setFilterOpen] = useState(false)

  // 2026-07-31：由「精確 includes」改為錯字容忍比對（藍圖功能 09 的前端版）。
  //
  // 原本打錯一個字就會得出「搵唔到符合嘅科目」—— 讀寫障礙學生往往因此以為
  // 平台冇呢一科而放棄。現時「數學」打成「數学」、「economics」打漏一個字母
  // 一樣搵得到。實作見 lib/fuzzy.ts（純函數、11 個測試覆蓋、零依賴）。
  //
  // 2026-09-30（UX 循環 LOOP 9）：加入學生常用簡稱（通識、電腦、家政、TL、Chem…），並在
  // 預設排序下按相關度排列，完全吻合簡稱的科目排第一。實測及別名表見 lib/subjectSearch.ts。
  const q = query.trim()
  const inCategory = (s: SubjectMeta) => category === 'all' || s.category === category
  const matched = searchSubjects(subjects, q).filter(inCategory)
  const sortGroup = (group: SubjectMeta[]) => {
    if (sort === 'az') return [...group].sort((a, b) => name(a).localeCompare(name(b)))
    if (sort === 'live' && counts !== null) return [...group].sort((a, b) => Number((subjectInventory(counts, b.id)?.total ?? 0) > 0) - Number((subjectInventory(counts, a.id)?.total ?? 0) > 0))
    return group
  }
  const totalMatched = matched.length
  // 真課題搜尋：打課題名（二次函數、圓方程…）直接出課題結果，唔使先入科目頁再搵。
  const topicHits = q ? searchTopics(q) : []

  const SubjectCard = ({ s, index }: { s: SubjectMeta; index: number }) => {
    // All availability, count labels and session sizes follow the shared live snapshot.
    const inventory = subjectInventory(counts, s.id)
    const size = inventory === null ? null : Math.min(SESSION_SIZE, inventory.mc)
    // 開始掣嘅文字同去向用同一個 inventory（subjectInventory(counts)，
    // 即 live counts 嘅 mc／written 欄，同卡上題數同一資料源），唔寫死
    // 科目名：任何科目 MC 跌到 0 都自動跟住變，唔會出「開始 10 題」假入口。
    //  - mc > 0：開始 min(SESSION_SIZE, mc) 題，去 MC 練習。
    //  - mc === 0、written > 0：講明暫無選擇題、只有書寫自評；去向經
    //    livePracticePath 加 &mode=long，真去書寫自評流程（PracticeGate
    //    嘅 long runner）。唔可以去無 mode 嘅 /practice：嗰度係 MC 池，
    //    0 MC 科目會空池出錯，唔會自動轉書寫。
    //  - inventory === null（載入中／未能確認）：唔知有冇 MC，唔出開始掣，
    //    只去科目頁，唔誤隱藏成科、亦唔出假入口；題數到咗先換返真入口。
    //  - 完全 0 題：行 ComingSoonCard；呢度保留防禦分支，唔出連結。
    const startLabel = inventory === null
      ? (en ? 'View subject' : '查看科目')
      : inventory.mc > 0
        ? (en ? `Start ${size} questions` : `開始 ${size} 題`)
        : inventory.written > 0
          ? (en ? 'Start written self-assessment (no MC yet)' : '開始書寫自評（暫無選擇題）')
          : (en ? 'No published questions yet' : '暫未有已公開題目')
    const startHref = inventory === null
      ? `/subjects/${s.id}`
      : inventory.total === 0
        ? null
        : livePracticePath(s.id, null, counts)
    // 逐卡缺口句：25 科每卡都有，中英雙版，來源見 lib/notPractisedHere
    // subjectGapSentence（卷別結構數據＋同一 inventory）。載入中都出，
    // 只係唔講 MC／書寫數，唔用全頁通用聲明扮逐卡。
    const gapSentence = subjectGapSentence(s.id, en, inventory)
    // 2026-09-30（UX 循環 LOOP 5）：卡的底部原本寫「開始練習」，但整張卡只連去科目頁，
    // 學生要在科目頁再撳一次「立即開始」。現在分成兩個連結：
    //   ① 科目名稱 —— 延伸覆蓋整張卡（after:inset-0），去科目頁，行為與以前相同；
    //   ② 「開始 10 題」—— 疊在最上層，直接開始一節（與首頁快速開始同一條 URL）。
    // 不可把 ② 放在 ① 之內：連結不能巢狀，讀屏亦會讀成一條。
    return (
      <div className={`group relative flex flex-row overflow-hidden bg-surface-raised border border-line rounded-2xl transition-[border-color,background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)] ${accentRing[s.accent] ?? ''}`}>
        {/* 插圖滿寬：卡本身唔加 padding，圖 wrapper 直接 w-full 貼邊，
            唔再用 -mx-5 + calc(100%+2.5rem) 抵銷 padding（真機右邊留白邊）。
            載入前佔位係漸變底＋科目標記，唔係一撻米色空白；
            首屏幾張 eager/high，其餘 lazy/low，唔好 25 張圖爭頻寬
            令快速捲動時成排空白佔位。 */}
        <div aria-hidden className="relative aspect-[343/920] w-[32%] shrink-0 self-start overflow-hidden bg-surface-sunken">
          <span className="absolute inset-0 flex items-center justify-center opacity-40">
            <SubjectMark subject={s} size="lg" />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/illustrations/subjects/${s.id}.svg`} alt="" width={343} height={920} loading={index < 6 ? 'eager' : 'lazy'} fetchPriority={index < 3 ? 'high' : 'low'} decoding="async" className="absolute inset-0 h-full w-full object-contain" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
 <h2 className="text-lg font-semibold mb-1 text-ink tracking-tight sm:text-xl">
 <Link
            href={`/subjects/${s.id}`}
            className="inline-flex min-h-11 items-center after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {name(s)}
          </Link>
 </h2>
 <div className="text-xs text-ink-muted mb-2 leading-relaxed line-clamp-2 sm:line-clamp-none">{desc(s)}</div>
        {personal[s.id] && personal[s.id].done > 0 && (
          <p className="mb-2 text-xs text-brand" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {en
              ? `You have done ${personal[s.id].done} questions${personal[s.id].recentTopic ? ` · most recent topic: ${personal[s.id].recentTopic}` : ''}`
              : `你做過 ${personal[s.id].done} 題${personal[s.id].recentTopic ? ` · 最近課題：${personal[s.id].recentTopic}` : ''}`}
          </p>
        )}
        {/* 2026-09-30（改進循環 2）：唔逐項口試／實作；數字跟即時公開題庫。 */}
        {inventory !== null ? (
        <div className="text-xs text-ink-muted mb-3 tabular-nums">
          {en
            ? `${formatCount(inventory!.total)} questions · ${formatCount(inventory!.mc)} MC marked instantly · ${formatCount(inventory!.written)} written self-assessed. ${gapSentence}`
            : `共 ${formatCount(inventory!.total)} 題 · 即時批改 MC ${formatCount(inventory!.mc)} 條 · 自評書寫 ${formatCount(inventory!.written)} 條。${gapSentence}`}
        </div>
        ) : (
        <div className="mb-3">
          <p className="text-xs text-ink-muted leading-relaxed">{gapSentence}</p>
        </div>
        )}
 <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
 {startHref !== null ? (
          <Link
            href={withAttribution(startHref, search)}
            onClick={() => trackAggregateEvent('practice_start_click', { placement: 'subjects_card', subject: s.id })}
            aria-label={en ? `${s.nameEn}: ${startLabel}` : `${s.name}：${startLabel}`}
            className="btn-secondary relative z-10 text-sm"
          >
            {startLabel} <ArrowRight size={14} aria-hidden />
          </Link>
          ) : (
          <span aria-disabled="true" className="btn-secondary relative z-10 text-sm opacity-60">
            {startLabel}
          </span>
          )}
 <Link
            href={`/subjects/${s.id}`}
            aria-label={en ? `${s.nameEn}: topics and papers` : `${s.name}：課題及卷別`}
            className="relative z-10 inline-flex min-h-11 items-center px-1 text-xs font-medium text-ink-soft transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {en ? 'Topics & papers ›' : '課題及卷別 ›'}
          </Link>
 </div>
        </div>
 </div>
    )
  }

  // Nielsen H1／H5／H9：未上線科唔似可撳卡片——清楚標「未開放」、無連結、無 CTA。
  const ComingSoonCard = ({ s }: { s: SubjectMeta }) => (
 <div
      className="relative flex flex-row gap-4 bg-surface border border-dashed border-line rounded-xl p-4 opacity-90 sm:p-5"
    >
 <div className="absolute top-4 right-4">
 <span className="inline-flex items-center gap-1 text-xs text-ink-muted bg-surface-sunken px-2 py-0.5 rounded-md">
 <Lock size={10} aria-hidden /> {en ? 'No published questions yet' : '暫未有已公開題目'}
        </span>
 </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/illustrations/subjects/${s.id}.svg`} alt="" aria-hidden width={343} height={920} loading="lazy" fetchPriority="low" decoding="async" className="aspect-[343/920] w-[32%] shrink-0 self-start rounded-lg bg-surface-sunken object-contain opacity-60" />
        <div className="min-w-0 flex-1">
 <Link href={`/subjects/${s.id}`} className="inline-flex min-h-11 items-center font-medium mb-1 text-ink-muted hover:text-accent">{name(s)}</Link>
 <div className="text-xs text-ink-muted leading-relaxed">{desc(s)}</div>
 <p className="mt-3 text-xs text-ink-muted">
        {s.status === 'coming-soon'
          ? en
            ? 'This subject is not open for practice yet. You can still read its subject page; opening will be announced here.'
            : '呢科暫未開放練習，仍可閱讀科目頁；開放後會喺呢度公佈。'
          : en
            ? 'The live published inventory is empty for this subject. You can still read its subject page.'
            : '即時公開題庫中呢科暫未有題目，仍可閱讀科目頁。'}
      </p>
      {/* 0 題／未開放都係 25 卡之一，缺口句照出（卷別＋本站唔包乜），
          唔可以因為冇題就冇句。題數未知時傳 null，唔講 MC／書寫數。 */}
      <p className="mt-2 text-xs text-ink-muted leading-relaxed">
        {subjectGapSentence(s.id, en, subjectInventory(counts, s.id))}
      </p>
        </div>
 </div>
 )

 return (
 <div className="min-h-screen px-4 pt-4 pb-12 bg-surface text-ink-soft">
 <div className="max-w-5xl mx-auto">
        {/* Header —— 麵包屑只留 page.tsx 嘅 PageBreadcrumb 一組
            （連 BreadcrumbList JSON-LD），呢度唔再重複一組。 */}
        <div className="mb-6">
 <h1 className="text-3xl sm:text-4xl font-medium mb-3 text-ink">{tl.title}</h1>
          {/* 手機用 text-sm：英文介紹比中文長一行，回訪學生多了「最近練過」一行時，
              第一張卡的「開始 10 題」會落到左下無障礙掣之下（375×812 實測 y=700–748）。 */}
          <p className="text-ink-muted text-sm sm:text-lg max-w-2xl">
            {tl.introA}
            {counts === null && (
              <span role="status">
                {countsSlow
                  ? en
                    ? 'Question counts could not be confirmed yet and will retry automatically; subject links below go to each subject page meanwhile. '
                    : '題數暫時未能確認，會自動重試；下面入口先去各科科目頁。'
                  : ''}
              </span>
            )}
            {activeCount !== null && <span className="text-accent">{activeCount}{tl.introLiveA}</span>}
            {writtenMax > 0 && <>{tl.introWrittenA}{writtenMin}{tl.introWrittenB}{writtenMax}{tl.introWrittenC}</>}
            {tl.introB}
          </p>
          {counts !== null && (<details className="mt-2"><summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-ink-muted">{en ? "Question bank details" : "題庫資料"}</summary><BankCountScope counts={counts} /></details>)}
          <p className="mt-4 text-sm font-medium leading-relaxed text-ink">
            <Link href={withAttribution('/paper-warrior', search)} prefetch={false} onClick={() => trackAggregateEvent('print_entry_click', { placement: 'subjects_header' })} className="font-semibold text-accent underline underline-offset-2">
              {en ? 'Prefer pen and paper? Sign in for 1 free trial printable paper.' : '想用紙筆做？登入後有 1 份列印練習卷免費試。'}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <SharePracticeButton en={en} />
            <Link href={withAttribution('/paper-warrior', search)} className="btn-secondary pressable min-h-12 text-sm font-semibold">
              {en ? 'Invite a friend: 5 papers each' : '推薦朋友：雙方各送 5 份卷'}
            </Link>
            <Link href="/notes" className="btn-secondary pressable min-h-12 text-sm font-semibold">
              {en ? 'Free subject notes' : '免費學科筆記'}
            </Link>
          </div>
 </div>

        {/* 2026-09-05：「內容生產進度」進度條喺呢度剷走。
            佢一直顯示 25 / 25，即係一條永遠滿格嘅進度條 —— 25 科全部有題目，
            冇嘢仲喺度「生產緊」。真正未齊嘅係【個別課題】同【書寫題】，
            而嗰兩樣喺呢條科目層級嘅進度條上面永遠見唔到。
            一個永遠滿格嘅指標唔係報平安，係量錯咗嘢。
            覆蓋率而家逐科顯示（見 ActiveCard），跟實數行。 */}

        {isAuthUiEnabled() && authStatus === 'unauthenticated' && guestUsed && (
          <div className="mb-5 rounded-2xl border border-gold/30 bg-surface-raised p-4 text-sm leading-relaxed text-ink-muted" role="status">
            <p className="font-medium text-ink">
              {en ? 'Today’s free set is done — sign in for unlimited practice, or come back tomorrow' : '今日免費嗰節做完喇，登入後無限練習，或者明日再嚟'}
            </p>
            <p className="mt-1">
              {en
                ? 'Visitors get one free set every day (resets 4am Hong Kong time). Signing in never starts a charge. You can still read subject notes and see this session’s result without signing in.'
                : '訪客每日有一節免費練習（香港時間凌晨 4 點重置）。登入唔會自動收費。唔登入都可以睇學科筆記同今節結果。'}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
              <Link href="/sign-in" className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">
                {en ? 'Sign in for free' : '免費登入'}
              </Link>
              <Link href="/result" onClick={() => trackAggregateEvent('signup_prompt_dismiss', { placement: 'subjects_guest_banner', secondary_action: 'result' })} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">
                {en ? 'See this session’s result' : '睇返今節結果'}
              </Link>
              <Link href="/notes" onClick={() => trackAggregateEvent('signup_prompt_dismiss', { placement: 'subjects_guest_banner', secondary_action: 'notes' })} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">
                {en ? 'Read subject notes' : '睇學科筆記'}
              </Link>
            </div>
          </div>
        )}

        {/* 最近練過：回訪學生毋須搜尋或捲動，直接再開一節。初次訪客沒有紀錄，這一行不出現。 */}
        {recent.length > 0 && (
 <section aria-labelledby="recent-subjects" className="mb-5">
            {/* 標題只給讀屏；可見的「最近練過」與科目放同一行。375×812 實測，標題獨佔一行時，
                第一張卡的「開始 10 題」會被推到左下無障礙掣之下。 */}
            <h2 id="recent-subjects" className="sr-only">
              {en ? 'Recently, step by step' : '最近一步一步練過'}
            </h2>
 <ul className="flex flex-wrap items-center gap-2">
 <li aria-hidden className="text-sm text-ink-muted">{en ? 'Recent' : '最近練過'}</li>
              {recent.map((s) => (
 <li key={s.id}>
 <Link
                    href={counts === null || (subjectInventory(counts, s.id)?.total ?? 0) === 0 ? `/subjects/${s.id}` : livePracticePath(s.id, null, counts)}
                    onClick={() => { if (counts !== null && (subjectInventory(counts, s.id)?.total ?? 0) > 0) trackAggregateEvent('practice_start_click', { placement: 'subjects_recent', subject: s.id }) }}
                    aria-label={(() => {
                      const inv = subjectInventory(counts, s.id)
                      if (inv === null) return en ? `${s.nameEn}: view subject` : `${s.name}：查看科目`
                      if (inv.mc === 0 && inv.written > 0) return en ? `${s.nameEn}: start written self-assessment (no MC yet)` : `${s.name}：開始書寫自評（暫無選擇題）`
                      return en ? `${s.nameEn}: open practice` : `${s.name}：開啟練習`
                    })()}
                    className="inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-accent/40 bg-surface-raised px-3 text-sm font-medium text-ink transition-colors hover:border-accent"
                  >
                    <SubjectMark subject={s} size="sm" />
                    {en ? s.shortEn : s.short}
                  </Link>
 </li>
 ))}
 </ul>
 </section>
        )}

        {/* Controls: search + sort —— sticky 喺頂欄（h-16）之下，
            捲到第 20 科都唔使碌返上頂先搜尋／轉組。 */}
        <div className="sticky top-16 z-20 -mx-4 bg-surface px-4 pb-1 pt-2">
        <div className="flex gap-3 mb-3">
 <div className="relative flex-1">
 <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
 <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') setQuery('') }}
              type="search"
              aria-label={en ? 'Search subjects or topics, e.g. Chem, quadratic equations' : '搜尋科目或課題，例如：數學、二次函數、Chem'}
              placeholder={en ? 'Search subjects or topics…' : '搜尋科目或課題…'}
              className="w-full min-h-12 bg-surface-raised border border-line-strong rounded-xl pl-9 pr-12 py-2.5 text-base text-ink-soft placeholder-ink-muted focus:border-accent/50 focus:outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={en ? 'Clear search' : '清除搜尋'} className="absolute right-1 top-1/2 grid min-h-11 min-w-11 -translate-y-1/2 place-items-center rounded-lg text-lg text-ink-muted">×</button>
            )}
 </div>
 {/* P2 次要流程 bottom sheet：手機篩選由底部出，近拇指；桌面維持 chips＋排序。 */}
 <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={filterOpen}
            className="btn-secondary shrink-0 text-sm sm:hidden"
          >
            <SlidersHorizontal size={16} aria-hidden />
            {en ? 'Filter' : '篩選'}
            {(category !== 'all' || sort !== 'default') && (
              <span className="ds-badge ds-badge-info">{en ? 'On' : '已選'}</span>
            )}
          </button>
 <select
            aria-label={en ? 'Sort subjects' : '科目排序'}
            value={sort}
            onChange={(e) => setSort(e.target.value as 'default' | 'az' | 'live')}
 className="hidden min-h-12 bg-surface-raised border border-line-strong rounded-xl px-3 py-2.5 text-base text-ink-soft focus:border-accent/50 focus:outline-none sm:block"
 >
 <option value="default">{en ? 'Default order' : '預設排序'}</option>
 <option value="az">{en ? 'Name A–Z' : '名稱 A–Z'}</option>
 <option value="live">{en ? 'Live first' : '已上線優先'}</option>
 </select>
 </div>

        <p role="status" aria-live="polite" className="mb-3 text-sm text-ink-muted">{en ? `${totalMatched} subjects shown${q ? ` · ${topicHits.length} topics matched` : ''}` : `顯示 ${totalMatched} 科${q ? ` · 搵到 ${topicHits.length} 個課題` : ''}`}</p>
        {/* Category chips */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {([
            ['all', en ? 'All' : '全部'],
            ['core', en ? 'Core' : '核心'],
            ['extended', en ? 'Extended (M1·M2)' : '延伸 M1·M2'],
            ['elective', en ? 'Elective' : '選修'],
          ] as const).map(([val, label]) => (
 <button
              key={val}
              type="button"
              onClick={() => setCategory(val)}
              aria-pressed={category === val}
              className={`inline-flex min-h-11 shrink-0 items-center text-xs px-3 rounded-[10px] border transition-colors ${
 category === val
 ? 'bg-[var(--btn-primary)] text-[var(--color-on-accent)] border-[var(--btn-primary)] font-bold'
 : 'bg-surface-raised text-ink-muted border-line-strong hover:text-accent'
 }`}
            >
              {label}
            </button>
 ))}
 </div>
        </div>

        <BottomSheet
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          title={en ? 'Filter subjects' : '篩選科目'}
          closeLabel={en ? 'Close filters' : '關閉篩選'}
        >
          <p className="mb-2 text-sm font-semibold text-ink">{en ? 'Category' : '組別'}</p>
          <div className="mb-5 flex flex-wrap gap-2">
            {([
              ['all', en ? 'All' : '全部'],
              ['core', en ? 'Core' : '核心'],
              ['extended', en ? 'Extended (M1·M2)' : '延伸 M1·M2'],
              ['elective', en ? 'Elective' : '選修'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCategory(val)}
                aria-pressed={category === val}
                className={`inline-flex min-h-12 items-center rounded-[10px] border px-4 text-sm transition-colors ${
                  category === val
                    ? 'border-[var(--btn-primary)] bg-[var(--btn-primary)] font-bold text-[var(--color-on-accent)]'
                    : 'border-line-strong bg-surface-raised text-ink-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="subjects-sort-sheet">
            {en ? 'Sort' : '排序'}
          </label>
          <select
            id="subjects-sort-sheet"
            value={sort}
            onChange={(e) => setSort(e.target.value as 'default' | 'az' | 'live')}
            className="mb-5 min-h-12 w-full rounded-xl border border-line-strong bg-surface-raised px-3 py-2.5 text-base text-ink-soft"
          >
            <option value="default">{en ? 'Default order' : '預設排序'}</option>
            <option value="az">{en ? 'Name A–Z' : '名稱 A–Z'}</option>
            <option value="live">{en ? 'Live first' : '已上線優先'}</option>
          </select>
          <div className="question-cta-row">
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={() => { setQuery(''); setCategory('all'); setSort('default') }}
            >
              {en ? 'Clear filters' : '清除篩選'}
            </button>
            <button type="button" className="btn-primary flex-1" onClick={() => setFilterOpen(false)}>
              {en ? `Show ${totalMatched} subjects` : `顯示 ${totalMatched} 科`}
            </button>
          </div>
        </BottomSheet>

        {/* 課題結果：題數跟即時 counts，分即時批改／自評；未有題就講明去科目頁。 */}
        {q && topicHits.length > 0 && (
          <section aria-labelledby="topic-results" className="mb-6">
            <h2 id="topic-results" className="mb-2 text-base font-semibold text-ink">
              {en ? 'Topics' : '課題'}
            </h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {topicHits.map((hit, hitIndex) => {
                const inv = topicInventory(counts, hit.subjectId, hit.topic.id)
                const has = inv !== null && inv.total > 0
                return (
                  <li key={`${hit.subjectId}:${hit.topic.id}`}>
                    <Link
                      href={withAttribution(has ? livePracticePath(hit.subjectId, hit.topic.id, counts) : `/subjects/${hit.subjectId}`, search)}
                      onClick={() => { if (has) trackAggregateEvent('practice_start_click', { placement: 'subjects_topic', subject: hit.subjectId }) }}
                      className={`flex min-h-14 flex-col justify-center rounded-xl border bg-surface-raised px-4 py-2 transition-colors hover:border-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${hitIndex === 0 ? 'border-accent/60' : 'border-line'}`}
                    >
                      <span className="text-sm font-medium text-ink">
                        {en ? hit.topic.en : hit.topic.zh}
                        {/* Von Restorff：最吻合嗰個先有標記，掃一眼知撳邊個。 */}
                        {hitIndex === 0 && (
                          <span className="ml-2 rounded-full bg-accent-strong px-2 py-0.5 text-[11px] font-semibold text-on-accent">
                            {en ? 'Best match' : '最吻合'}
                          </span>
                        )}
                        <span className="ml-2 text-xs font-normal text-ink-muted">{en ? hit.subjectEn : hit.subjectZh}</span>
                      </span>
                      {inv !== null && (<span className="text-xs tabular-nums text-ink-muted">
                        {has
                            ? en
                              ? `${formatCount(inv.total)} questions · ${formatCount(inv.mc)} marked instantly · ${formatCount(inv.written)} self-assessed`
                              : `${formatCount(inv.total)} 題 · 即時批改 ${formatCount(inv.mc)} · 自評書寫 ${formatCount(inv.written)}`
                            : en ? 'No published questions yet — view subject' : '暫未有已公開題目，去科目頁睇'}
                      </span>)}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {/* No results */}
        {totalMatched === 0 && topicHits.length === 0 && (
          <div className="text-center py-16 text-ink-muted">
            <div className="mb-3 flex justify-center text-accent">
              <Illustration name="empty-state" width={144} height={112} className="text-accent" />
            </div>
            <p className="mb-4">{en ? 'No subjects or topics match your search. No problem. Clear the search and choose one subject to begin together.' : '搵唔到符合嘅科目或課題。冇問題，清走搜尋，揀一科，我哋一齊開始。'}</p>
 <button
              type="button"
              onClick={() => { setQuery(''); setCategory('all') }}
              className="btn-secondary text-sm"
            >
              {en ? 'Clear filters' : '清除篩選'}
            </button>
 </div>
        )}

        {/* One flat grid — basic features free, no ads; guest set then sign-in (see intro). */}
        {(() => {
          // SubjectCard/ComingSoonCard 係 render 內定義嘅函數：直接呼叫回傳 JSX，
          // React 就地 diff，圖片唔會因 remount 重載。
          const renderCard = (s: SubjectMeta, index: number) => (
            <div key={s.id} className="contents">
              {s.status !== 'coming-soon' && (counts === null || (subjectInventory(counts, s.id)?.total ?? 0) > 0)
                ? SubjectCard({ s, index })
                : ComingSoonCard({ s })}
            </div>
          )
          const grid = (list: SubjectMeta[], offset = 0) => (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy={counts === null}>
              {list.map((s, i) => renderCard(s, offset + i))}
            </div>
          )
          // 預設瀏覽（冇搜尋、全部、預設排序）按核心／延伸／選修分組，
          // 25 科唔使逐張數；搜尋或篩選時維持相關度／選擇次序，唔分組。
          if (q || category !== 'all' || sort !== 'default') return grid(sortGroup(matched))
          const coreOrder = ['chinese', 'english', 'math', 'csd']
          const extOrder = ['m1', 'm2']
          const byOrder = (order: string[]) => (a: SubjectMeta, b: SubjectMeta) => order.indexOf(a.id) - order.indexOf(b.id)
          const groups = [
            { key: 'core', label: en ? 'Core subjects' : '核心科目', list: matched.filter((s) => s.category === 'core').sort(byOrder(coreOrder)) },
            { key: 'extended', label: en ? 'Extended modules (M1 · M2)' : '延伸單元 M1 · M2', list: matched.filter((s) => s.category === 'extended').sort(byOrder(extOrder)) },
            { key: 'elective', label: en ? 'Elective subjects' : '選修科目', list: matched.filter((s) => s.category === 'elective') },
          ]
          let offset = 0
          return groups.map((g) => {
            const start = offset
            offset += g.list.length
            return (
              <section key={g.key} aria-labelledby={`subjects-group-${g.key}`} className="mb-8 last:mb-0">
                <h2 id={`subjects-group-${g.key}`} className="mb-3 flex items-baseline gap-2 text-lg font-semibold text-ink">
                  {g.label}
                  <span className="text-sm font-normal tabular-nums text-ink-muted">
                    {en ? `${g.list.length} subjects` : `${g.list.length} 科`}
                  </span>
                </h2>
                {grid(g.list, start)}
              </section>
            )
          })
        })()}

        {/* 紙筆戰士 2026-08-21 由頂部導覽降級落嚟。佢係一種【練習模式】
            （生成可打印 A4 卷），結構上屬於呢個 hub，唔係「進度」「收藏」嘅同級物。
            降級唔等於收埋 —— 呢度同 Footer 練習欄各有一個入口。
            2026-09-30（UX 循環 LOOP 5）：由標題下方移到科目列表之後，令手機首屏先見到科目。 */}
        <Link
          href="/paper-warrior"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-4 text-sm text-ink-soft transition-colors hover:border-accent/40 hover:text-accent"
        >
 <Printer size={15} aria-hidden />
          {t.nav.paper}
          {en ? ' (A4, pen and paper)' : '（A4，用紙筆做）'}
        </Link>

        {/* Footer note */}
        <div className="mt-16 bg-surface-sunken border border-line rounded-2xl p-6 text-center">
 <p className="text-ink-soft mb-2">{tl.footerTitle}</p>
 <p className="text-sm text-ink-muted mb-4">
            {tl.footerBody}
          </p>
 <a
            href="mailto:dselevelup@gmail.com"
            className="inline-flex min-h-11 items-center gap-2 text-sm bg-surface-raised hover:bg-surface-sunken border border-line-strong text-ink-soft px-4 py-2 rounded-xl transition-all"
          >
            {tl.footerBtn}
          </a>
 </div>
 </div>
 </div>
  )
}
