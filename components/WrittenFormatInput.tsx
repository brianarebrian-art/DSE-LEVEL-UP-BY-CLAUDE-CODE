'use client'

// 繪圖／材料／程式碼／五線譜學生輸入（2026-12-12 全筆試格式）。
// - drawing：觸控／滑鼠畫布（粗幼、清除），提交後顯示參考要點逐項自評，
//   唔扮 AI 判圖；畫作只留喺瀏覽器，唔上傳。
// - stimulus：材料固定顯示喺子題上方（原創 SVG 圖表／地圖／圖片），
//   子題 MC 按鈕／短答輸入；SVG 按闊度縮放，手機唔橫捲。
// - code：逐行填空＋預期輸出，唔執行任何程式碼（介面明示限制）。
// - staff_notation：原創樂譜 SVG 繪譜，無音頻、標明非聆聽練習。
// 答案鍵唔入學生 payload：呢度收到嘅 spec 提交前已經 toPublic* 剔除，
// 提交後先由 check 回完整規格顯示答案／要點。

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type {
  CodeSpec,
  DrawingSpec,
  StaffNotationSpec,
  StimulusSpec,
  StimulusSubQuestion,
} from '@/data/questions/types'
import type { WrittenFormatGrade } from '@/lib/practice/writtenFormatsGrading'
import { StaffSvg, StimulusSvg } from '@/components/PrintWrittenFormat'

export {
  isRenderableCode,
  isRenderableDrawing,
  isRenderableStaffNotation,
  isRenderableStimulus,
} from '@/components/PrintWrittenFormat'

export type WrittenFormatKind = 'drawing' | 'stimulus' | 'code' | 'staff_notation'

export interface WrittenFormatInputProps {
  format: WrittenFormatKind
  drawing?: DrawingSpec
  stimulus?: StimulusSpec
  code?: CodeSpec
  staffNotation?: StaffNotationSpec
  en?: boolean
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  disabled?: boolean
  result?: WrittenFormatGrade
}

function statusLabel(status: string, en?: boolean): string {
  if (status === 'correct') return en ? 'Correct' : '答啱'
  if (status === 'wrong') return en ? 'Not yet' : '未答啱'
  if (status === 'blank') return en ? 'Blank' : '未作答'
  return en ? 'Self-check' : '自己對'
}

function SubQuestionsInput({
  subQuestions,
  en,
  values,
  onChange,
  disabled,
  result,
}: {
  subQuestions: StimulusSubQuestion[]
  en?: boolean
  values: Record<string, string>
  onChange: (key: string, value: string) => void
  disabled?: boolean
  result?: WrittenFormatGrade
}) {
  return (
    <ol className="mt-3 space-y-4">
      {subQuestions.map((sub, i) => {
        const grade = result?.items.find((item) => item.key === sub.key)
        return (
          <li key={sub.key} className="w-full min-w-0">
            <p className="text-sm text-ink leading-relaxed">
              <span className="font-bold">({String.fromCharCode(97 + i)})</span> {sub.text}
              <span className="text-xs text-ink-muted">
                {' '}
                {en ? `(${sub.marks ?? 1} marks)` : `（${sub.marks ?? 1} 分）`}
              </span>
              {grade ? (
                <span className="text-xs font-semibold text-accent">
                  {' '}
                  {statusLabel(grade.status, en)} · {grade.marksAwarded}/{grade.marks}
                </span>
              ) : null}
            </p>
            {sub.kind === 'mc' && sub.options ? (
              <div className="mt-2 grid gap-2">
                {sub.options.map((option) => {
                  const selected = values[sub.key] === option
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={disabled}
                      aria-pressed={selected}
                      onClick={() => onChange(sub.key, option)}
                      className={`min-h-11 w-full min-w-0 touch-manipulation rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                        selected
                          ? 'border-accent bg-surface-sunken font-semibold text-accent'
                          : 'border-line-strong bg-surface-sunken text-ink-soft'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            ) : (
              <input
                type="text"
                value={values[sub.key] ?? ''}
                disabled={disabled}
                onChange={(e) => onChange(sub.key, e.target.value)}
                aria-label={sub.text}
                placeholder={en ? 'Your answer…' : '你嘅答案…'}
                className="mt-2 min-h-11 w-full min-w-0 rounded-xl border border-line-strong bg-surface-sunken px-3 py-2 text-sm text-ink-soft outline-none focus:border-accent"
              />
            )}
            {disabled && (sub.correct || sub.answer_text) ? (
              <p className="mt-1 text-sm text-ink-muted">
                {en ? 'Answer: ' : '答案：'}
                {sub.correct ?? sub.answer_text}
              </p>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

function DrawingInput({
  spec,
  en,
  onChange,
  disabled,
  result,
}: {
  spec: DrawingSpec
  en?: boolean
  onChange: (key: string, value: string) => void
  disabled?: boolean
  result?: WrittenFormatGrade
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const lastRef = useRef<{ x: number; y: number } | null>(null)
  const [width, setWidth] = useState(3)
  const [selfChecked, setSelfChecked] = useState<Record<string, boolean>>({})
  const canvasW = Math.min(900, Math.max(320, spec.canvas?.width ?? 640))
  const canvasH = Math.min(640, Math.max(240, spec.canvas?.height ?? 420))

  const paintBackground = (ctx: CanvasRenderingContext2D) => {
    ctx.save()
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvasW, canvasH)
    if (spec.canvas?.background === 'grid') {
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'
      ctx.lineWidth = 1
      for (let x = 0; x <= canvasW; x += 32) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, canvasH)
        ctx.stroke()
      }
      for (let y = 0; y <= canvasH; y += 32) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(canvasW, y)
        ctx.stroke()
      }
    }
    if (spec.canvas?.background === 'axes') {
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(48, 16)
      ctx.lineTo(48, canvasH - 40)
      ctx.lineTo(canvasW - 16, canvasH - 40)
      ctx.stroke()
    }
    ctx.restore()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) paintBackground(ctx)
    // 只喺掛載時畫底，唔好重渲染洗走學生畫作。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pointOf = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvasW,
      y: ((event.clientY - rect.top) / rect.height) * canvasH,
    }
  }

  const selfScore = (spec.checklist ?? []).reduce(
    (sum, item) => sum + (selfChecked[item.key] ? item.marks ?? 1 : 0),
    0,
  )

  return (
    <div className="w-full min-w-0">
      {spec.title ? <p className="text-sm font-semibold text-ink">{spec.title}</p> : null}
      {spec.prompt ? <p className="mt-1 text-sm text-ink-soft">{spec.prompt}</p> : null}
      <p className="mt-1 text-xs text-ink-muted">
        {en
          ? `Draw with touch or mouse (${spec.totalMarks ?? result?.totalMarks ?? ''} marks). Your drawing stays in this browser and is not uploaded. After submitting you self-mark against the reference points — there is no AI image marking.`
          : `用觸控或滑鼠繪畫（${spec.totalMarks ?? result?.totalMarks ?? ''} 分）。畫作只留喺呢個瀏覽器，唔會上傳。提交後對照參考要點逐項自評——並非 AI 判圖。`}
      </p>
      <canvas
        ref={canvasRef}
        width={canvasW}
        height={canvasH}
        role="img"
        aria-label={en ? 'Drawing canvas' : '繪圖畫布'}
        className="mt-2 block h-auto w-full max-w-full touch-none rounded-xl border border-line-strong bg-white"
        onPointerDown={(event) => {
          if (disabled) return
          event.currentTarget.setPointerCapture(event.pointerId)
          drawingRef.current = true
          lastRef.current = pointOf(event)
          onChange('__drawing', '1')
        }}
        onPointerMove={(event) => {
          if (disabled || !drawingRef.current) return
          const canvas = canvasRef.current
          const ctx = canvas?.getContext('2d')
          const last = lastRef.current
          if (!ctx || !last) return
          const point = pointOf(event)
          ctx.save()
          ctx.strokeStyle = '#1a1a1a'
          ctx.lineWidth = width
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.beginPath()
          ctx.moveTo(last.x, last.y)
          ctx.lineTo(point.x, point.y)
          ctx.stroke()
          ctx.restore()
          lastRef.current = point
        }}
        onPointerUp={() => {
          drawingRef.current = false
          lastRef.current = null
        }}
        onPointerCancel={() => {
          drawingRef.current = false
          lastRef.current = null
        }}
      />
      {!disabled ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[2, 4, 7].map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={width === w}
              onClick={() => setWidth(w)}
              className={`min-h-11 touch-manipulation rounded-xl border px-3 py-2 text-sm ${
                width === w
                  ? 'border-accent bg-surface-sunken font-semibold text-accent'
                  : 'border-line-strong bg-surface-sunken text-ink-soft'
              }`}
            >
              {en ? `Stroke ${w}` : `粗幼 ${w}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const ctx = canvasRef.current?.getContext('2d')
              if (ctx) paintBackground(ctx)
              onChange('__drawing', '')
            }}
            className="min-h-11 touch-manipulation rounded-xl border border-line-strong bg-surface-sunken px-3 py-2 text-sm text-ink-soft"
          >
            {en ? 'Clear' : '清除'}
          </button>
        </div>
      ) : null}
      {disabled && spec.checklist ? (
        <div className="mt-3 rounded-xl border border-accent/30 bg-surface-sunken px-4 py-3">
          <p className="text-xs font-bold text-accent">
            {en
              ? `Reference points — tick each one your drawing shows (self-mark ${selfScore} / ${result?.totalMarks ?? spec.totalMarks ?? 0})`
              : `參考要點——逐項剔選你幅圖做到嘅（自評 ${selfScore} / ${result?.totalMarks ?? spec.totalMarks ?? 0} 分）`}
          </p>
          <ul className="mt-2 space-y-2">
            {spec.checklist.map((item) => (
              <li key={item.key}>
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink-soft">
                  <input
                    type="checkbox"
                    checked={Boolean(selfChecked[item.key])}
                    onChange={(e) =>
                      setSelfChecked((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="h-5 w-5 shrink-0"
                  />
                  <span>
                    {item.text}
                    <span className="text-xs text-ink-muted">
                      {' '}
                      {en ? `(${item.marks ?? 1} marks)` : `（${item.marks ?? 1} 分）`}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}

export default function WrittenFormatInput({
  format,
  drawing,
  stimulus,
  code,
  staffNotation,
  en,
  values,
  onChange,
  disabled,
  result,
}: WrittenFormatInputProps) {
  if (format === 'drawing' && drawing) {
    return (
      <DrawingInput spec={drawing} en={en} onChange={onChange} disabled={disabled} result={result} />
    )
  }
  if (format === 'stimulus' && stimulus) {
    return (
      <div className="w-full min-w-0">
        {stimulus.title ? (
          <p className="text-sm font-semibold text-ink">{stimulus.title}</p>
        ) : null}
        {/* 材料固定顯示喺子題上方，SVG 按闊度縮放，手機唔橫捲。 */}
        <div className="mt-2 w-full min-w-0 rounded-xl border border-line bg-surface-sunken px-3 py-2 text-ink">
          {stimulus.stimulus.title ? (
            <p className="text-sm font-medium">{stimulus.stimulus.title}</p>
          ) : null}
          <StimulusSvg material={stimulus.stimulus} />
          {stimulus.stimulus.caption ? (
            <p className="text-xs text-ink-muted">{stimulus.stimulus.caption}</p>
          ) : null}
        </div>
        <SubQuestionsInput
          subQuestions={stimulus.subQuestions}
          en={en}
          values={values}
          onChange={onChange}
          disabled={disabled}
          result={result}
        />
      </div>
    )
  }
  if (format === 'code' && code) {
    return (
      <div className="w-full min-w-0">
        {code.title ? <p className="text-sm font-semibold text-ink">{code.title}</p> : null}
        <p className="mt-1 text-xs text-ink-muted">
          {en
            ? 'Code is not executed anywhere — marking checks the filled lines and expected output only, so it cannot verify that a program runs.'
            : '程式碼唔會喺任何地方被執行——判分只核對填空行同預期輸出，唔能夠驗證程式真係行得通。'}
        </p>
        <pre className="mt-2 w-full min-w-0 whitespace-pre-wrap break-words rounded-xl border border-line bg-surface-sunken p-3 font-mono text-sm text-ink">
          {code.starterCode}
        </pre>
        <ol className="mt-3 space-y-3">
          {code.blanks.map((blank, i) => {
            const grade = result?.items.find((item) => item.key === blank.key)
            return (
              <li key={blank.key} className="w-full min-w-0">
                <label className="text-sm text-ink">
                  <span className="font-bold">({i + 1})</span>{' '}
                  {blank.prompt ?? (en ? 'Fill in the blank' : '填寫空格')}
                  {blank.line ? (
                    <span className="text-xs text-ink-muted">
                      {' '}
                      {en ? `(line ${blank.line})` : `（第 ${blank.line} 行）`}
                    </span>
                  ) : null}
                  <span className="text-xs text-ink-muted">
                    {' '}
                    {en ? `(${blank.marks ?? 1} marks)` : `（${blank.marks ?? 1} 分）`}
                  </span>
                  {grade ? (
                    <span className="text-xs font-semibold text-accent">
                      {' '}
                      {statusLabel(grade.status, en)} · {grade.marksAwarded}/{grade.marks}
                    </span>
                  ) : null}
                </label>
                <input
                  type="text"
                  value={values[blank.key] ?? ''}
                  disabled={disabled}
                  onChange={(e) => onChange(blank.key, e.target.value)}
                  aria-label={blank.prompt ?? `blank ${i + 1}`}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-line-strong bg-surface-sunken px-3 py-2 font-mono text-sm text-ink-soft outline-none focus:border-accent"
                />
                {disabled && blank.answer_text ? (
                  <p className="mt-1 font-mono text-sm text-ink-muted">
                    {en ? 'Answer: ' : '答案：'}
                    {blank.answer_text}
                  </p>
                ) : null}
              </li>
            )
          })}
          {code.expectedOutput ? (
            <li className="w-full min-w-0">
              <label className="text-sm text-ink">
                <span className="font-bold">{en ? 'Expected output' : '預期輸出'}</span>
                <span className="text-xs text-ink-muted">
                  {' '}
                  {en
                    ? `(${code.expectedOutput.marks ?? 1} marks)`
                    : `（${code.expectedOutput.marks ?? 1} 分）`}
                </span>
                {result?.items.find((item) => item.key === '__output') ? (
                  <span className="text-xs font-semibold text-accent">
                    {' '}
                    {statusLabel(
                      result.items.find((item) => item.key === '__output')!.status,
                      en,
                    )}
                  </span>
                ) : null}
              </label>
              <input
                type="text"
                value={values['__output'] ?? ''}
                disabled={disabled}
                onChange={(e) => onChange('__output', e.target.value)}
                aria-label={en ? 'Expected output' : '預期輸出'}
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                className="mt-1 min-h-11 w-full min-w-0 rounded-xl border border-line-strong bg-surface-sunken px-3 py-2 font-mono text-sm text-ink-soft outline-none focus:border-accent"
              />
              {disabled && code.expectedOutput.answer_text ? (
                <p className="mt-1 font-mono text-sm text-ink-muted">
                  {en ? 'Answer: ' : '答案：'}
                  {code.expectedOutput.answer_text}
                </p>
              ) : null}
            </li>
          ) : null}
        </ol>
      </div>
    )
  }
  if (format === 'staff_notation' && staffNotation) {
    return (
      <div className="w-full min-w-0">
        {staffNotation.title ? (
          <p className="text-sm font-semibold text-ink">{staffNotation.title}</p>
        ) : null}
        <p className="mt-1 text-xs text-ink-muted">
          {en
            ? 'No audio — this is not a listening exercise.'
            : '無音頻——並非聆聽練習。'}
          {staffNotation.keySignature ? ` ${staffNotation.keySignature}` : ''}
        </p>
        <div className="mt-2 w-full min-w-0 rounded-xl border border-line bg-surface-sunken px-3 py-2 text-ink">
          <StaffSvg spec={staffNotation} en={en} />
        </div>
        <SubQuestionsInput
          subQuestions={staffNotation.subQuestions}
          en={en}
          values={values}
          onChange={onChange}
          disabled={disabled}
          result={result}
        />
      </div>
    )
  }
  return null
}
