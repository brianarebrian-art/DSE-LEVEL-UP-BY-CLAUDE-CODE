'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, Flag, Clock } from 'lucide-react'
import MathText from '@/components/MathText'
import QuestionMedia from '@/components/QuestionMedia'
import ExplanationBody, { stripRedundantHeading } from '@/components/ExplanationBody'
import { isGenericMarkingScale, isGenericWritingGuide } from '@/lib/genericWritingGuide'
// 第 3 週 · 引擎五之三：分步提示（只俾方向，唔收學生嘅字，結構上做唔到自動評分）
import StepHints from '@/components/StepHints'
import WrittenMarkingChecklist from '@/components/WrittenMarkingChecklist'
import { useLocale } from '@/lib/i18n'
import { practiceText } from '@/lib/localePreference'
import type { LongQuestion, SelfAssessment } from '@/data/questions/types'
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
import WrittenFormSupport from '@/components/gap-repair/WrittenFormSupport'
import { readBlueprint } from '@/lib/gap-repair/blueprint'
import { taskFormLabel } from '@/lib/gap-repair/taxonomy'

// 長題目 — multi-line structured working with optional live KaTeX preview. Same HONESTY
// rule: no auto-grading. After submit we reveal the model answer + marking scheme
// (collapsible) and the student self-assesses on a 3-level scale. onResult reports it up.
//
// ── 2026-07-31 接線（Brian 拍板）───────────────────────────────────────────────
// 本組件由 2026-07-01 起一直冇被 import 過。今次接線同時全面改用語意 token ——
// 原本寫死深色（bg-slate-900 / text-slate-*），喺 Light 主題下會變成一塊突兀嘅
// 深色島。現時跟主題走，兩個主題都過 WCAG AA。
//
// 三級自評用青／金／灰（accent／gold／line），刻意【唔用紅】：憲章禁大紅交叉，
// 而且呢個係學生自己講嘅評估，唔係機器判佢錯 —— 措辭同色彩都唔應該似判決。
type Level = Extract<SelfAssessment, 'full' | 'partial' | 'none'>

/** 自我檢查的四項（LOOP 33）。只供對照，不計分。 */
export const RUBRIC = [
  { key: 'content', zh: '內容完整：題目要求嘅部分都有答', en: 'Complete: every part of the question is answered' },
  { key: 'concept', zh: '概念正確：用詞同解釋冇錯', en: 'Correct concepts: terms and explanations are right' },
  { key: 'evidence', zh: '論點有證據：每個論點都有例子或數據支持', en: 'Supported: each point has an example or evidence' },
  { key: 'structure', zh: '結構清晰：分段、次序令人易明', en: 'Clear structure: paragraphs and order are easy to follow' },
] as const

export default function LongQuestionCard({
  q,
  onResult,
}: {
  q: LongQuestion
  onResult?: (level: Level) => void
}) {
  const { locale } = useLocale()
  const en = locale === 'en'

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
 const [level, setLevel] = useState<Level | null>(null)
  const [showAnswer, setShowAnswer] = useState(true)
  const [showScheme, setShowScheme] = useState(false)
  const [showWhy, setShowWhy] = useState(false)
  // 自我檢查清單（LOOP 33）：只幫學生對照，不儲存、不計分、不影響下面的自評。
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [opening, setOpening] = useState(false)
  const [openError, setOpenError] = useState<string | null>(null)
  const [key, setKey] = useState<WrittenKeyResult | null>(
    q.referenceAnswer
      ? {
          referenceAnswer: q.referenceAnswer,
          referenceAnswerEn: q.referenceAnswerEn,
          markingScheme: q.markingScheme,
          markingSchemeEn: q.markingSchemeEn,
          explanation: q.explanation,
          explanationEn: q.explanationEn,
        }
      : null,
  )

  const pick = (l: Level) => {
    if (level) return
    setLevel(l)
    onResult?.(l)
  }

  const reportHref = `mailto:dselevelup@gmail.com?subject=${encodeURIComponent(`[${en ? 'Question report' : '題目回報'}] ${q.id}`)}`

  const levels: { key: Level; zh: string; en: string; cls: string }[] = [
    // 2026-09-30（LOOP 33）：原文「完全掌握／仲未掌握」。自評比對的是參考答案，不是掌握程度。
    { key: 'full', zh: '大致對到', en: 'Mostly matches', cls: 'border-accent/40 bg-surface-sunken hover:bg-surface-sunken text-accent' },
    { key: 'partial', zh: '對到部分', en: 'Partly', cls: 'border-gold/40 bg-surface-sunken hover:bg-surface-sunken text-gold' },
    { key: 'none', zh: '未對到', en: 'Not yet', cls: 'border-line-strong bg-surface-sunken hover:bg-line text-ink-soft' },
  ]

  return (
    <div className="bg-surface-raised border border-line rounded-2xl p-4 sm:p-6">
      {/* 題型標籤 + 建議用時 */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
 <span className="text-xs font-bold tracking-wide text-gold bg-surface-sunken border border-gold/30 rounded-full px-2.5 py-1">
          {en ? 'Long response' : '長題目'}
        </span>
        {q.suggestedMinutes ? (
          <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
 <Clock size={12} aria-hidden /> {en ? `~${q.suggestedMinutes} min` : `建議用時 ${q.suggestedMinutes} 分鐘`}
          </span>
 ) : null}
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
          {/* 分步提示擺喺輸入框【之上】：學生卡住嗰陣係落筆之前，唔係寫完之後。
              預設收埋成一行細字，唔會搶走空白紙嘅位置。 */}
          <div className="mb-3">
 <StepHints subjectId={q.subject} />
 </div>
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
            rows={isTable || isInteractive ? 3 : 7}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={en ? 'Write your working… (LaTeX in $…$ renders below)' : '寫低你嘅步驟... （用 $…$ 打 LaTeX 會喺下面預覽）'}
            aria-label={en ? 'Your working' : '你嘅步驟'}
            className="w-full bg-surface-sunken border border-line-strong focus:border-accent outline-none rounded-xl px-3 py-2.5 text-sm text-ink-soft placeholder:text-ink-muted resize-y font-mono"
          />
          {/* Live KaTeX preview */}
          {value.includes('$') && (
            <div className="mt-2 rounded-lg border border-line bg-surface-sunken px-3 py-2">
 <div className="text-xs uppercase tracking-wide text-ink-muted mb-1">{en ? 'Preview' : '預覽'}</div>
 <div className="text-sm text-ink-soft leading-relaxed whitespace-pre-wrap">
 <MathText>{value}</MathText>
 </div>
 </div>
 )}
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
                    ? 'The model answer could not be loaded. Your writing is still here — try again.'
                    : '參考答案暫時載入唔到。你寫低嘅步驟仲在，可以再提交。')
                })
                .finally(() => setOpening(false))
            }}
            disabled={(!value.trim() && !hasTableInput && !hasInteractiveInput && !hasWrittenInput) || opening}
            aria-busy={opening}
            className="mt-3 w-full min-h-11 bg-accent-strong hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-on-accent font-bold py-3 rounded-xl transition-colors"
          >
            {opening ? (en ? 'Loading the model answer…' : '載入參考答案…') : (en ? 'Submit' : '提交')}
          </button>
          {openError && <p role="status" className="mt-2 text-sm text-ink-muted">{openError}</p>}
 </>
 ) : (
 <>
 <div className="text-xs text-ink-muted mb-1">{en ? 'Your working' : '你嘅作答'}</div>
 <div className="text-sm text-ink-soft bg-surface-sunken rounded-lg px-3 py-2 mb-4 whitespace-pre-wrap break-words">
 <MathText>{value}</MathText>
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

          {/* Model answer (collapsible) */}
          <button
            onClick={() => setShowAnswer((s) => !s)}
 className="w-full min-h-11 flex items-center justify-between text-left border border-accent/30 bg-accent/10 rounded-xl px-4 py-2.5 mb-2"
 >
 <span className="text-xs text-accent font-bold">{en ? 'Model answer' : '參考答案'}</span>
 <ChevronDown size={16} aria-hidden className={`text-accent transition-transform ${showAnswer ? 'rotate-180' : ''}`} />
 </button>
          {showAnswer && (
            <div className="text-sm text-ink-soft leading-relaxed px-4 pb-3 mb-2 whitespace-pre-line">
 <MathText>{stripRedundantHeading(practiceText(q.subject, key?.referenceAnswer ?? '', key?.referenceAnswerEn, locale))}</MathText>
 </div>
          )}

          {/* Marking scheme (collapsible) */}
          {(key?.markingScheme || q.markingScheme) && (
            <>
 <button
                onClick={() => setShowScheme((s) => !s)}
 className="w-full min-h-11 flex items-center justify-between text-left border border-line-strong bg-surface-sunken rounded-xl px-4 py-2.5 mb-2"
 >
 <span className="text-xs text-ink-soft font-bold">
                  {isGenericMarkingScale(practiceText(q.subject, key?.markingScheme ?? q.markingScheme, key?.markingSchemeEn ?? q.markingSchemeEn, locale))
                    ? (en ? 'Shared practice scale (not a mark scheme for this question)' : '各題共用嘅練習尺度（唔係呢題嘅評卷參考）')
                    : (en ? 'Marking scheme / step marks' : '評分準則 / 步驟分')}
                </span>
 <ChevronDown size={16} aria-hidden className={`text-ink-muted transition-transform ${showScheme ? 'rotate-180' : ''}`} />
 </button>
              {showScheme && (
                <div className="text-sm text-ink-soft leading-relaxed px-4 pb-3 mb-2 whitespace-pre-line">
 <MathText>{stripRedundantHeading(practiceText(q.subject, key?.markingScheme ?? q.markingScheme, key?.markingSchemeEn ?? q.markingSchemeEn, locale))}</MathText>
 </div>
 )}
 </>
          )}

          {/* 解題思路（collapsible）—— 同評分準則分開：準則答「點畀分」，思路答「點解要咁諗」。 */}
          {(key?.explanation || q.explanation) && (
            <>
 <button
                onClick={() => setShowWhy((s) => !s)}
 className="w-full min-h-11 flex items-center justify-between text-left border border-line-strong bg-surface-sunken rounded-xl px-4 py-2.5 mb-2"
 >
 <span className="text-xs text-ink-soft font-bold">
                  {isGenericWritingGuide(practiceText(q.subject, key?.explanation ?? q.explanation, key?.explanationEn ?? q.explanationEn, locale))
                    ? (en ? 'Shared self-check note' : '通用自評方向')
                    : (en ? 'How to think about it' : '解題思路')}
                </span>
 <ChevronDown size={16} aria-hidden className={`text-ink-muted transition-transform ${showWhy ? 'rotate-180' : ''}`} />
 </button>
              {showWhy && (
                <div className="text-sm text-ink-soft leading-relaxed px-4 pb-3 mb-2 whitespace-pre-line">
 <ExplanationBody text={practiceText(q.subject, key?.explanation ?? q.explanation ?? '', key?.explanationEn ?? q.explanationEn, locale)} />
 </div>
 )}
 </>
          )}

          <WrittenMarkingChecklist scheme={practiceText(q.subject, key?.markingScheme ?? q.markingScheme, key?.markingSchemeEn ?? q.markingSchemeEn, locale)} en={en} />
          {/* 通用自我檢查（LOOP 33）：同上面逐題得分點分開，唔扮逐題準則。 */}
          <fieldset className="mt-4 rounded-xl border border-line p-4">
 <legend className="px-1 text-sm font-medium text-ink">
              {en ? 'Shared self-check (not this question’s marking points)' : '通用自評方向（唔係呢題得分點）'}
            </legend>
 <p className="mb-2 text-xs text-ink-muted">
              {en
                ? 'This site does not mark written answers. Tick what your answer does, comparing it with the model answer and marking scheme. Nothing here is saved.'
                : '本站唔會幫你評分。對住參考答案同評分準則，剔低你嘅答案做到嘅項目。呢度唔會儲存。'}
            </p>
            {RUBRIC.map((r) => (
 <label key={r.key} className="flex min-h-11 items-center gap-3 text-sm text-ink-soft">
 <input
                  type="checkbox"
                  className="h-5 w-5 shrink-0 accent-[var(--color-accent-strong)]"
                  checked={!!checks[r.key]}
                  onChange={(e) => setChecks((c) => ({ ...c, [r.key]: e.target.checked }))}
                />
                {en ? r.en : r.zh}
              </label>
 ))}
 </fieldset>

          {/* 3-level self-assessment */}
          {level === null ? (
            <div className="mt-3">
 <p className="text-sm text-ink-soft mb-2">
                {en ? 'Overall, how close is your answer to the model answer?' : '整體嚟講，你嘅答案同參考答案有幾接近？'}
              </p>
 <div className="grid grid-cols-3 gap-2">
                {levels.map((l) => (
 <button
                    key={l.key}
                    onClick={() => pick(l.key)}
                    className={`min-h-11 text-sm font-semibold py-2.5 rounded-xl border transition-colors ${l.cls}`}
                  >
                    {en ? l.en : l.zh}
                  </button>
 ))}
 </div>
 </div>
 ) : (
 <div className="text-sm text-ink-muted mt-3">
              {en ? ' Self-assessment logged.' : ' 已記錄你嘅自評。'}
            </div>
 )}

 <a href={reportHref} className="min-h-11 inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-accent mt-4 transition-colors">
 <Flag size={12} aria-hidden /> {en ? 'I disagree / report' : '我唔同意 / 回報'}
          </a>
 </>
 )}
 </div>
  )
}
