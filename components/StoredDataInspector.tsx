'use client'

import { useCallback, useEffect, useState } from 'react'
import { Trash2, RefreshCw, CloudOff, Cloud } from 'lucide-react'
import { useLocale } from '@/lib/i18n'

// 「睇實我哋存咗你啲乜」—— 把數據承諾由文字變成可即場驗證嘅嘢。
//
// ══ 點解要有 ══
// /transparency 一直用文字講「你嘅練習記錄預設只存喺你部裝置」。文字係要人信，
// 而信任唔可以要求。呢個面板令學生撳一下就見到：實際存咗邊啲 key、幾大、
// 邊啲會喺登入後上雲、邊啲一世都唔會。講嘅嘢當場核對得到，比任何文案有力。
//
// ══ 兩條實作紀律 ══
// ① 【runtime 枚舉，唔硬編清單】。硬編一張表，將來新增一個 key 就會漏報 ——
//    而一個聲稱「呢度列晒」但實際漏咗嘢嘅面板，比冇更差。所以直接掃
//    localStorage，見到 dse_ 開頭就列，未認得嘅標「未分類」而唔係隱藏。
// ② 【上雲清單同兩條同步通道對齊】。一開始只計到 lib/sync.ts 就漏咗
//    lib/settingsSync.ts 嗰條，真實數目由 4 變 12 —— 即係差啲向學生講漏咗
//    8 項。有測試同時對兩個檔，加咗新 key 而冇更新呢度就會 fail。

// 上雲 key 清單的正本在 lib/cloudKeys.ts（2026-09-30 移出：/api/progress 在 server 端亦要用同一份，
// 而本檔是 client 組件）。此處再匯出，信任中心、私隱頁的 import 不變。
import { CLOUD_KEYS } from '@/lib/cloudKeys'
import { markSyncExtraChanged } from '@/lib/syncMark'
import { tombstoneLocalDelete } from '@/lib/syncExtra'
export { CLOUD_PROGRESS_KEYS, CLOUD_SETTINGS_KEYS, CLOUD_KEYS } from '@/lib/cloudKeys'

/** 已知 key 嘅人話說明。未列嘅會顯示為「未分類」，唔會隱藏。 */
const LABELS: Record<string, { zh: string; en: string }> = {
  dse_progress: { zh: '每次練習嘅分數同用時', en: 'Score and time for each practice set' },
  dse_topic_stats: { zh: '逐個課題嘅答對率', en: 'Accuracy per topic' },
  dse_free_attempts_total: { zh: '累計做過幾多份卷', en: 'Total practice sets completed' },
  dse_active_session: { zh: '未做完嗰份卷（供續做）', en: 'An unfinished set, so you can resume' },
  dse_reverse_log: { zh: '答錯嘅題（你揀嘅選項同正解），同你揀嘅錯因', en: 'Wrong answers (your option and the correct one), and the causes you picked' },
  dse_bookmarks: { zh: '你收藏咗嘅題目（登入並同意後跟帳戶同步）', en: 'Questions you bookmarked (synced to your account after sign-in and consent)' },
  dse_bookmarks_deleted: { zh: '已刪除收藏嘅記號（令刪除同步到其他裝置）', en: 'Markers for deleted bookmarks, so deletions sync to your other devices' },
  dse_capsule: { zh: '你封存喺時間囊入面嘅字', en: 'What you sealed in a time capsule' },
  dse_result: { zh: '最近一次練習結果', en: 'Your most recent result' },
  dse_review_done: { zh: '複習排程進度', en: 'Spaced-review progress' },
  dse_daily_spectrum: { zh: '每日難度分佈', en: 'Daily difficulty spread' },
  // 2026-10-02 起已停止記錄（練習頁心情小卡已刪）；保留標籤，令舊資料仍然認得出、刪得走。
  dse_emotion_log: { zh: '舊情緒記錄（已停止記錄，永不上雲）', en: 'Old mood records (no longer recorded, never uploaded)' },
  dse_written_drafts: { zh: '書寫題未提交草稿（只存呢部裝置，永不上雲）', en: 'Unsubmitted written-answer drafts (this device only, never uploaded)' },
  dse_writing_draft: { zh: '寫作草稿（登入並同意後同步文字）', en: 'Writing draft (text syncs after sign-in and consent)' },
  dse_logic_log: { zh: '邏輯日誌備註（登入並同意後同步文字）', en: 'Logic-log notes (text syncs after sign-in and consent)' },
  dse_logic_log_ts: { zh: '邏輯日誌每日本機時間記號', en: 'Logic-log per-day local time markers' },
  dse_logic_log_deleted: { zh: '已刪除日誌備註嘅記號（令刪除同步）', en: 'Markers for deleted log notes, so deletions sync' },
  'dse-bookmarked-notes': { zh: '你收藏嘅筆記（登入並同意後同步）', en: 'Notes you saved (synced after sign-in and consent)' },
  'dse-bookmarked-notes-deleted': { zh: '已刪除筆記收藏嘅記號（令刪除同步）', en: 'Markers for deleted saved notes, so deletions sync' },
  dse_exam_day_prefs: { zh: '考試日出發設定（包括地名）', en: 'Exam-day travel settings (including place names)' },
  dse_exam_planner_v1: { zh: '考試日科目、清單同備忘', en: 'Exam-day subjects, checklists and memo' },
  'dse-theme': { zh: '主題（深淺色）', en: 'Theme (light or dark)' },
  'dse-notes-font-scale': { zh: '筆記字級', en: 'Notes text size' },
  dse_answer_sound: { zh: '答題音效開關', en: 'Answer sound toggle' },
  dse_quiet_mode: { zh: '安靜模式', en: 'Quiet mode' },
  dse_rest_days: { zh: '休息日', en: 'Rest days' },
  dse_no_motion: { zh: '減少動態', en: 'Reduced motion' },
  dse_focus_light: { zh: '專注燈光', en: 'Focus light' },
  dse_contrast_more: { zh: '加強對比', en: 'Stronger contrast' },
  dse_sensei_prefs: { zh: '閱讀語氣偏好', en: 'Reading-tone preferences' },
  dse_sync_extra_ts: { zh: '同步項目本機改動時間記號', en: 'Local change-time markers for synced items' },
  dse_own_cheers: { zh: '你寫過嘅打氣說話', en: 'Encouragement notes you wrote' },
  dse_good_today: { zh: '今日做得好嘅嘢', en: 'What went well today' },
  dse_focus_today: { zh: '今日想專注嘅嘢', en: "Today's focus" },
  dse_not_tonight_until: { zh: '「今晚唔溫」設定', en: '"Not tonight" setting' },
  dse_explain_always_full: { zh: '解析always攤開', en: 'Always expand explanations' },
  dse_locale: { zh: '語言選擇', en: 'Language preference' },
  dse_exam_countdown: { zh: '考期模式（首頁倒數）開關', en: 'Exam countdown on the home page' },
  dse_easy_font: { zh: '易讀字體開關', en: 'Easy-reading font toggle' },
  dse_font_size: { zh: '字級', en: 'Font size' },
  dse_line_height: { zh: '行距', en: 'Line height' },
  dse_letter_spacing: { zh: '字距', en: 'Letter spacing' },
  dse_reading_ruler: { zh: '閱讀尺開關', en: 'Reading ruler toggle' },
  dse_hide_timer: { zh: '隱藏計時器', en: 'Hide the timer' },
  dse_question_timer: { zh: '逐題計時設定（可選，預設關）', en: 'Per-question timer setting (optional, off by default)' },
  dse_session_timer: { zh: '單節倒數設定（可選，預設關）', en: 'Session countdown setting (optional, off by default)' },
  dse_timer_choice: { zh: '你喺呢部機揀過顯示計時器', en: 'You chose to show the timer on this device' },
  dse_settings_sync: { zh: '閱讀設定同步開關', en: 'Settings sync switch' },
  dse_relax_sensory_pref: { zh: '呼吸空間感官偏好', en: 'Breathing Space sensory preference' },
  dse_sync_owner: { zh: '上次同步嘅帳戶', en: 'Account last synced with' },
  dse_synced_at: { zh: '上次同步時間', en: 'Last sync time' },
  dse_updated_at: { zh: '本機最後改動時間', en: 'Last local change' },
  dse_quote_seen: { zh: '睇過嘅金句', en: 'Quotes already shown' },
  dse_today_nudge: { zh: '今日提示紀錄', en: "Today's nudge record" },
  dse_nudged_at: { zh: '上次提示時間', en: 'Last nudge time' },
}

interface Row { key: string; bytes: number; cloud: boolean }

const fmtBytes = (b: number) => (b < 1024 ? `${b} B` : `${(b / 1024).toFixed(1)} KB`)

export default function StoredDataInspector() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const [rows, setRows] = useState<Row[] | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)

  const scan = useCallback(() => {
    if (typeof window === 'undefined') return
    const out: Row[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !(key.startsWith('dse_') || key.startsWith('dse-'))) continue
      const val = localStorage.getItem(key) ?? ''
      out.push({
        key,
        bytes: new Blob([val]).size,
        cloud: (CLOUD_KEYS as readonly string[]).includes(key),
      })
    }
    out.sort((a, b) => Number(b.cloud) - Number(a.cloud) || b.bytes - a.bytes)
    setRows(out)
  }, [])

  useEffect(scan, [scan])

  const remove = (key: string) => {
    // 刪除要同步：草稿／日誌／筆記收藏留墓碑，唔可以俾雲端舊副本復活。
    tombstoneLocalDelete(key)
    localStorage.removeItem(key)
    if ((CLOUD_KEYS as readonly string[]).includes(key)) markSyncExtraChanged(key)
    setConfirming(null)
    scan()
  }

  if (rows === null) return null

  const total = rows.reduce((s, r) => s + r.bytes, 0)
  const cloudCount = rows.filter((r) => r.cloud).length

  return (
    <section className="bg-surface-raised border border-line rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h2 className="text-lg font-medium text-ink">
          {en ? 'What is actually stored on this device' : '呢部裝置實際存咗啲乜'}
        </h2>
        <button
          onClick={scan}
          className="min-h-11 min-w-11 flex items-center justify-center text-ink-muted hover:text-accent transition-colors"
          aria-label={en ? 'Rescan' : '重新掃描'}
        >
          <RefreshCw size={15} aria-hidden />
        </button>
      </div>
      <p className="text-xs text-ink-muted leading-relaxed mb-5">
        {en
          ? `Read live from this browser's storage — not a list we wrote in advance. ${rows.length} items, ${fmtBytes(total)} in total.`
          : `即場由你部瀏覽器讀出，唔係我哋預先寫好嘅清單。共 ${rows.length} 項，${fmtBytes(total)}。`}
      </p>

      {rows.length === 0 ? (
        <p className="text-sm text-ink-soft">
          {en ? 'Nothing stored yet — do a practice set and come back.' : '暫時乜都冇 —— 做一份卷再返嚟睇。'}
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => {
            const label = LABELS[r.key]
            return (
              <li key={r.key} className="flex items-start gap-3 border border-line rounded-xl px-3 py-2.5">
                <span className="shrink-0 mt-0.5" title={r.cloud ? (en ? 'Uploaded when signed in' : '登入後會上雲') : (en ? 'Never leaves this device' : '永不離開本機')}>
                  {r.cloud
                    ? <Cloud size={14} className="text-accent" aria-hidden />
                    : <CloudOff size={14} className="text-ink-muted" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-ink-soft">
                    {label ? (en ? label.en : label.zh) : (en ? 'Unclassified' : '未分類')}
                  </div>
                  <div className="text-xs text-ink-muted font-mono break-all">
                    {r.key} · {fmtBytes(r.bytes)}
                  </div>
                </div>
                {confirming === r.key ? (
                  <span className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => remove(r.key)}
                      className="min-h-11 px-2 text-xs text-rose hover:underline"
                    >
                      {en ? 'Delete' : '刪除'}
                    </button>
                    <button
                      onClick={() => setConfirming(null)}
                      className="min-h-11 px-2 text-xs text-ink-muted hover:underline"
                    >
                      {en ? 'Cancel' : '取消'}
                    </button>
                  </span>
                ) : (
                  <button
                    onClick={() => setConfirming(r.key)}
                    className="min-h-11 min-w-11 shrink-0 flex items-center justify-center text-ink-muted hover:text-rose transition-colors"
                    aria-label={en ? `Delete ${r.key}` : `刪除 ${r.key}`}
                  >
                    <Trash2 size={14} aria-hidden />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-xs text-ink-muted leading-relaxed mt-5 pt-4 border-t border-line">
        <Cloud size={11} className="inline text-accent mr-1 -mt-0.5" aria-hidden />
        {en
          ? `${cloudCount} of these sync — only after you sign in and agree to the current privacy policy, so your work follows you to another device. That includes writing-draft and logic-log text. Everything else, including time capsules, stays here.`
          : `以上有 ${cloudCount} 項會同步 —— 只喺你登入並同意現行私隱政策之後，目的係令你嘅嘢跟得到去另一部機，包括寫作草稿同邏輯日誌文字。其餘全部，包括時間囊，留喺呢部機。`}
      </p>
    </section>
  )
}
