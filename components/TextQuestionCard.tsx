'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Lightbulb, Flag } from 'lucide-react'
import MathText from '@/components/MathText'
import QuestionMedia from '@/components/QuestionMedia'
import ExplanationBody, { stripRedundantHeading } from '@/components/ExplanationBody'
import { useLocale } from '@/lib/i18n'
import { practiceText } from '@/lib/localePreference'
import type { TextQuestion } from '@/data/questions/types'
import { fetchWrittenKey } from '@/lib/practice/checkClient'
import { clearWrittenDraft, loadWrittenDraft, saveWrittenDraft } from '@/lib/writtenDraft'
import TableQuestionInput, { isRenderableTable } from '@/components/TableQuestionInput'
import InteractiveQuestionInput, {
  isRenderableCloze,
  isRenderableLabelling,
  isRenderableMatching,
  isRenderableNoteTaking,
  isRenderableOrdering,
  isRenderableTrueFalse,
} from '@/components/InteractiveQuestionInput'
import WrittenFormatInput, {
  isRenderableCode,
  isRenderableDrawing,
  isRenderableStaffNotation,
  isRenderableStimulus,
} from '@/components/WrittenFormatInput'
import type { WrittenKeyResult } from '@/lib/practice/publicQuestion'
import WrittenMarkingChecklist from '@/components/WrittenMarkingChecklist'
import WrittenFormSupport from '@/components/gap-repair/WrittenFormSupport'
import { readBlueprint } from '@/lib/gap-repair/blueprint'
import { taskFormLabel } from '@/lib/gap-repair/taxonomy'

// 文字題 — a short free-text answer. HONESTY RULE: we never claim to auto-grade. After
// the student submits, we reveal the reference answer and they self-mark. The result is
// passed up via onResult so the host can log it (reverseLog / topicStats).
//
// ── 2026-07-31 接線（Brian 拍板）───────────────────────────────────────────────
// 本組件由 2026-07-01 起一直冇被 import 過。今次接線同時做兩件事：
//
// 1. 全面改用語意 token。原本寫死深色（bg-slate-900 / text-slate-*），喺 Light
//    主題下會變成一塊突兀嘅深色島。現時跟主題走，兩個主題都過 WCAG AA。
//
// 2. 「答錯」按憲章大愛紅線改寫。原本係 ✗ XCircle + 「我錯咗」+「已記錄：答錯」——
//    憲章明文禁大紅交叉同打擊自信字眼，要求改為「再諗下💡／你發現咗一個新盲點」。
//    改用 💡 Lightbulb + 「未掌握到」，同 PracticeSession 既有語氣一致。
//    注意：呢個係【學生自己講】嘅，唔係機器判佢錯 —— 措辭更加唔應該似判決。
export default function TextQuestionCard({
  q,
  onResult,
}: {
  q: TextQuestion
  onResult?: (a: 'correct' | 'wrong') => void
}) {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, e?: string) => (en && e ? e : zh)

 const [restoredDraft] = useState(() => loadWrittenDraft(q.id))
 const [value, setValue] = useState(restoredDraft?.value ?? '')
  const [tableValues, setTableValues] = useState<Record<string, string>>(restoredDraft?.table ?? {})
  // 表格題：用逐格輸入；唔識嘅子格式 fallback 純文字自評，唔好爛題。
  const tableSpec = q.format === 'table' ? (en && q.tableEn ? q.tableEn : q.table) : undefined
  const isTable = isRenderableTable(tableSpec)
  const hasTableInput = Object.values(tableValues).some((v) => v.trim().length > 0)
  // 配對／填空／真假：逐項輸入，server 逐項判分；結構唔啱 fallback 純文字自評。
  const [interactiveValues, setInteractiveValues] = useState<Record<string, string>>(restoredDraft?.interactive ?? {})
  const interactiveFormat =
    q.format === 'matching' ||
    q.format === 'cloze' ||
    q.format === 'true_false' ||
    q.format === 'ordering' ||
    q.format === 'labelling' ||
    q.format === 'note_taking'
      ? q.format
      : undefined
  const matchingSpec = interactiveFormat === 'matching' ? (en && q.matchingEn ? q.matchingEn : q.matching) : undefined
  const clozeSpec = interactiveFormat === 'cloze' ? (en && q.clozeEn ? q.clozeEn : q.cloze) : undefined
  const trueFalseSpec =
    interactiveFormat === 'true_false' ? (en && q.trueFalseEn ? q.trueFalseEn : q.trueFalse) : undefined
  const orderingSpec =
    interactiveFormat === 'ordering' ? (en && q.orderingEn ? q.orderingEn : q.ordering) : undefined
  const labellingSpec =
    interactiveFormat === 'labelling' ? (en && q.labellingEn ? q.labellingEn : q.labelling) : undefined
  const noteTakingSpec =
    interactiveFormat === 'note_taking'
      ? en && q.noteTakingEn
        ? q.noteTakingEn
        : q.noteTaking
      : undefined
  const isInteractive =
    (interactiveFormat === 'matching' && isRenderableMatching(matchingSpec)) ||
    (interactiveFormat === 'cloze' && isRenderableCloze(clozeSpec)) ||
    (interactiveFormat === 'true_false' && isRenderableTrueFalse(trueFalseSpec)) ||
    (interactiveFormat === 'ordering' && isRenderableOrdering(orderingSpec)) ||
    (interactiveFormat === 'labelling' && isRenderableLabelling(labellingSpec)) ||
    (interactiveFormat === 'note_taking' && isRenderableNoteTaking(noteTakingSpec))
  const hasInteractiveInput = Object.values(interactiveValues).some((v) => v.trim().length > 0)
  // 繪圖／材料／程式碼／五線譜：逐項輸入，server 判分（drawing 自評）；
  // 結構唔啱 fallback 純文字自評。
  const [writtenValues, setWrittenValues] = useState<Record<string, string>>(restoredDraft?.written ?? {})
  const writtenFormat =
    q.format === 'drawing' ||
    q.format === 'stimulus' ||
    q.format === 'code' ||
    q.format === 'staff_notation'
      ? q.format
      : undefined
  const drawingSpec = writtenFormat === 'drawing' ? (en && q.drawingEn ? q.drawingEn : q.drawing) : undefined
  const stimulusSpec = writtenFormat === 'stimulus' ? (en && q.stimulusEn ? q.stimulusEn : q.stimulus) : undefined
  const codeSpec = writtenFormat === 'code' ? (en && q.codeEn ? q.codeEn : q.code) : undefined
  const staffSpec =
    writtenFormat === 'staff_notation' ? (en && q.staffNotationEn ? q.staffNotationEn : q.staffNotation) : undefined
  const isWrittenFormat =
    (writtenFormat === 'drawing' && isRenderableDrawing(drawingSpec)) ||
    (writtenFormat === 'stimulus' && isRenderableStimulus(stimulusSpec)) ||
    (writtenFormat === 'code' && isRenderableCode(codeSpec)) ||
    (writtenFormat === 'staff_notation' && isRenderableStaffNotation(staffSpec))
  const hasWrittenInput = Object.values(writtenValues).some((v) => v.trim().length > 0)
 const [submitted, setSubmitted] = useState(false)
  // 防呆：輸入即自動存本機草稿，誤撳離開唔唔見；提交後清除。永不上雲。
  useEffect(() => {
    if (submitted) clearWrittenDraft(q.id)
    else saveWrittenDraft(q.id, { value, table: tableValues, interactive: interactiveValues, written: writtenValues })
  }, [q.id, submitted, value, tableValues, interactiveValues, writtenValues])
 const [marked, setMarked] = useState<'correct' | 'wrong' | null>(null)
 const [opening, setOpening] = useState(false)
 const [openError, setOpenError] = useState<string | null>(null)
 const [key, setKey] = useState<WrittenKeyResult | null>(
   q.referenceAnswer
     ? { referenceAnswer: q.referenceAnswer, referenceAnswerEn: q.referenceAnswerEn, markingScheme: q.markingScheme, markingSchemeEn: q.markingSchemeEn, explanation: q.explanation, explanationEn: q.explanationEn }
     : null,
 )

  const mark = (a: 'correct' | 'wrong') => {
    if (marked) return
    setMarked(a)
    onResult?.(a)
  }

  const reportHref = `mailto:dselevelup@gmail.com?subject=${encodeURIComponent(
 `[${en ? 'Question report' : '題目回報'}] ${q.id}`,
 )}&body=${encodeURIComponent(en ? 'I disagree with the reference answer because:\n' : '我對這題參考答案有不同看法，因為：\n')}`

  return (
    <div className="bg-surface-raised border border-line rounded-2xl p-4 sm:p-6">
      {/* 題型標籤 */}
      <div className="flex items-center gap-2 mb-3">
 <span className="text-xs font-bold tracking-wide text-gold bg-surface-sunken border border-gold/30 rounded-full px-2.5 py-1">
          {en ? 'Text answer' : '文字題'}
        </span>
 <span className="text-xs text-ink-muted">{tr(q.frameworkZh, q.frameworkEn)}</span>
        {readBlueprint(q) ? (
          <span className="text-xs text-ink-muted">{taskFormLabel(readBlueprint(q)!.task_form, en)}</span>
        ) : null}
 </div>

      <WrittenFormSupport question={q} submitted={submitted} />

 <div className="text-sm sm:text-base text-ink leading-relaxed mb-4 whitespace-pre-line">
 <MathText>{practiceText(q.subject, q.content, q.contentEn, locale)}</MathText>
 </div>
      <QuestionMedia image={q.image} en={en} />

      {isWrittenFormat && writtenFormat ? (
        <div className="mb-3">
          {submitted && key?.writtenFormatResult ? (
            <div className="text-xs text-ink-muted mb-1">
              {writtenFormat === 'drawing'
                ? en
                  ? 'Self-mark against the reference points below (no AI image marking).'
                  : '對照下面參考要點逐項自評（並非 AI 判圖）。'
                : en
                  ? `Items: ${key.writtenFormatResult.awardedMarks} / ${key.writtenFormatResult.totalMarks} marks${key.writtenFormatResult.selfMarkMarks ? ` (${key.writtenFormatResult.selfMarkMarks} to self-check)` : ''}`
                  : `逐項：${key.writtenFormatResult.awardedMarks} / ${key.writtenFormatResult.totalMarks} 分${key.writtenFormatResult.selfMarkMarks ? `（另有 ${key.writtenFormatResult.selfMarkMarks} 分自己對）` : ''}`}
            </div>
          ) : null}
          {/* 同一實例跨提交保留，繪圖畫布唔會因提交而洗走；提交後先換入
              含答案鍵／參考要點嘅完整規格並停用輸入。 */}
          <WrittenFormatInput
            format={writtenFormat}
            drawing={submitted && key ? (en && key.drawingEn ? key.drawingEn : key.drawing ?? drawingSpec) : drawingSpec}
            stimulus={submitted && key ? (en && key.stimulusEn ? key.stimulusEn : key.stimulus ?? stimulusSpec) : stimulusSpec}
            code={submitted && key ? (en && key.codeEn ? key.codeEn : key.code ?? codeSpec) : codeSpec}
            staffNotation={
              submitted && key
                ? en && key.staffNotationEn
                  ? key.staffNotationEn
                  : key.staffNotation ?? staffSpec
                : staffSpec
            }
            en={en}
            values={writtenValues}
            onChange={(k, v) => setWrittenValues((prev) => ({ ...prev, [k]: v }))}
            disabled={submitted}
            result={submitted ? key?.writtenFormatResult : undefined}
          />
        </div>
      ) : null}

      {!submitted ? (
        <>
 {isTable && tableSpec ? (
            <div className="mb-3">
              <TableQuestionInput
                table={tableSpec}
                en={en}
                values={tableValues}
                onChange={(k, v) => setTableValues((prev) => ({ ...prev, [k]: v }))}
              />
            </div>
          ) : null}
          {isInteractive && interactiveFormat ? (
            <div className="mb-3">
              <InteractiveQuestionInput
                format={interactiveFormat}
                matching={matchingSpec}
                cloze={clozeSpec}
                trueFalse={trueFalseSpec}
                ordering={orderingSpec}
                labelling={labellingSpec}
                noteTaking={noteTakingSpec}
                en={en}
                values={interactiveValues}
                onChange={(k, v) => setInteractiveValues((prev) => ({ ...prev, [k]: v }))}
              />
            </div>
          ) : null}
 {restoredDraft && !submitted ? (
            <p role="status" className="mb-2 text-xs text-ink-muted">
              {en ? 'Your earlier draft on this device has been restored.' : '已恢復你之前喺呢部裝置寫低嘅草稿。'}
            </p>
          ) : null}
 <textarea
            rows={2}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={en ? 'Type your answer…' : '輸入你嘅答案...'}
            aria-label={en ? 'Your answer' : '你嘅答案'}
            className="w-full bg-surface-sunken border border-line-strong focus:border-accent outline-none rounded-xl px-3 py-2.5 text-sm text-ink-soft placeholder:text-ink-muted resize-none"
          />
 <button
            onClick={() => {
              if ((!value.trim() && !hasTableInput && !hasInteractiveInput && !hasWrittenInput) || opening) return
              if (key && !isWrittenFormat) {
                setSubmitted(true)
                return
              }
              setOpening(true)
              setOpenError(null)
              void fetchWrittenKey(
                  q.subject,
                  q.id,
                  value,
                  isTable ? tableValues : undefined,
                  isInteractive ? interactiveValues : undefined,
                  isWrittenFormat ? writtenValues : undefined,
                )
                .then((revealed) => {
                  setKey(revealed)
                  setSubmitted(true)
                })
                .catch(() => {
                  setOpenError(en
                    ? 'The reference answer could not be loaded. Your answer is still here — try again.'
                    : '參考答案暫時載入唔到。你嘅答案仲在，可以再提交。')
                })
                .finally(() => setOpening(false))
            }}
            disabled={(!value.trim() && !hasTableInput && !hasInteractiveInput && !hasWrittenInput) || opening}
            aria-busy={opening}
            className="mt-3 w-full min-h-11 bg-accent-strong hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-on-accent font-bold py-3 rounded-xl transition-colors"
          >
            {opening ? (en ? 'Loading the reference answer…' : '載入參考答案…') : (en ? 'Submit' : '提交')}
          </button>
          {openError && <p role="status" className="mt-2 text-sm text-ink-muted">{openError}</p>}
 </>
 ) : (
 <>
          {/* Student's answer echo */}
          <div className="text-xs text-ink-muted mb-1">{en ? 'Your answer' : '你嘅答案'}</div>
 <div className="text-sm text-ink-soft bg-surface-sunken rounded-lg px-3 py-2 mb-4 whitespace-pre-wrap break-words">
            {value}
          </div>

          {isTable && tableSpec && key?.tableResult ? (
            <div className="mb-4">
              <div className="text-xs text-ink-muted mb-1">
                {en
                  ? `Table cells: ${key.tableResult.awardedMarks} / ${key.tableResult.totalMarks} marks${key.tableResult.selfMarkMarks ? ` (${key.tableResult.selfMarkMarks} to self-check)` : ''}`
                  : `表格逐格：${key.tableResult.awardedMarks} / ${key.tableResult.totalMarks} 分${key.tableResult.selfMarkMarks ? `（另有 ${key.tableResult.selfMarkMarks} 分自己對）` : ''}`}
              </div>
              <TableQuestionInput
                table={tableSpec}
                en={en}
                values={tableValues}
                onChange={() => {}}
                disabled
                results={Object.fromEntries(
                  key.tableResult.cells.map((c) => [
                    `${c.rowKey}:${c.colKey}`,
                    { status: c.status, marksAwarded: c.marksAwarded, marks: c.marks, expected: c.expected },
                  ]),
                )}
              />
            </div>
          ) : null}

          {isInteractive && interactiveFormat && key?.interactiveResult ? (
            <div className="mb-4">
              <div className="text-xs text-ink-muted mb-1">
                {en
                  ? `Items: ${key.interactiveResult.awardedMarks} / ${key.interactiveResult.totalMarks} marks${key.interactiveResult.selfMarkMarks ? ` (${key.interactiveResult.selfMarkMarks} to self-check)` : ''}`
                  : `逐項：${key.interactiveResult.awardedMarks} / ${key.interactiveResult.totalMarks} 分${key.interactiveResult.selfMarkMarks ? `（另有 ${key.interactiveResult.selfMarkMarks} 分自己對）` : ''}`}
              </div>
              <InteractiveQuestionInput
                format={interactiveFormat}
                matching={matchingSpec}
                cloze={clozeSpec}
                trueFalse={trueFalseSpec}
                ordering={orderingSpec}
                labelling={labellingSpec}
                noteTaking={noteTakingSpec}
                en={en}
                values={interactiveValues}
                onChange={() => {}}
                disabled
                result={key.interactiveResult}
              />
            </div>
          ) : null}

          {/* 參考答案 —— 用青（accent）而唔用綠：全站冇綠 token，青本身係正向主色 */}
          <div className="rounded-xl border border-accent/30 bg-surface-sunken px-4 py-3 mb-3">
 <div className="text-xs text-accent font-bold mb-1">{en ? 'Reference answer' : '參考答案'}</div>
 <div className="text-sm text-ink-soft leading-relaxed whitespace-pre-line">
 <MathText>{stripRedundantHeading(practiceText(q.subject, key?.referenceAnswer ?? '', key?.referenceAnswerEn, locale))}</MathText>
 </div>
 </div>

          {(key?.explanation || q.explanation) && (
            <div className="text-sm text-ink-muted leading-relaxed mb-4 whitespace-pre-line">
 <ExplanationBody text={practiceText(q.subject, key?.explanation ?? q.explanation, key?.explanationEn ?? q.explanationEn, locale)} />
 </div>
          )}

          <WrittenMarkingChecklist scheme={practiceText(q.subject, key?.markingScheme ?? q.markingScheme, key?.markingSchemeEn ?? q.markingSchemeEn, locale)} en={en} />
          {/* 自評 —— 機器【永不】批改，由學生對照參考答案自己判斷 */}
          {marked === null ? (
            <div>
 <p className="text-sm text-ink-soft mb-2">
                {en ? 'Compare with the reference — did your answer match?' : '對照參考答案，你答中咗未？'}
              </p>
 <div className="grid grid-cols-2 gap-3">
 <button
                  onClick={() => mark('correct')}
 className="min-h-11 inline-flex items-center justify-center gap-2 border border-accent/40 bg-surface-sunken hover:bg-surface-sunken text-accent font-semibold py-2.5 rounded-xl transition-colors"
 >
 <CheckCircle2 size={16} aria-hidden /> {en ? 'It matches' : '大致對到'}
                </button>
 <button
                  onClick={() => mark('wrong')}
 className="min-h-11 inline-flex items-center justify-center gap-2 border border-gold/40 bg-surface-sunken hover:bg-surface-sunken text-gold font-semibold py-2.5 rounded-xl transition-colors"
 >
 <Lightbulb size={16} aria-hidden /> {en ? 'Not yet' : '未對到'}
                </button>
 </div>
 </div>
 ) : (
 <div className="text-sm text-ink-muted">
              {marked === 'correct'
                ? en ? ' Logged — your answer matched.' : ' 已記錄：大致對到'
                : en ? ' A new blind spot found — saved to your review.' : ' 你發現咗一個新盲點，已寫入你嘅溫習'}
            </div>
 )}

 <a
            href={reportHref}
            className="min-h-11 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-accent mt-4 transition-colors"
          >
 <Flag size={12} aria-hidden /> {en ? 'I disagree / report' : '我唔同意 / 回報'}
          </a>
 </>
 )}
 </div>
  )
}
