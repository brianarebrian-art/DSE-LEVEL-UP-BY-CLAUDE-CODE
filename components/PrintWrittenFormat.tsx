// 繪圖／材料／程式碼／五線譜列印渲染（server-safe：無 hooks、無 'use client'）。
// blank —— 練習卷：繪圖空白框、材料＋子題留位、程式碼填空線、樂譜＋答題線。
// answer —— 答案卷：繪圖參考要點清單、子題答案、程式碼填空答案＋預期輸出。
// 結構守衛同 SVG 繪製（圖表／地圖／五線譜）放呢度，WrittenFormatInput
// （client）import 再用，兩邊共用同一份邏輯（跟 PrintInteractive 模式）。
// SVG 全部由結構化數據原創繪製，唔接受任意 SVG 字串，唔抄考評局材料／
// 指定曲目樂譜。五線譜無音頻，列印標明唔係聆聽練習。

import type {
  CodeSpec,
  DrawingSpec,
  StaffNotationSpec,
  StimulusMaterial,
  StimulusSpec,
  StimulusSubQuestion,
} from '@/data/questions/types'
import { isSafeStimulusImageSrc } from '@/lib/practice/writtenFormatsGrading'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function validSubQuestions(list: unknown): list is StimulusSubQuestion[] {
  if (!Array.isArray(list) || list.length === 0) return false
  const keys = new Set<string>()
  for (const entry of list) {
    if (!isRecord(entry)) return false
    if (typeof entry.key !== 'string' || entry.key === '' || keys.has(entry.key)) return false
    if (typeof entry.text !== 'string' || entry.text === '') return false
    if (entry.kind !== 'mc' && entry.kind !== 'short') return false
    if (entry.kind === 'mc') {
      if (
        !Array.isArray(entry.options) ||
        entry.options.length < 2 ||
        entry.options.some((o) => typeof o !== 'string' || o === '')
      ) {
        return false
      }
      // correct（答案卷先有）若存在必須係真實選項，唔好印錯答案。
      if (
        entry.correct !== undefined &&
        (typeof entry.correct !== 'string' || !entry.options.includes(entry.correct))
      ) {
        return false
      }
    }
    if (entry.marks !== undefined && (!isFiniteNumber(entry.marks) || entry.marks < 0)) {
      return false
    }
    keys.add(entry.key)
  }
  return true
}

export function isRenderableDrawing(spec: unknown): spec is DrawingSpec {
  if (!isRecord(spec)) return false
  if (spec.title !== undefined && typeof spec.title !== 'string') return false
  if (spec.prompt !== undefined && typeof spec.prompt !== 'string') return false
  if (spec.canvas !== undefined) {
    if (!isRecord(spec.canvas)) return false
    if (spec.canvas.width !== undefined && !isFiniteNumber(spec.canvas.width)) return false
    if (spec.canvas.height !== undefined && !isFiniteNumber(spec.canvas.height)) return false
    if (
      spec.canvas.background !== undefined &&
      spec.canvas.background !== 'blank' &&
      spec.canvas.background !== 'grid' &&
      spec.canvas.background !== 'axes'
    ) {
      return false
    }
  }
  // checklist 係答案鍵：學生版無、答案卷有；有就必須結構正確。
  if (spec.checklist !== undefined) {
    if (!Array.isArray(spec.checklist) || spec.checklist.length === 0) return false
    const keys = new Set<string>()
    for (const item of spec.checklist) {
      if (!isRecord(item)) return false
      if (typeof item.key !== 'string' || item.key === '' || keys.has(item.key)) return false
      if (typeof item.text !== 'string' || item.text === '') return false
      keys.add(item.key)
    }
  }
  return true
}

export function isRenderableStimulus(spec: unknown): spec is StimulusSpec {
  if (!isRecord(spec) || !isRecord(spec.stimulus)) return false
  const material = spec.stimulus
  if (material.kind !== 'chart' && material.kind !== 'map' && material.kind !== 'image') {
    return false
  }
  if (typeof material.alt !== 'string' || material.alt === '') return false
  if (material.kind === 'chart') {
    if (!isRecord(material.chart)) return false
    const chart = material.chart
    if (chart.type !== 'bar' && chart.type !== 'line') return false
    if (
      !Array.isArray(chart.labels) ||
      !Array.isArray(chart.values) ||
      chart.labels.length === 0 ||
      chart.labels.length !== chart.values.length ||
      chart.labels.some((l) => typeof l !== 'string') ||
      chart.values.some((v) => !isFiniteNumber(v))
    ) {
      return false
    }
  }
  if (material.kind === 'map') {
    if (!isRecord(material.map) || !Array.isArray(material.map.features)) return false
    if (material.map.features.length === 0) return false
    for (const feature of material.map.features) {
      if (!isRecord(feature)) return false
      if (typeof feature.label !== 'string' || feature.label === '') return false
      if (!isFiniteNumber(feature.x) || !isFiniteNumber(feature.y)) return false
    }
  }
  if (material.kind === 'image') {
    if (!isRecord(material.image) || typeof material.image.src !== 'string') return false
    // 只接受站內路徑或 https；//host 係外站（toPublicStimulus 已再過濾一次）。
    if (!isSafeStimulusImageSrc(material.image.src)) return false
  }
  return validSubQuestions(spec.subQuestions)
}

export function isRenderableCode(spec: unknown): spec is CodeSpec {
  if (!isRecord(spec)) return false
  if (spec.language !== 'pseudocode' && spec.language !== 'python' && spec.language !== 'javascript') {
    return false
  }
  if (typeof spec.starterCode !== 'string' || spec.starterCode === '') return false
  if (!Array.isArray(spec.blanks) || spec.blanks.length === 0) return false
  const keys = new Set<string>()
  for (const blank of spec.blanks) {
    if (!isRecord(blank)) return false
    if (typeof blank.key !== 'string' || blank.key === '' || keys.has(blank.key)) return false
    if (blank.marks !== undefined && (!isFiniteNumber(blank.marks) || blank.marks < 0)) {
      return false
    }
    keys.add(blank.key)
  }
  return true
}

const PITCH_RE = /^[A-G](#|b)?[0-8]$/

export function isRenderableStaffNotation(spec: unknown): spec is StaffNotationSpec {
  if (!isRecord(spec)) return false
  if (spec.clef !== 'treble' && spec.clef !== 'bass') return false
  if (!Array.isArray(spec.notes) || spec.notes.length === 0 || spec.notes.length > 64) {
    return false
  }
  for (const note of spec.notes) {
    if (!isRecord(note)) return false
    if (typeof note.pitch !== 'string' || !PITCH_RE.test(note.pitch)) return false
    if (
      note.duration !== 'whole' &&
      note.duration !== 'half' &&
      note.duration !== 'quarter' &&
      note.duration !== 'eighth'
    ) {
      return false
    }
  }
  return validSubQuestions(spec.subQuestions)
}

// ── SVG：圖表／地圖材料 ────────────────────────────────────────────────────

export function StimulusSvg({ material }: { material: StimulusMaterial }) {
  if (material.kind === 'image' && material.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={material.image.src}
        alt={material.alt}
        className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-lg bg-white object-contain print:max-h-[180mm]"
      />
    )
  }
  if (material.kind === 'map' && material.map) {
    const outline = material.map.outline
    return (
      <svg
        viewBox="0 0 640 420"
        role="img"
        aria-label={material.alt}
        className="w-full max-w-full h-auto"
      >
        {outline && outline.length >= 3 ? (
          <polygon
            points={outline.map((pt) => `${(pt.x / 100) * 640},${(pt.y / 100) * 420}`).join(' ')}
            fill="currentColor"
            fillOpacity={0.08}
            stroke="currentColor"
            strokeWidth={2}
          />
        ) : (
          <rect x={8} y={8} width={624} height={404} fill="none" stroke="currentColor" strokeWidth={1.5} />
        )}
        {material.map.features.map((feature) => {
          const cx = (feature.x / 100) * 640
          const cy = (feature.y / 100) * 420
          return (
            <g key={`${feature.label}-${feature.x}-${feature.y}`}>
              {feature.kind === 'area' ? (
                <rect x={cx - 26} y={cy - 16} width={52} height={32} fill="currentColor" fillOpacity={0.18} stroke="currentColor" />
              ) : (
                <circle cx={cx} cy={cy} r={6} fill="currentColor" />
              )}
              <text
                x={feature.x > 72 ? cx - 10 : cx + 10}
                y={cy + 4}
                fontSize={15}
                fill="currentColor"
                textAnchor={feature.x > 72 ? 'end' : 'start'}
              >
                {feature.label}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }
  const chart = material.chart
  if (!chart) return null
  const max = Math.max(...chart.values, 0)
  const min = Math.min(...chart.values, 0)
  const range = max - min || 1
  const plotW = 540
  const plotTop = 40
  const plotH = 260
  const baseY = plotTop + plotH
  const zeroY = baseY - ((0 - min) / range) * plotH
  const step = plotW / chart.labels.length
  const points = chart.values.map((value, i) => {
    const x = 70 + step * i + step / 2
    const y = baseY - ((value - min) / range) * plotH
    return { x, y, value, label: chart.labels[i] }
  })
  return (
    <svg
      viewBox="0 0 640 370"
      role="img"
      aria-label={material.alt}
      className="w-full max-w-full h-auto"
    >
      <line x1={60} y1={plotTop} x2={60} y2={baseY} stroke="currentColor" strokeWidth={1.5} />
      <line x1={60} y1={zeroY} x2={620} y2={zeroY} stroke="currentColor" strokeWidth={1.5} />
      {chart.unit ? (
        <text x={60} y={28} fontSize={14} fill="currentColor">
          {chart.seriesLabel ? `${chart.seriesLabel} (${chart.unit})` : chart.unit}
        </text>
      ) : null}
      {chart.type === 'line' ? (
        <>
          <polyline
            points={points.map((pt) => `${pt.x},${pt.y}`).join(' ')}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
          />
          {points.map((pt) => (
            <circle key={pt.label} cx={pt.x} cy={pt.y} r={4.5} fill="currentColor" />
          ))}
        </>
      ) : (
        points.map((pt) => (
          <rect
            key={pt.label}
            x={pt.x - step * 0.32}
            y={Math.min(pt.y, zeroY)}
            width={step * 0.64}
            height={Math.abs(zeroY - pt.y)}
            fill="currentColor"
            fillOpacity={0.55}
          />
        ))
      )}
      {points.map((pt) => (
        <g key={`label-${pt.label}`}>
          <text x={pt.x} y={pt.value < 0 ? pt.y + 18 : pt.y - 8} fontSize={14} textAnchor="middle" fill="currentColor">
            {pt.value}
          </text>
          <text x={pt.x} y={baseY + 22} fontSize={14} textAnchor="middle" fill="currentColor">
            {pt.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

// ── SVG：五線譜 ────────────────────────────────────────────────────────────

const LETTER_STEP: Record<string, number> = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }
const DURATION_WEIGHT = { whole: 4, half: 2, quarter: 1, eighth: 0.5 } as const

function pitchStep(pitch: string): number {
  const letter = pitch[0]
  const octave = Number(pitch[pitch.length - 1])
  return octave * 7 + (LETTER_STEP[letter] ?? 0)
}

export function StaffSvg({ spec, en }: { spec: StaffNotationSpec; en?: boolean }) {
  const lineGap = 16
  const topY = 70
  const bottomY = topY + lineGap * 4
  // 高音譜號底線 E4、低音譜號底線 G2。
  const bottomStep = spec.clef === 'treble' ? pitchStep('E4') : pitchStep('G2')
  const totalWeight = spec.notes.reduce((sum, note) => sum + DURATION_WEIGHT[note.duration], 0)
  const startX = 110
  const usableW = 500
  const weights = spec.notes.map((note) => DURATION_WEIGHT[note.duration])
  const prefixWeights = weights.reduce<number[]>(
    (acc, weight) => [...acc, (acc[acc.length - 1] ?? 0) + weight],
    [],
  )
  const placed = spec.notes.map((note, i) => {
    const weight = weights[i]
    const cursor = i === 0 ? 0 : prefixWeights[i - 1]
    const x = startX + ((cursor + weight / 2) / totalWeight) * usableW
    const step = pitchStep(note.pitch)
    const y = bottomY - (step - bottomStep) * (lineGap / 2)
    return { note, x, y, step }
  })
  const ledgerSteps = (step: number): number[] => {
    const out: number[] = []
    const topStep = bottomStep + 8
    if (step < bottomStep) {
      for (let s = bottomStep - 2; s >= step; s -= 2) {
        if (s < bottomStep) out.push(s)
      }
    }
    if (step > topStep) {
      for (let s = topStep + 2; s <= step; s += 2) {
        if (s > topStep) out.push(s)
      }
    }
    return out
  }
  return (
    <svg
      viewBox="0 0 640 210"
      role="img"
      aria-label={
        en
          ? `Original staff notation, ${spec.clef} clef, ${spec.notes.length} notes. No audio; not a listening exercise.`
          : `原創五線譜，${spec.clef === 'treble' ? '高音' : '低音'}譜號，共 ${spec.notes.length} 個音符。無音頻，並非聆聽練習。`
      }
      className="w-full max-w-full h-auto"
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={30}
          y1={topY + i * lineGap}
          x2={620}
          y2={topY + i * lineGap}
          stroke="currentColor"
          strokeWidth={1.4}
        />
      ))}
      <text x={38} y={bottomY + 6} fontSize={64} fill="currentColor">
        {spec.clef === 'treble' ? '𝄞' : '𝄢'}
      </text>
      {spec.timeSignature ? (
        <text x={88} y={topY + lineGap * 1.6} fontSize={22} fontWeight="bold" fill="currentColor">
          {spec.timeSignature}
        </text>
      ) : null}
      {placed.map(({ note, x, y, step }, i) => {
        const accidental = note.pitch.includes('#')
          ? '♯'
          : note.pitch.includes('b')
            ? '♭'
            : null
        const stemUp = step < bottomStep + 4
        const stemX = stemUp ? x + 9 : x - 9
        const stemEndY = stemUp ? y - 52 : y + 52
        const hollow = note.duration === 'whole' || note.duration === 'half'
        return (
          <g key={i}>
            {ledgerSteps(step).map((s) => (
              <line
                key={s}
                x1={x - 16}
                y1={bottomY - (s - bottomStep) * (lineGap / 2)}
                x2={x + 16}
                y2={bottomY - (s - bottomStep) * (lineGap / 2)}
                stroke="currentColor"
                strokeWidth={1.4}
              />
            ))}
            {accidental ? (
              <text x={x - 26} y={y + 6} fontSize={20} fill="currentColor">
                {accidental}
              </text>
            ) : null}
            <ellipse
              cx={x}
              cy={y}
              rx={10}
              ry={7}
              transform={`rotate(-18 ${x} ${y})`}
              fill={hollow ? 'none' : 'currentColor'}
              stroke="currentColor"
              strokeWidth={2}
            />
            {note.duration !== 'whole' ? (
              <line x1={stemX} y1={y} x2={stemX} y2={stemEndY} stroke="currentColor" strokeWidth={2} />
            ) : null}
            {note.duration === 'eighth' ? (
              <path
                d={`M ${stemX} ${stemEndY} q 14 6 10 22`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              />
            ) : null}
          </g>
        )
      })}
    </svg>
  )
}

// ── 列印渲染 ───────────────────────────────────────────────────────────────

export interface PrintWrittenFormatProps {
  format: 'drawing' | 'stimulus' | 'code' | 'staff_notation'
  drawing?: DrawingSpec
  stimulus?: StimulusSpec
  code?: CodeSpec
  staffNotation?: StaffNotationSpec
  mode: 'blank' | 'answer'
  en?: boolean
  /** 題幹文字：code 題幹已嵌入 starterCode 時唔重印（P0-2 去重）。 */
  stemText?: string
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** 作答橫線逐行渲染：跨頁時逐行移動，唔會切半行（P0-3）。 */
function RuledLines({ lines, className = '' }: { lines: number; className?: string }) {
  return (
    <div className={`paper-write-space ${className}`} aria-hidden>
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="exam-ruled-line"
          style={{ height: '28px', borderBottom: '1px solid #c9c9c9' }}
        />
      ))}
    </div>
  )
}

function SubQuestionsPrint({
  subQuestions,
  mode,
  en,
}: {
  subQuestions: StimulusSubQuestion[]
  mode: 'blank' | 'answer'
  en?: boolean
}) {
  return (
    <ol className="mt-3 space-y-4">
      {subQuestions.map((sub, i) => (
        <li key={sub.key} className="exam-subq">
          <p>
            <span className="font-bold">({LETTERS[i].toLowerCase()})</span> {sub.text}
            <span className="exam-sans text-sm text-neutral-600">
              {' '}
              {en ? `(${sub.marks ?? 1} marks)` : `（${sub.marks ?? 1} 分）`}
            </span>
          </p>
          {sub.kind === 'mc' && sub.options ? (
            <ul className="mt-1 space-y-1 pl-5">
              {sub.options.map((option, oi) => (
                <li key={oi}>
                  {LETTERS[oi]}. {option}
                  {mode === 'answer' && sub.correct === option ? (
                    <span className="exam-sans font-medium">
                      {' '}
                      {en ? '← answer' : '← 答案'}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : mode === 'blank' ? (
            <RuledLines lines={2} className="mt-2" />
          ) : (
            <p className="mt-1 pl-5">
              <span className="exam-sans font-medium">{en ? 'Answer' : '答案'}：</span>
              {sub.answer_text ?? sub.accept?.[0] ?? ''}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}

export default function PrintWrittenFormat({
  format,
  drawing,
  stimulus,
  code,
  staffNotation,
  mode,
  en,
  stemText,
}: PrintWrittenFormatProps) {
  if (format === 'drawing' && drawing) {
    const height = Math.min(520, Math.max(220, drawing.canvas?.height ?? 420))
    return (
      <div className="w-full min-w-0">
        {drawing.title ? <p className="exam-sans font-medium">{drawing.title}</p> : null}
        {drawing.prompt ? <p className="mt-1">{drawing.prompt}</p> : null}
        {mode === 'blank' ? (
          <div
            className="exam-subq mt-3 w-full border-2 border-neutral-700"
            style={{ height: `${height}px` }}
            aria-label={en ? 'Blank drawing box' : '空白繪圖框'}
          />
        ) : drawing.checklist ? (
          <div className="mt-2">
            <p className="exam-sans font-medium">
              {en
                ? 'Reference points (self-mark each item; no AI image marking):'
                : '參考要點（逐項自評；並非 AI 判圖）：'}
            </p>
            <ul className="mt-1 list-disc space-y-1 pl-6">
              {drawing.checklist.map((item) => (
                <li key={item.key}>
                  {item.text}
                  <span className="exam-sans text-sm text-neutral-600">
                    {' '}
                    {en ? `(${item.marks ?? 1} marks)` : `（${item.marks ?? 1} 分）`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    )
  }
  if (format === 'stimulus' && stimulus) {
    return (
      <div className="w-full min-w-0 text-neutral-900">
        <div className="exam-keep-next">
          {stimulus.title ? <p className="exam-sans font-medium">{stimulus.title}</p> : null}
          {stimulus.stimulus.title ? (
            <p className="exam-sans mt-1 font-medium">{stimulus.stimulus.title}</p>
          ) : null}
          <div className="mt-2 w-full min-w-0">
            <StimulusSvg material={stimulus.stimulus} />
          </div>
          {stimulus.stimulus.caption ? (
            <p className="mt-1 text-sm text-neutral-600">{stimulus.stimulus.caption}</p>
          ) : null}
        </div>
        <SubQuestionsPrint subQuestions={stimulus.subQuestions} mode={mode} en={en} />
      </div>
    )
  }
  if (format === 'code' && code) {
    return (
      <div className="w-full min-w-0">
        {code.title ? <p className="exam-sans font-medium">{code.title}</p> : null}
        {/* P0-2：題幹已完整嵌入 starterCode（現存 40/40 行）就唔重印；
            題幹冇嵌入嘅新題照印，唔會冇咗程式碼。 */}
        {stemText && code.starterCode && stemText.includes(code.starterCode.trim()) ? null : (
          <pre className="exam-keep-next mt-2 w-full min-w-0 whitespace-pre-wrap break-words border border-neutral-400 p-3 font-mono text-sm">
            {code.starterCode}
          </pre>
        )}
        <ol className="mt-3 space-y-3">
          {code.blanks.map((blank, i) => (
            <li key={blank.key} className="exam-subq">
              <span className="font-bold">({i + 1})</span>{' '}
              {blank.prompt ?? (en ? 'Fill in the blank' : '填寫空格')}
              <span className="exam-sans text-sm text-neutral-600">
                {' '}
                {en ? `(${blank.marks ?? 1} marks)` : `（${blank.marks ?? 1} 分）`}
              </span>
              {mode === 'blank' ? (
                <RuledLines lines={1} className="mt-1" />
              ) : (
                <p className="mt-1 pl-5 font-mono">{blank.answer_text ?? blank.accept?.[0] ?? ''}</p>
              )}
            </li>
          ))}
          {code.expectedOutput ? (
            <li>
              <span className="font-bold">{en ? 'Expected output' : '預期輸出'}</span>
              <span className="exam-sans text-sm text-neutral-600">
                {' '}
                {en
                  ? `(${code.expectedOutput.marks ?? 1} marks)`
                  : `（${code.expectedOutput.marks ?? 1} 分）`}
              </span>
              {mode === 'blank' ? (
                <RuledLines lines={1} className="mt-1" />
              ) : (
                <p className="mt-1 pl-5 font-mono">
                  {code.expectedOutput.answer_text ?? code.expectedOutput.accept?.[0] ?? ''}
                </p>
              )}
            </li>
          ) : null}
        </ol>
        <p className="mt-2 text-sm text-neutral-600">
          {en
            ? 'Note: code is not executed; marking checks the filled lines and expected output only.'
            : '註：程式碼不會被執行；判分只核對填空行與預期輸出。'}
        </p>
      </div>
    )
  }
  if (format === 'staff_notation' && staffNotation) {
    return (
      <div className="w-full min-w-0 text-neutral-900">
        {staffNotation.title ? (
          <p className="exam-sans font-medium">{staffNotation.title}</p>
        ) : null}
        <p className="mt-1 text-sm text-neutral-600">
          {en
            ? 'No audio — this is not a listening exercise.'
            : '無音頻——並非聆聽練習。'}
          {/* P0-2：唔印調號文字（例「G 大調（一個升號）」會直接送答案俾
              問調號升降號數目嘅子題）。調號要由譜面本身讀，唔改題目內容。 */}
        </p>
        <div className="exam-keep-next mt-2 w-full min-w-0">
          <StaffSvg spec={staffNotation} en={en} />
        </div>
        <SubQuestionsPrint subQuestions={staffNotation.subQuestions} mode={mode} en={en} />
      </div>
    )
  }
  return null
}
