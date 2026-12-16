'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BookmarkX, FolderPen, Check, X } from 'lucide-react'
import Illustration from '@/src/components/ui/Illustration'
import Icon from '@/src/components/ui/Icon'
import MathText from '@/components/MathText'
import { ListRowsSkeleton } from '@/components/Skeleton'
import ReportQuestionButton from '@/components/ReportQuestionButton'
import { useLocale } from '@/lib/i18n'
import { useAuthSession } from '@/lib/auth/session'
import { useSync } from '@/components/SyncProvider'
import { getWrongAnswerLog, type WrongAnswerEntry } from '@/lib/reverseLog'
import { paperText } from '@/lib/localePreference'
import { getSubject } from '@/data/subjects'
import { isPendingReview, isWithdrawn, withdrawnReason } from '@/data/questions/hidden-topics'
import { isMachineRestored } from '@/data/questions/machine-restored-ids'
import type { AnyQuestion } from '@/data/questions/types'
import {
  DEFAULT_FOLDER,
  FOLDER_MAX_LEN,
  addBookmark,
  getBookmarks,
  isBookmarked,
  removeBookmark,
  renameFolder,
  type Bookmark,
} from '@/lib/bookmarks'

// 收藏頁（#106）。100% 由 localStorage 指標 + 真題庫組成，零生成內容。
//
// 題目全文【即時由題庫讀返】而唔係收藏時抄低：題庫日後修訂，學生收藏嗰條會
// 自動跟到新版本。代價係要 lazy load 該科 chunk，故此逐科載入而唔係一次過拉晒
// 25 科（同 load.ts 嘅 code-splitting 設計一致）。
//
// 搵唔返嘅 id（例如該題已下架）唔會扮有嘢 —— 直接分開列出並畀學生剷走，
// 唔會靜靜隱藏令人以為收藏無故消失。

interface Resolved {
  bm: Bookmark
  q: AnyQuestion | null
}

export default function BookmarksView() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const { status: authStatus } = useAuthSession()
  const { status: syncStatus } = useSync()
  const [wrong, setWrong] = useState<WrongAnswerEntry[]>([])
  const [, setBmTick] = useState(0)

  const [rows, setRows] = useState<Resolved[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const loadSeq = useRef(0)
 const [renaming, setRenaming] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const load = async () => {
    const seq = ++loadSeq.current
    setLoadError(false)
    const bms = getBookmarks()
    if (!bms.length) {
      setRows([])
      return
    }
    // 逐科載入一次，同一科嘅收藏共用該次結果。
    const bySubject = new Map<string, Bookmark[]>()
    for (const b of bms) bySubject.set(b.subjectId, [...(bySubject.get(b.subjectId) ?? []), b])

    let banks: Array<readonly [string, Map<string, AnyQuestion>]>
    try {
      banks = await Promise.all(
      [...bySubject.entries()].map(async ([sid, group]) => {
        const ids = group.map((b) => b.questionId)
        const found = new Map<string, AnyQuestion>()
        for (let i = 0; i < ids.length; i += 60) {
          const res = await fetch('/api/questions/bundle', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ subjectId: sid, ids: ids.slice(i, i + 60) }),
          })
          if (!res.ok) throw new Error('bookmarks')
          const body = (await res.json()) as { questions?: AnyQuestion[] }
          for (const q of body.questions ?? []) found.set(q.id, q)
        }
        return [sid, found] as const
      }),
      )
    } catch {
      if (seq !== loadSeq.current) return
      setLoadError(true)
      return
    }
    if (seq !== loadSeq.current) return
    const lookup = new Map(banks)
    setRows(bms.map((bm) => ({ bm, q: lookup.get(bm.subjectId)?.get(bm.questionId) ?? null })))
  }

  useEffect(() => {
    void load()
    const readWrong = () => {
      // 錯題本同收藏統一喺呢頁：錯題紀錄（dse_reverse_log）登入後本來就跟帳戶
      // 同步，而家同收藏並列，唔使去兩個地方揾。同一題只顯示最近一次。
      const seen = new Set<string>()
      setWrong(getWrongAnswerLog().filter((e) => {
        const k = `${e.subjectId}|${e.questionId}`
        if (seen.has(k)) return false
        seen.add(k)
        return true
      }).slice(0, 50))
    }
    readWrong()
    const onChange = () => { void load(); readWrong(); setBmTick((v) => v + 1) }
    window.addEventListener('dse-bookmarks', onChange)
    return () => window.removeEventListener('dse-bookmarks', onChange)
  }, [])

  const folders = useMemo(() => {
    if (!rows) return []
    const map = new Map<string, Resolved[]>()
    for (const r of rows) map.set(r.bm.folder, [...(map.get(r.bm.folder) ?? []), r])
    // 「未分類」永遠排最後 —— 有心分過類嗰啲先係學生真正整理過嘅嘢。
    return [...map.entries()].sort((a, b) =>
      a[0] === DEFAULT_FOLDER ? 1 : b[0] === DEFAULT_FOLDER ? -1 : b[1].length - a[1].length,
    )
  }, [rows])

  const drop = (b: Bookmark) => {
    // removeBookmark 會派 dse-bookmarks，監聽器負責重新載入，避免同一改動開兩次請求。
    removeBookmark(b.subjectId, b.questionId)
  }

  const commitRename = (from: string) => {
    renameFolder(from, draft)
    setRenaming(null)
    setDraft('')
  }

  return (
    <div className="min-h-screen bg-surface px-4 py-12 text-ink-soft">
 <div className="mx-auto max-w-3xl">
 <Link
          href="/dashboard"
          className="mb-6 inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-accent"
        >
 <ArrowLeft size={15} aria-hidden /> {en ? 'Back to progress' : '返回我的進度'}
        </Link>

 <h1 className="mb-1 text-3xl font-medium text-ink">{en ? 'Saved questions' : '我嘅收藏'}</h1>
 <p className="mb-8 text-sm text-ink-muted">
          {/* 同步狀態講實話：登入＋同意私隱政策先同步；未同步成功就講明仍留本機。 */}
          {authStatus === 'authenticated'
            ? syncStatus === 'synced'
              ? en
                ? 'Signed in and synced: saved questions and wrong-question records follow your account to your other devices. No counts, no ranking — just what you wanted to revisit.'
                : '已登入並同步：收藏同錯題紀錄會跟帳戶去你其他裝置。唔計數、唔排名 —— 淨係你想重溫嗰啲題。'
              : syncStatus === 'syncing'
                ? en
                  ? 'Signed in — syncing saved questions and wrong-question records with your account now. Until it finishes, they are on this device.'
                  : '已登入，正在同帳戶同步收藏同錯題紀錄。未完成之前，資料留喺呢部裝置。'
                : en
                  ? 'You are signed in, but sync has not completed yet (it needs your privacy consent and a connection), so saved questions are still only on this device for now. They will sync once both are in place.'
                  : '你已登入，但同步未完成（要同意私隱政策同有網絡先同步到），收藏暫時仍只留喺呢部裝置。兩樣齊備就會自動同步。'
            : authStatus === 'unauthenticated'
              ? en
                ? 'Not signed in: saved questions and wrong-question records live only on this device. Sign in and they will sync with your account. No counts, no ranking.'
                : '未登入：收藏同錯題紀錄只留喺呢部裝置。登入之後會跟帳戶同步。唔計數、唔排名。'
              : en
                ? 'Saved questions live on this device, and sync with your account once you sign in. No counts, no ranking.'
                : '收藏留喺呢部裝置，登入之後會跟帳戶同步。唔計數、唔排名。'}
        </p>

        {loadError && (
          <p role="status" className="mb-4 text-sm text-ink-muted">
            {en
              ? 'Saved questions could not be loaded just now. They are still saved — try again.'
              : '收藏暫時讀唔到。題目仍然留住，可以再試一次。'}
            <button type="button" onClick={() => void load()} className="ml-2 min-h-11 text-accent underline underline-offset-2">
              {en ? 'Try again' : '再試'}
            </button>
          </p>
        )}

        {rows === null && !loadError && (
          <div aria-busy="true">
            <p className="sr-only" role="status">{en ? 'Loading…' : '載入中⋯'}</p>
            <ListRowsSkeleton />
          </div>
        )}

        {rows?.length === 0 && (
          <div className="ds-empty rounded-2xl border border-line bg-surface-raised p-8 flex flex-col items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/illustrations/mascot-waiting.svg" alt="" aria-hidden width={640} height={533} loading="lazy" className="mascot mb-4 w-56 rounded-2xl object-cover" />
            <h2 className="mb-1 text-lg font-semibold text-ink">{en ? 'Nothing saved yet. That is fine' : '仲未收藏過，冇問題'}</h2>
            <p className="text-sm text-ink-muted max-w-sm mb-4">
              {en
                ? 'Nothing saved yet. That is fine. While practising, tap “Save” under any explanation you want to revisit together later.'
                : '仲未收藏過，冇問題。做練習嗰陣，遇到想之後一齊重溫嘅解析，撳「收藏」就得。'}
            </p>
            <Link
              href="/#quick-start"
              className="btn-primary mt-2 w-full text-sm sm:w-auto"
            >
              <Icon name="filter" size={16} label={en ? 'Start practising' : '開始練習'} />
              <span>{en ? 'Start one small step' : '開始一小步'}</span>
            </Link>
          </div>
        )}

        {folders.map(([folder, list]) => (
 <section key={folder} className="mb-8">
 <div className="mb-3 flex items-center gap-2">
              {renaming === folder ? (
                <>
 <input
                    value={draft}
                    maxLength={FOLDER_MAX_LEN}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && commitRename(folder)}
                    aria-label={en ? 'Folder name' : '資料夾名'}
                    className="min-h-11 rounded-lg border border-line-strong bg-surface-sunken px-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
 <button
                    onClick={() => commitRename(folder)}
                    aria-label={en ? 'Save name' : '儲存名稱'}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-accent transition-colors hover:bg-line"
                  >
 <Check size={16} aria-hidden />
 </button>
 <button
                    onClick={() => setRenaming(null)}
                    aria-label={en ? 'Cancel' : '取消'}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-line"
                  >
 <X size={16} aria-hidden />
 </button>
 </>
 ) : (
 <>
 <h2 className="text-lg font-medium text-ink">{en && folder === DEFAULT_FOLDER ? 'Unsorted' : folder}</h2>
 <span className="text-xs text-ink-muted">{list.length}</span>
 <button
                    onClick={() => {
                      setRenaming(folder)
                      setDraft(folder)
                    }}
                    aria-label={en ? `Rename folder ${folder === DEFAULT_FOLDER ? 'Unsorted' : folder}` : `重新命名「${folder}」`}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-line hover:text-accent"
                  >
 <FolderPen size={14} aria-hidden />
 </button>
 </>
 )}
 </div>

 <ul className="space-y-3">
              {list.map(({ bm, q }) => {
                const meta = getSubject(bm.subjectId)
                const subjectName = meta ? (en ? (meta.nameEn ?? meta.name) : meta.name) : bm.subjectId
                return (
                  <li key={`${bm.subjectId}:${bm.questionId}`} className="rounded-2xl border border-line bg-surface-raised p-4">
 <div className="mb-2 flex items-start justify-between gap-3">
 <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
 <span className="rounded-full border border-accent/30 bg-surface-sunken px-2 py-0.5 text-accent">
                          {subjectName}
                        </span>
 <span>{bm.topic}</span>
 </div>
 <button
                        onClick={() => drop(bm)}
                        aria-label={en ? 'Remove from saved' : '從收藏移除'}
                        className="btn-icon shrink-0 text-ink-muted hover:bg-line hover:text-ink"
                      >
 <BookmarkX size={15} aria-hidden />
 </button>
 </div>

                    {q ? (
                      <>
 <div className="text-sm leading-relaxed text-ink">
 <MathText>{paperText(bm.subjectId, q.content, q.contentEn)}</MathText>
 </div>
                        {/* 重溫嗰陣先發現題目有問題，係好常見嘅事 —— 練習頁有報錯入口，
                            呢度亦要有，否則學生要記住題號返去練習頁先報得到。 */}
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
 <Link
                            href={`/practice?subject=${bm.subjectId}&topic=${encodeURIComponent(q.topic)}`}
                            className="inline-flex min-h-11 items-center text-xs text-accent transition-colors hover:text-accent-strong"
                          >
                            {en ? 'Practise this topic →' : '練返呢個課題 →'}
                          </Link>
 <ReportQuestionButton questionId={q.id} variant="standalone" />
 </div>
 </>
                    ) : isWithdrawn(bm.subjectId, bm.questionId) ? (
                      /* 撤回題（withdrawn.json）：不顯示內容，講明是暫時收起及原因，收藏保留。
                         題目修好並恢復後，這個收藏會自動顯示回題目（2026-09-29，Yuna 決定）。 */
                      <p className="text-sm text-ink-muted">
                        {/* 2026-10-04：收起原因不再只有解析（IMPOSSIBLE_PREMISE），按原因講。
                            2026-10-09：PURE_RECALL 題目冇錯，已由新編號嘅應用題取代，唔會出返。 */}
                        {withdrawnReason(bm.subjectId, bm.questionId) === 'POSITIONAL_RATIONALE_REFERENCE'
                          ? en
                            ? 'This question has been withdrawn while its explanation is being corrected. Your bookmark stays; the question comes back here once it is fixed.'
                            : '呢條題暫時收起咗，因為解析要修正。收藏會保留，修好之後會喺度自動出返。'
                          : withdrawnReason(bm.subjectId, bm.questionId) === 'PURE_RECALL'
                          ? en
                            ? 'This question only tested memorising a name or definition, so it has been replaced by a new question that asks you to apply the idea. You can practise the new one in this topic.'
                            : '呢條題淨係考背名稱或者定義，已經換咗一條要你運用概念嘅新題。練返呢個課題就會見到新題。'
                          : withdrawnReason(bm.subjectId, bm.questionId) === 'DUPLICATE_STEM'
                          ? en
                            ? 'This question has been withdrawn because it duplicates another practice item. Your bookmark stays.'
                            : '呢條題暫時收起咗，因為同另一條練習題重複。收藏會保留。'
                          : en
                            ? 'This question has been withdrawn because an error was found in it. Your bookmark stays; the question comes back here once it is fixed.'
                            : '呢條題暫時收起咗，因為發現有錯，要修正。收藏會保留，修好之後會喺度自動出返。'}
                      </p>
 ) : isMachineRestored(bm.questionId) ? (
 <p className="text-sm text-ink-muted">
                        {en
                          ? 'This question was recomputed by a program and has not been checked item by item, so it is left out of the default practice pool. Your bookmark stays.'
                          : '呢條由程式重算，未經人手覆核，所以暫停放入預設練習。收藏會保留。'}
                      </p>
                    ) : isPendingReview(bm.subjectId, bm.questionId) ? (
                      /* 等人手判斷的題目（pending-review.json，2026-09-30）：同樣收藏保留。 */
                      <p className="text-sm text-ink-muted">
                        {en
                          ? 'This question is held back while a person checks its explanation. Your bookmark stays; the question comes back here if it is cleared.'
                          : '呢條題暫時收起咗，等人手睇清楚解析有冇問題。收藏會保留，冇問題嘅話會喺度自動出返。'}
                      </p>
 ) : (
 <p className="text-sm text-ink-muted">
                        {en
                          ? 'This question is no longer in the bank (it may have been revised or withdrawn).'
                          : '呢條題已經唔喺題庫（可能已修訂或下架）。'}
                      </p>
 )}
 </li>
 )
 })}
 </ul>
 </section>
 ))}
        {wrong.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-1 text-xl font-medium text-ink">{en ? 'Wrong questions to revisit' : '錯題重溫'}</h2>
            <p className="mb-4 text-sm text-ink-muted">
              {en
                ? 'Questions you got wrong, newest first — the same list that syncs with your account. Save any of them into your folders above.'
                : '你答錯過嘅題，新到舊排 —— 同跟帳戶同步嗰份錯題紀錄係同一份。想留低嘅可以收藏入上面嘅資料夾。'}
            </p>
            <ul className="space-y-3">
              {wrong.map((e) => {
                const meta = getSubject(e.subjectId)
                const subjectName = meta ? (en ? (meta.nameEn ?? meta.name) : meta.name) : e.subjectId
                const saved = isBookmarked(e.subjectId, e.questionId)
                return (
                  <li key={`${e.subjectId}:${e.questionId}`} className="rounded-2xl border border-line bg-surface-raised p-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                      <span className="rounded-full border border-accent/30 bg-surface-sunken px-2 py-0.5 text-accent">{subjectName}</span>
                      <span>{en ? (e.topicEn ?? e.topic) : e.topic}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <Link
                        href={`/practice?subject=${e.subjectId}${e.topicId ? `&topic=${encodeURIComponent(e.topicId)}` : ''}`}
                        className="inline-flex min-h-11 items-center text-xs text-accent transition-colors hover:text-accent-strong"
                      >
                        {en ? 'Practise this topic →' : '練返呢個課題 →'}
                      </Link>
                      <button
                        type="button"
                        disabled={saved}
                        onClick={() => addBookmark({ subjectId: e.subjectId, questionId: e.questionId, topic: e.topic })}
                        className="inline-flex min-h-11 items-center text-xs text-accent transition-colors hover:text-accent-strong disabled:text-ink-muted"
                      >
                        {saved ? (en ? 'Saved' : '已收藏') : en ? 'Save to bookmarks' : '加入收藏'}
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
 </div>
 </div>
  )
}
