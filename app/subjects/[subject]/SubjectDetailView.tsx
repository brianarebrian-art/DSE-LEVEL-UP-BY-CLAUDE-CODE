'use client'

import Link from 'next/link'
import { ChevronDown, PenLine, BookOpenCheck, FileText, Search, Sparkles } from 'lucide-react'
import { getActiveSubjects, type SubjectMeta } from '@/data/subjects'
import { useMemo } from 'react'
import { useLiveBankCounts } from '@/lib/counts/useLiveBankCounts'
import { formatCount } from '@/lib/formatCount'
import { inventoryTopics, subjectInventory, type TopicLabel } from '../liveInventory'
import { useLocale } from '@/lib/i18n'
import { SESSION_SIZE, sessionMinutes } from '@/lib/entitlements'
import ElectiveSelector from '@/components/ElectiveSelector'
import ExternalLinkGate from '@/components/ExternalLinkGate'
import SubjectProgressPanel, { evidenceLine, useSubjectTopicTally } from '@/components/SubjectProgressPanel'
import { topicEvidence } from '@/lib/topicEvidence'
import { isMCExamFormat, PAPER_STRUCTURE, QUESTION_KIND_LABELS } from '@/data/dse-paper-formats'
import { notPractisedSentence } from '@/lib/notPractisedHere'
import { subjectGeneralFaq } from '../seoCopy'
import { isChineseOnlyPaperSubject, isEnglishPaperSubject } from '@/lib/localePreference'
import { BANK_UPDATED_AT } from '@/data/questions/bank-dates.generated'
import SetTextPracticeSection from './SetTextPracticeSection'
import { trackAggregateEvent } from '@/lib/attribution'

export default function SubjectDetailView({ meta, topicLabels }: { meta: SubjectMeta; topicLabels: TopicLabel[] }) {
  const counts = useLiveBankCounts()
  const inventory = subjectInventory(counts, meta.id)
  const topics = useMemo(() => inventoryTopics(topicLabels, counts, meta.id) ?? [], [topicLabels, counts, meta.id])
  const writtenCount = inventory?.written ?? null
  const typeCounts = inventory === null ? null : { mc: inventory.mc, text: inventory.text, long: inventory.long }
  const { t, locale } = useLocale()
  const sd = t.subjectDetail
  const en = locale === 'en'

  // 「涵蓋全部 N 大課題」要數【真係有題】嘅課題，唔可以數已註冊課題數。
  // 2026-08-27：中文科註冊 18 個課題，但命題寫作（記敘抒情／描寫／綜合）
  // 同實用寫作四個係空嘅 —— 下面啲 chip 本來就已經隔走佢哋（mcCount > 0），
  // 於是頁面一邊寫住「涵蓋全部 18 大課題」，一邊只顯示 14 個入口。
  // 數字由實際有題嘅課題計出，往後補題或加課題都唔使記得返嚟改。
  // 涵蓋課題數計全部有題課題（連純書寫課題，例如中文命題／實用寫作），唔好只計 MC。
  const coveredTopics = topics.filter((t) => t.count > 0).length
  const name = en ? meta.nameEn : meta.name
  const short = en ? meta.shortEn : meta.short
  const description = en ? meta.descriptionEn : meta.description
  // 本科逐課題的本機統計（LOOP 32）。hook 必須在任何提早 return 之前呼叫。
  const tally = useSubjectTopicTally(meta.id)

  // ⚠️ 2026-09-09 修正。原本寫 `const totalMarks = questionsCount` ——
  // questionsCount 係【成個科目題庫】嘅題數，唔係一節嘅題數。
  // 實測化學版出過「⏱ 約 1503 分鐘 · 🎯 1002 分滿分」：即係話個卡叫學生
  // 預留 25 個鐘去做一份實際上得 20 題嘅卷。兩個數都係量緊錯嘅嘢。
  //
  // 呢張卡描述嘅係【撳落去會開始嗰一節練習】，所以兩個數都要跟 SESSION_SIZE。
  // 每題 1 分，所以滿分 = 一節題數。
  const comingSoon = meta.status === 'coming-soon'
  const examHasMC = isMCExamFormat(meta.id)
  // Founders' reply 22a (audit #10): say which exam parts this site cannot practise.
  const notPractised = notPractisedSentence(meta.id, en)
  const faq = comingSoon || inventory === null ? subjectGeneralFaq(en) : [{ q: en ? `How many ${name} practice questions are there?` : `${name}有幾多條練習題？`, a: en ? `The live published bank has ${inventory.total} questions: ${inventory.mc} multiple-choice marked instantly and ${inventory.written} written self-assessed against a reference answer (never machine-marked). Session size is limited by the available questions.` : `即時公開題庫現有 ${inventory.total} 題：即時批改選擇題 ${inventory.mc} 條同自評書寫題 ${inventory.written} 條（對照參考答案自評，機器永不批改）。每節題數不會超過可用題目。` }, ...subjectGeneralFaq(en)]
  const structure = PAPER_STRUCTURE[meta.id]
  // 2026-09-29：此卡開始的是選擇題練習，所以只計選擇題。原本用全科總數（連書寫題），
  // 令數學科頁寫 1,624 題而科目總覽寫 1,594 條 MC，兩頁數字對不上。
  const sessionQuestions = typeCounts === null ? null : Math.min(SESSION_SIZE, typeCounts.mc)
  const totalMarks = sessionQuestions
  // 每題約 1.5 分鐘，與首頁快速開始同一來源（lib/entitlements.ts 的 sessionMinutes）。
  const estimatedMinutes = sessionQuestions === null ? null : sessionMinutes(sessionQuestions)
  const activeShortNames = getActiveSubjects()
    .filter((s) => counts !== null && (subjectInventory(counts, s.id)?.total ?? 0) > 0)
    .map((s) => (en ? s.shortEn : s.short))
    .join(en ? ', ' : '、')

  // 真實 2027 年考卷冇選擇題的科目（data/dse-paper-formats.ts 的 hasMC），書寫卷排頭做主入口，
  // 選擇題標「僅供溫習」。兩張卡按 DOM 次序重排而不用 CSS order：讀屏與鍵盤 Tab
  // 跟隨 DOM，視覺次序與閱讀次序不一致會違反 WCAG 1.3.2／2.4.3。
  const mcCard = (
    <>
    {/* 你喺呢科（LOOP 32）：上次練習及建議下一步；沒有紀錄時不顯示。 */}
    <SubjectProgressPanel subjectId={meta.id} topics={topics} tally={tally} />
    {/* Quick start banner */}
    <div className={`rounded-2xl p-6 mb-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${examHasMC ? 'bg-accent/[0.05] border border-accent/20' : 'bg-surface-raised border border-line'}`}>
 <div>
 <div className="font-medium text-lg mb-1 text-ink">
          {examHasMC ? sd.quickStartTitle : en ? 'Concept warm-up MC (not the exam format)' : '概念溫習 MC（非考試題型）'}
        </div>
        {!examHasMC && (
          <p className="text-sm text-ink-soft mb-1">
            {en
              ? 'The 2027 exam has no multiple-choice questions in this subject. Use these to revise concepts, not to practise the exam format.'
              : '2027 年考卷呢科冇選擇題。呢啲題幫你溫概念，唔係練考試題型。'}
          </p>
 )}
 <p className="text-ink-muted text-sm">
          {typeCounts !== null && <>{typeCounts.mc.toLocaleString()}{sd.quickDescA}{coveredTopics}</>}
          {typeCounts !== null && (examHasMC ? sd.quickDescB : (en ? ' topics · instant check · concept warm-up only' : ' 大課題 · 即時批改 · 只係概念熱身'))}
        </p>
 {sessionQuestions !== null && sessionQuestions > 0 && <div className="flex gap-3 mt-2 text-xs text-ink-muted flex-wrap">
 <span>{sd.minutesAbout}{estimatedMinutes}{sd.minutesUnit}</span>
 <span>·</span>
          {examHasMC ? (
            <span>{sd.gradePredict}</span>
 ) : (
 <span>{en ? 'Not counted in the practice-performance estimate' : '唔計入練習表現估算'}</span>
 )}
 <span>·</span>
 <span>{sd.fullMarksA}{totalMarks}{sd.fullMarksB}</span>
 </div>}
 </div>
      {typeCounts !== null && typeCounts.mc >= 20 && (
        <div className="flex flex-wrap gap-2">
          {[20, 40].filter((n) => typeCounts.mc >= n).map((n) => (
            <Link key={n} href={`/practice?subject=${meta.id}&size=${n}&timed=1`} onClick={() => trackAggregateEvent('practice_start_click', { placement: 'subject_timed', subject: meta.id })} className="inline-flex min-h-12 items-center rounded-xl border border-line-strong px-4 text-sm font-medium text-ink-soft hover:bg-surface-sunken">
              {en ? `Timed set: ${n} questions · ${n} minutes` : `計時卷：${n} 題 · ${n} 分鐘`}
            </Link>
          ))}
          <p className="w-full text-xs text-ink-muted">{en ? 'Optional countdown. Time-up only reminds you; it never submits or ends the set. Sign-in required for timed sets; core practice stays free.' : '可選倒數。時間到只會提醒，唔會自動交卷或結束。計時卷要登入；基本練習維持免費。'}</p>
        </div>
      )}
      {typeCounts !== null && typeCounts.mc > 0 && (
        <Link
          href={`/practice?subject=${meta.id}`}
          onClick={() => trackAggregateEvent('practice_start_click', { placement: 'subject_combined', subject: meta.id })}
          className={`shrink-0 inline-flex min-h-12 items-center gap-2 font-medium px-6 py-3 rounded-xl transition-[colors,transform] duration-100 active:scale-[0.97] ${examHasMC ? 'bg-accent-strong hover:bg-accent-hover text-on-accent' : 'bg-surface-raised hover:bg-surface-sunken border border-line-strong text-ink-soft'}`}
        >
          {examHasMC ? sd.startNow : (en ? 'Start concept warm-up' : '開始概念溫習')}
 </Link>
 )}
 </div>
 </>
 )
 const writtenCard = (
 <>
    {/* 長題目入口 —— 每一科都有，唔止 MC。
        `?mode=long` 的 runner（LongPracticeSession）一直存在，但此前全站冇任何
        科目頁連去嗰度，學生實際上只做得到選擇題。此卡就是缺失的入口。
        writtenCount === 0 時仍然顯示並可點擊：runner 本身有誠實的空狀態
        （「呢科暫時未有長題目」＋ 說明人手審批流程 ＋ 回退去選擇題），
        比隱藏入口更好 —— 學生至少知道呢個題型存在、亦知道點解未有。 */}
    <Link
      href={`/practice?subject=${meta.id}&mode=long`}
      onClick={() => trackAggregateEvent('practice_start_click', { placement: 'subject_written', subject: meta.id })}
      className={`group border rounded-2xl p-5 mb-4 flex items-center justify-between gap-4 transition-colors ${
 (writtenCount !== null && writtenCount > 0)
 ? 'bg-accent/[0.06] hover:bg-accent/[0.10] border-accent/25 hover:border-accent/40'
 : 'bg-ink/[0.03] hover:bg-ink/[0.05] border-ink/10 hover:border-ink/20'
 }`}
 >
 <div className="flex items-center gap-3">
 <FileText
          size={20}
          className={`shrink-0 ${(writtenCount !== null && writtenCount > 0) ? 'text-accent' : 'text-ink-muted'}`}
 />
 <div>
 <div className="font-medium text-ink">
            {en ? 'Written Paper · Long Questions' : '書寫卷・長題目'}
            {(writtenCount !== null && writtenCount > 0) && (
 <span className="ml-2 text-xs font-normal text-ink-muted">
                {writtenCount}
                {en ? ' available' : ' 題'}
              </span>
 )}
 </div>
 <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
            {(writtenCount !== null && writtenCount > 0)
 ? en
 ? 'Write your own answer, then self-assess against the reference answer and marking scheme. Never machine-marked.'
 : '自己寫答案，交卷後對照參考答案同評分準則自評。機器永不批改。'
 : writtenCount === null
 ? en
 ? 'Write your own answer, then self-assess against the reference answer and marking scheme. Never machine-marked.'
 : '自己寫答案，交卷後對照參考答案同評分準則自評。機器永不批改。'
 : en
 ? 'Coming soon — no written questions for this subject yet.'
 : '準備中 —— 呢科暫時未有長題目。'}
 </p>
 </div>
 </div>
 </Link>
 </>
 )

 return (
 <div className="min-h-screen px-4 py-12 bg-surface text-ink-soft">
 <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="text-ink-muted text-sm mb-2 flex items-center gap-1">
 <Link href="/" className="inline-flex min-h-11 items-center hover:text-accent">{t.common.home}</Link>
 <span>/</span>
 <Link href="/subjects" className="inline-flex min-h-11 items-center hover:text-accent">{t.common.subjects}</Link>
 <span>/</span>
 <span>{short}</span>
 </div>

        {/* 2026-09-19：中文科頁曾經有去 /cantonese 的橫幅，已刪。
            新來港支援不屬於任何一科。不要加回科目頁或首頁當眼卡。
            2026-11-20 創辦人刪除「不考之地」後，/cantonese 仍是獨立路由。 */}

        {/* Header */}
        <div className="mb-10">
 <h1 className="text-3xl sm:text-4xl font-medium mb-3 text-ink">
            {name}
          </h1>
 <p className="text-ink-muted text-lg">{description}</p>
          {(isChineseOnlyPaperSubject(meta.id) || isEnglishPaperSubject(meta.id)) && (
            <p className="mt-2 text-sm text-ink-muted">
              {isChineseOnlyPaperSubject(meta.id)
                ? en
                  ? 'This subject is examined in Chinese only, so its questions stay in Chinese; the interface around them follows your language choice.'
                  : '本科只設中文試卷，題目以中文作答；介面語言跟你嘅選擇。'
                : en
                  ? 'This subject is examined in English only, so its questions stay in English; the interface around them follows your language choice.'
                  : '本科只設英文試卷，題目以英文作答；介面語言跟你嘅選擇。'}
            </p>
          )}
          {comingSoon
            ? <p className="mt-2 text-sm text-ink-muted">{en ? 'Practice for this subject is not open yet. Opening will be announced here.' : '呢科練習暫未開放，開放後會喺呢度公佈。'}</p>
            : inventory === null
            ? <p className="mt-2 text-sm text-ink-muted" role="status">{en ? 'Loading question counts…' : '正在載入題數…'}</p>
            : <p className="mt-2 text-sm text-ink-muted">{en ? `Live published bank: ${formatCount(inventory.total)} questions · ${formatCount(inventory.mc)} MC marked instantly · ${formatCount(inventory.written)} written self-assessed` : `即時公開題庫：${formatCount(inventory.total)} 題 · 即時批改 MC ${formatCount(inventory.mc)} · 自評書寫 ${formatCount(inventory.written)}`}</p>}
          {notPractised && (
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{notPractised}</p>
 )}
 </div>

 {!comingSoon && <ElectiveSelector subject={meta.id} />}

        {comingSoon ? (
          <div className="mb-10 rounded-2xl border border-dashed border-line bg-surface-raised p-6 text-sm leading-relaxed text-ink-soft">
            {en ? 'Listening, composing and performing practice is being prepared. There are no practice questions for this subject here yet — please do not treat the topic list below as available practice.' : '聆聽、創作同演奏練習準備中。本站暫時未有呢科練習題——下面課題列表只係範圍介紹，唔係可做嘅練習。'}
          </div>
        ) : examHasMC ? <>{mcCard}{writtenCard}</> : <>{writtenCard}{mcCard}</>}

        {/* 中文科：按指定文言篇章練習（十二篇 × 混合／純 MC／純短答／純長答）。
            放在課題列表之前 —— 學生溫指定篇章時係按篇搵，唔係按課題搵。 */}
        {meta.id === 'chinese' && !comingSoon && <SetTextPracticeSection />}

        {/* English-only: Paper 2 Writing Studio entry */}
        {meta.id === 'english' && (
          <Link
            href="/writing"
            className="group bg-violet/[0.06] hover:bg-violet/[0.10] border border-violet/25 hover:border-violet/40 rounded-2xl p-5 mb-10 flex items-center justify-between gap-4 transition-colors"
          >
 <div className="flex items-center gap-3">
 <PenLine size={20} className="text-violet shrink-0" />
 <div>
 <div className="font-medium text-ink">{en ? 'Paper 2 · Writing Studio' : '卷二・寫作工作室'}</div>
 <p className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'Drafting canvas + HKEAA 7-point self-assessment rubric (2023 "Poems & Songs" theme).'
                    : '草稿區 + HKEAA 7 分制自評量表（2023「Poems & Songs」主題）。'}
                </p>
 </div>
 </div>
 </Link>
        )}

        {/* English-only: Paper 1 original parallel reading passages */}
        {meta.id === 'english' && (
          <Link
            href="/reading"
            className="group bg-violet/[0.06] hover:bg-violet/[0.10] border border-violet/25 hover:border-violet/40 rounded-2xl p-5 mb-10 flex items-center justify-between gap-4 transition-colors"
          >
 <div className="flex items-center gap-3">
 <BookOpenCheck size={20} className="text-violet shrink-0" />
 <div>
 <div className="font-medium text-ink">{en ? 'Paper 1 · Reading Passages' : '卷一・閱讀理解篇章'}</div>
 <p className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'Original parallel reading passages with practice questions.'
                    : '原創平行閱讀篇章與練習題。'}
                </p>
 </div>
 </div>
 </Link>
        )}

        {/* SENSEI 零模型知識檢索。只掛喺已有卡片庫嘅四科 —— 掛喺冇卡嘅科目
            只會令學生撳入去見到空白，反而似壞咗。
            入口放喺科目頁而唔係頂部導覽：頂欄「收成四條」係刻意整合過嘅決定
            （components/__tests__/route-states.test.mts 鎖住），唔應該為咗新 feature 推翻。 */}
        {['chinese', 'english', 'math', 'economics'].includes(meta.id) && (
          <Link
            href="/notes#concept-search"
            className="group bg-accent/[0.06] hover:bg-accent/[0.10] border border-accent/25 hover:border-accent/40 rounded-2xl p-5 mb-10 flex items-center justify-between gap-4 transition-colors"
          >
 <div className="flex items-center gap-3">
 <Sparkles size={20} className="text-accent shrink-0" />
 <div>
 <div className="font-medium text-ink">{en ? 'Look up a concept in the notes' : '喺筆記查概念'}</div>
 <p className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'Ask about a concept and read a knowledge card a named person has checked. Nothing is generated — if there is no card, it says so.'
                    : '問一個概念，讀一張具名真人審核過的知識卡。內容不會自行生成 —— 沒有卡片時會直接說沒有。'}
                </p>
 </div>
 </div>
 </Link>
        )}

        <nav aria-label={en ? 'Subject resources' : '本科資源'} className="mb-10 flex flex-wrap gap-3">
          <Link href={`/notes/${meta.id}`} className="rounded-full border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink">{en ? 'Free notes for this subject' : '本科免費筆記'}</Link>
          <Link href={`/paper-warrior?subject=${meta.id}`} className="rounded-full border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink">{en ? 'Printable practice paper' : '列印練習卷'}</Link>
          {meta.id === 'math' && <Link href="/dse-maths" className="rounded-full border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink">{en ? 'Maths topic guide' : '數學課題指南'}</Link>}
          {meta.id === 'english' && <Link href="/dse-english" className="rounded-full border border-line bg-surface-raised px-4 py-2 text-sm font-medium text-ink">{en ? 'English paper guide' : '英文卷別指南'}</Link>}
        </nav>

        {/* History-only: 史料判讀室（卷一資料題訓練）。中史科目前未有條目，故只掛歷史科。 */}
        {meta.id === 'history' && (
          <Link
            href="/source-lab"
            className="group bg-gold/[0.06] hover:bg-gold/[0.10] border border-gold/25 hover:border-gold/40 rounded-2xl p-5 mb-10 flex items-center justify-between gap-4 transition-colors"
          >
 <div className="flex items-center gap-3">
 <Search size={20} className="text-gold shrink-0" />
 <div>
 <div className="font-medium text-ink">{en ? 'Paper 1 · Source Lab' : '卷一・史料判讀室'}</div>
 <p className="text-xs text-ink-muted mt-0.5">
                  {en
                    ? 'Fact / interpretation / position separated, each with a named citation and reliability grade.'
                    : '事實層、詮釋層、立場層分離陳列，逐項附具名引用與可靠性等級。'}
                </p>
 </div>
 </div>
 </Link>
        )}

        {/* 2027 年考卷結構 —— data/dse-paper-formats.ts 的 PAPER_STRUCTURE（2026-09-26 按評核大綱核對）。
            題數只分得出三類（選擇題、短答題、長題）；「資料題」「論述題」等真實題型各有幾多條，
            題庫未有標註，所以不列數字，只列考卷結構作參考。 */}
        {/* 2026-09-30（UX 循環 LOOP 5／6）：改為預設收起的 <details>。375×812 實測這一節高 389px，
            把「按課題練習」推到 y=1270；它是參考資料，不是練習入口。標題、題數及來源照舊，展開即見。 */}
        {structure && (
          <details className="group mb-10 rounded-2xl border border-line bg-surface-raised">
 <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
 <h2 className="text-lg font-medium text-ink">{en ? 'The 2027 exam, and what we have' : '2027 年考卷結構同現有題數'}</h2>
 <ChevronDown size={18} aria-hidden className="shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
 </summary>
 <div className="px-5 pb-5">
 {typeCounts === null
              ? <p className="text-sm text-ink-soft" role="status">{en ? 'Loading question counts…' : '正在載入題數…'}</p>
              : <p className="text-sm text-ink-soft">
                  {en
                    ? `Multiple-choice ${typeCounts.mc} · Short answer ${typeCounts.text} · Long questions ${typeCounts.long}${!examHasMC && typeCounts.mc > 0 ? ' (multiple-choice for revision only)' : ''}`
                    : `選擇題 ${typeCounts.mc} · 短答題 ${typeCounts.text} · 長題 ${typeCounts.long}${!examHasMC && typeCounts.mc > 0 ? '（選擇題僅供溫習）' : ''}`}
                </p>}
 {inventory !== null && <p className="mt-3 text-sm text-ink-muted">{en ? `Foundation ${inventory.easy} · standard ${inventory.medium} · stretch ${inventory.hard}` : `補底 ${inventory.easy} · 普通 ${inventory.medium} · 拔尖 ${inventory.hard}`}</p>}
 <p className="mt-3 text-sm leading-relaxed text-ink-muted">{en ? `Coverage check: topics are mapped to the 2027 syllabus at topic level, not verified question by question. Last bank update recorded for this subject: ${BANK_UPDATED_AT[meta.id]?.date ?? 'unknown'}. Empty or missing parts are shown as gaps, not filled with totals.` : `覆蓋核對：課題按 2027 課綱作課題層面對照，未逐題驗證。本科最後題庫更新紀錄：${BANK_UPDATED_AT[meta.id]?.date ?? '未知'}。未涵蓋部分會如實顯示，唔會用總題數遮住。`}</p>
 <ul className="mt-4 divide-y divide-line text-sm">
              {structure.sections.map((sec, i) => {
                const strandName = sec.strand
                  ? structure.electives?.find((r) => r.kind === 'strand')?.units.find((u) => u.id === sec.strand)
 : undefined
 return (
 <li key={i} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2">
 <span className="w-20 shrink-0 text-ink-muted">
                      {en ? `Paper ${sec.paper}` : `卷 ${sec.paper}`}
                      {sec.section ? ` · ${sec.section}` : ''}
                    </span>
 <span className="min-w-0 flex-1 text-ink">
                      {sec.kinds.map((k) => QUESTION_KIND_LABELS[k][en ? 'en' : 'zh']).join(en ? ', ' : '、')}
                      {strandName && (
                        <span className="ml-2 text-xs text-ink-muted">
                          {en ? strandName.en : strandName.zh ?? strandName.en}
                        </span>
 )}
 </span>
 <span className="tabular-nums text-ink-soft">
                      {sec.weight === null ? '—' : `${sec.derived ? '≈' : ''}${sec.weight}%`}
                    </span>
                    {!en && sec.choice && <span className="basis-full text-xs text-ink-muted">{sec.choice}</span>}
 </li>
                )
              })}
              {structure.sbaPct > 0 && (
 <li className="flex items-baseline gap-x-3 py-2">
 <span className="flex-1 text-ink-muted">{en ? 'School-based assessment' : '校本評核'}</span>
 <span className="tabular-nums text-ink-soft">{structure.sbaPct}%</span>
 </li>
 )}
 </ul>
 <p className="mt-3 text-xs leading-relaxed text-ink-muted">
              {en
                ? '% is of the whole subject. ≈ means converted from the marks the framework gives; — means the framework does not split it. Source: '
                : '百分比為佔全科總分。≈ 表示由大綱列出的分數換算；— 表示大綱未有分列。來源：'}
              <ExternalLinkGate
                href={`https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/${structure.framework}`}
                platform={en ? 'HKEAA' : '考評局'}
                className="underline underline-offset-2 hover:text-accent"
              >
                {en ? 'HKEAA 2027 Assessment Framework' : '考評局 2027 年評核大綱'}
              </ExternalLinkGate>
              {en ? ', checked 26 Sep 2026.' : '，2026-09-26 核對。'}
            </p>
 </div>
 </details>
        )}

        {/* Topic list */}
        <h2 className="text-lg font-medium mb-4 text-ink">{sd.byTopic}</h2>
        {/* 每個課題都要有一個【去到有題嘅地方】嘅入口。
            兩條路唔同：`?topic=` 走客觀題流程（getQuestionsByTopic 只返 MC），
            `?topic=&mode=long` 走書寫題流程（LongPracticeSession 收 topicFilter）。
            所以 chip 連去邊條路，由該課題實際有咩題型決定：
              mcCount > 0                     → MC 卷
              mcCount === 0 && written > 0    → 書寫卷（?mode=long）
              兩者皆零                          → 唔顯示（撳入去係空白卷）
            2026-08-27 之前呢度一律 `mcCount > 0`，於是一個【淨係有書寫題】嘅課題
            會完全冇入口 —— 中文科四個寫作課題入庫 46 條之後即時發生：
            四個課題各 10 條，練習頁 URL 亦服務得到，但科目頁一個都撳唔到。 */}
        <div className="mb-12 divide-y divide-line border-y border-line">
          {inventory === null && !comingSoon && <p className="px-1 py-3 text-sm text-ink-muted" role="status">{en ? 'Loading question counts — topics below are already open for practice.' : '正在載入題數——下面課題已經可以撳入去練習。'}</p>}
          {(comingSoon
            ? topicLabels.map((l) => ({ ...l, emoji: '', count: 0, mcCount: 0, writtenCount: 0 }))
            : inventory === null
              // 題數未載入／載入失敗時，課題列唔可以成段空白（學生會以為冇課題練習／0 題）：
              // 照列全部課題名同練習入口，題數位置講明載入中，唔扮 0 題。
              ? topicLabels.map((l) => ({ ...l, emoji: '', count: -1, mcCount: -1, writtenCount: -1 }))
              : topics.filter((t) => (t.mcCount ?? t.count) > 0 || (t.writtenCount ?? 0) > 0)).map((topic) => {
            const mc = topic.mcCount ?? topic.count
            const written = topic.writtenCount ?? 0
            const writtenOnly = mc === 0 && written > 0
 return (
 <div key={topic.id} className="group flex min-h-12 items-center justify-between gap-3 px-1 py-3 transition-colors hover:bg-surface-sunken">
 <Link
              href={comingSoon ? `/subjects/${meta.id}` : `/practice?subject=${meta.id}&topic=${topic.id}${writtenOnly ? '&mode=long' : ''}`}
              onClick={() => { if (!comingSoon) trackAggregateEvent('practice_start_click', { placement: 'subject_topic', subject: meta.id }) }}
              className="flex min-w-0 flex-1 items-center gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
 <div>
 <div className="font-medium mb-0.5 text-ink flex items-center gap-2">
 <span>{en ? (topic.en ?? topic.zh) : topic.zh}</span>
                    {writtenOnly && (
                      <span className="text-xs font-normal text-ink-muted shrink-0">
                        {sd.topicWrittenBadge}
                      </span>
 )}
 </div>
 <div className="text-xs text-ink-muted tabular-nums">
                    {(en ? (topic.frameworkEn ?? topic.framework) : topic.framework)
                      ? <>{sd.topicFwPrefix}{en ? (topic.frameworkEn ?? topic.framework) : topic.framework}{sd.topicCountA}</>
                      : null}
                    {comingSoon ? (en ? 'Not open yet' : '暫未開放') : topic.count < 0 ? (en ? 'Question count loading…' : '題數載入中…') : en ? `${formatCount(topic.count)} questions (MC ${formatCount(mc)} · written ${formatCount(written)})` : `共 ${formatCount(topic.count)} 題（MC ${formatCount(mc)} · 書寫 ${formatCount(written)}）`}
                  </div>
                  {/* 本機答對率及題數（LOOP 32）。題數未夠只講題數，永不寫「已掌握」。 */}
                  {tally && tally[topic.id]?.total > 0 && (
 <div className="mt-1 text-xs text-ink-soft">{evidenceLine(topicEvidence(tally[topic.id]), en)}</div>
 )}
 </div>
 </Link>
 {!comingSoon && !writtenOnly && written > 0 && (
 <Link
 href={`/practice?subject=${meta.id}&topic=${topic.id}&mode=long`}
 onClick={() => trackAggregateEvent('practice_start_click', { placement: 'subject_topic_written', subject: meta.id })}
 aria-label={en ? `${topic.en ?? topic.zh}: written questions for this topic` : `${topic.zh}：本課題書寫題`}
 className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line-strong px-3 text-xs font-medium text-ink-soft hover:bg-surface-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
 >
 {en ? `Written ${written}` : `書寫 ${written}`}
 </Link>
 )}
 </div>
 )
 })}
 </div>

        {/* FAQ (founders' reply 61a). The page also carries these as FAQPage structured data
            (page.tsx), built by the same function from the same counts. */}
        <section className="mb-12" aria-labelledby="subject-faq">
 <h2 id="subject-faq" className="text-lg font-medium mb-3 text-ink">{en ? 'Questions about this subject' : '關於呢科嘅常見問題'}</h2>
 <div className="bg-surface-raised border border-line rounded-2xl px-5 divide-y divide-line">
            {faq.map((f) => (
 <details key={f.q} className="group py-3">
 <summary className="cursor-pointer list-none flex items-start justify-between gap-3 text-sm font-medium text-ink-soft hover:text-ink transition-colors">
 <span>{f.q}</span>
 <span aria-hidden="true" className="text-ink-muted group-open:rotate-45 transition-transform shrink-0 mt-0.5">＋</span>
 </summary>
 <p className="text-sm text-ink-muted leading-relaxed mt-2 pr-6">{f.a}</p>
 </details>
 ))}
 </div>
 </section>

        {/* Cross-link to other subjects */}
        <div className="bg-surface-sunken border border-line rounded-2xl p-5 flex items-center justify-between">
 <div>
 <div className="font-medium text-sm mb-0.5 text-ink">{sd.crossTitle}</div>
 <div className="text-xs text-ink-muted">{counts === null ? (en ? 'Browse subject pages' : '瀏覽科目頁') : <>{activeShortNames}{sd.crossLiveSuffix}</>}</div>
 </div>
 <Link
            href="/subjects"
            className="shrink-0 min-h-11 text-sm text-accent hover:text-accent-strong flex items-center gap-1"
          >
            {sd.crossAll}
 </Link>
 </div>
 </div>
 </div>
  )
}
