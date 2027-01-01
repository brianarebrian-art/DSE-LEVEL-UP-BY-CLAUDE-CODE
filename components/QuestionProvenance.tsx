'use client'

import Link from 'next/link'
import { FLAGGED, type QualityFlag } from '@/data/qualityFlags'
import { isMachineRestored } from '@/data/questions/machine-restored-ids'
import { useLocale } from '@/lib/i18n'
import ReportQuestionButton from './ReportQuestionButton'
import { backfilledProvenance, provenanceLines, type QuestionProvenanceMeta } from '@/lib/questionProvenance'

// 題目來源披露 —— 答完之後喺解析區底部出現。
//
// ══ 要解決嘅懷疑 ══
// 學生對一個免費題庫嘅第一個問題係「啲題係咪求其作出嚟」。呢個懷疑好合理，
// 而且唔係靠一句「專家審核」答得到 —— 越係含糊嘅保證，越似冇嘢喺後面。
//
// ══ 點解兩種狀態都要出，唔可以只喺有紀錄嗰啲貼章 ══
// 5,201 條 live 題入面得 95 條（1.83%）有實名逐題審批紀錄。若只喺嗰 95 條貼
// 「已審核」而其餘沉默，等於暗示其餘嘅有嘢瞞住。所以兩邊都出，而冇實名紀錄
// 嗰邊【講佢實際過咗咩閘】而唔係講佢欠咩 —— 自動閘唔係冇嘢，只係唔係人審。
//
// 呢度顯示嘅每一個字都對得返 repo 入面嘅 decisions.json，任何人 clone 落嚟查得到。
//
// ══ 2026-08-21 加報錯 ══
// 「你可以查我哋」講完之後，跟住一定要有「你可以話我哋知我哋錯咗」，否則個披露
// 就只係單向嘅。舊嘅報錯入口喺已刪除嘅影子溫書室裏面，隨個牆一齊冇咗。
//
// 同日稍後：報錯由呢度嘅一條 mailto 連結抽成 `ReportQuestionButton` ——
// 原因係 mailto 喺冇設定郵件程式嘅裝置上完全靜默，撳落去乜都唔會發生。
// 新元件永遠攤開報告全文，加埋分類同複製退路，而且標記／錯題頁一樣用得。

// ══ 2026-09-15：由兩個狀態變三個 —— 實名審批 ／ 機檢通過 ／ 待核 ══
// 「待核」唔係「未審」嘅代名詞。上線題全部 promote 過，一個泛指未審嘅狀態係冇成員
// 嘅，加一個永遠唔會出現嘅顏色係假透明。呢度嘅待核只畀 data/qualityFlags.ts 入面、
// 【機器已經驗出具體問題、仲未有人手修正】嘅題，而且直接講出係咩問題 ——
// 學生知道嗰題解析入面「第二項」嗰句唔可以信，比一個籠統嘅警告有用得多。
//
// 按介面語言分：posref 只影響中文介面顯示嘅解析；posref-en 只影響英文介面。
// 一個用中文介面嘅學生，唔應該因為英文版有問題而見到「待核」。
// （「英文欄混中文」冇列入 —— 抽樣發現好多係刻意中英對照，見 gen-quality-flags.mts 檔頭。）
// 2026-09-25: the named review records were deleted on Yuna's instruction, so the
// "reviewed one-by-one by <name>" state no longer exists. Two states remain:
// automated checks, and pending (a specific problem found but not yet fixed).
const ZH_FLAGS: QualityFlag[] = ['posref']
const EN_FLAGS: QualityFlag[] = ['posref-en']

export default function QuestionProvenance({ questionId, displayId, subjectId, year, meta }: { questionId: string; displayId?: string; subjectId?: string; year?: number; meta?: QuestionProvenanceMeta }) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const pending = (FLAGGED[questionId] ?? []).filter((f) => (en ? EN_FLAGS : ZH_FLAGS).includes(f))
  const machineRestored = isMachineRestored(questionId)

  return (
    <div className="mt-3 border-t border-gold/15 pt-3">
      {/* 2026-09-30（UX 循環 LOOP 12，P1-G）：顯示題號，學生向老師或我哋提問時可以直接引用。
          D6：考綱版本同本科題庫更新日期回填顯示並標明範圍；/transparency#provenance 有說明。 */}
      {displayId ? (
        <p className="mb-1 text-xs text-ink-muted">
          {en ? 'Question ID ' : '題號 '}
          <span className="font-mono select-all text-ink-soft">{displayId}</span>
        </p>
      ) : null}
      {provenanceLines(meta ?? backfilledProvenance(subjectId, year, pending.length ? 'pending-fix' : machineRestored ? 'machine-recomputed' : 'machine-checked'), en).map((line) => (
        <p key={line} className="mb-0.5 text-xs leading-relaxed text-ink-muted">{line}</p>
      ))}
      <p className="text-xs text-ink-muted leading-relaxed">
        {/* 色點係裝飾（aria-hidden）—— 狀態由後面嘅文字表達，唔靠顏色（WCAG 1.4.1）。 */}
        <span
          aria-hidden
          className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle ${
            pending.length ? 'bg-gold' : 'bg-ink-soft'
          }`}
        />
        {pending.length ? (
          <>
            <span className="text-gold font-medium">{en ? 'Pending review' : '待核'}</span>
            {' — '}
            {pending.includes('posref') &&
              '本題解析有一句用位置講選項（例如「第二項」、“the first option”）。選項每次都會洗牌，嗰句可能指錯 —— 請以選項內容為準。'}
            {pending.includes('posref-en') &&
              'The explanation refers to an option by position (e.g. “the second option”). Options are shuffled, so that reference may point to the wrong one — go by the option’s wording. '}
            {en ? 'Our checks found this; a person has not fixed it yet.' : '係機器驗出嚟嘅，仲未有人手修正。'}
          </>
        ) : (
          <>
            <span className="text-ink-soft font-medium">
              {en ? 'AI-assisted draft, automated checks only' : 'AI 協作初稿，經自動檢查'}
            </span>
            {' — '}
            {en
              ? 'terminology and register, structure and difficulty mix, format and completeness. No registered-teacher review.'
              : '術語與書面語、結構與難度比例、格式與材料齊備。未經註冊教師審定。'}
          </>
        )}
        {' '}
        <Link href="/transparency#provenance" className="text-accent hover:underline">
          {en ? 'What this means' : '呢個代表咩'}
        </Link>
        <span className="mx-1.5 text-ink-faint" aria-hidden>
          ·
        </span>
        <ReportQuestionButton questionId={questionId} />
      </p>
      {machineRestored && (
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          {en
            ? 'Not checked item by item. A program recomputed this item. It is left out of the default practice pool.'
            : '未人手覆核。程式重新計過呢條，預設練習唔會出呢條。'}
        </p>
      )}
    </div>
  )
}
