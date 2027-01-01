'use client'

import { useState } from 'react'
import { useLocale } from '@/lib/i18n'
import { TANGENT_FIGURE, tangentAnglePath } from '@/components/demoTangentGeometry'

// 盲測黑題目 (Blind Test) — a screenshot-ready hardcore showcase for the landing
// page / IG Reels. Key numbers and keywords are blacked out so only the FIGURE,
// the four options remain. Click a black block to peek.
//
// 2026-09-03 莫蘭迪化：由「純黑卡 + 霓虹紅光」改為【一張試卷】。
//
// ══ 點解要換成紙，唔係淨係換色 ══
// 舊版係黑卡 + 黑色遮蓋條 —— 即係「塗黑」本身睇唔到（黑疊黑）。
// 而且暗色模式下【物理上做唔到】一條比卡更深嘅條：卡係 #2C2A29，
// 已經接近黑，再深都只得 1.34:1。
// 一張紙先至有得塗黑，所以兩個主題都係紙：淺色用試卷米白（PC-009），
// 暗色用舊紙色（PC-027，唔會喺深夜灼眼）。墨兩邊共用。
//
// ══ 唔用螢光紅 ══
// 陷阱標示改用色卡最深嗰隻磚紅（PC-004）。憲章 §7 禁大紅／打擊自信元素；
// 「呢度有陷阱」係一個提示，唔係一個責備。
// 遮蓋塊。必須留喺 module scope —— 定義喺 render function 入面嘅話，每次
// `revealed` 一變，React 就會當佢係一個【全新嘅組件類型】，將所有遮蓋塊 unmount
// 再 remount（同時觸發 react-hooks 嘅 "Cannot create components during render"）。
// SVG 用嘅 token（presentation attribute 唔食 var()，見下面註釋）
const INK = { stroke: 'var(--color-paper-muted)' } as const
const INK_FILL = { fill: 'var(--color-paper-muted)' } as const
const MUTED = { stroke: 'var(--color-paper-ink)', opacity: 0.35 } as const
const TRAP = { stroke: 'var(--color-paper-warn)' } as const
const TRAP_FILL = { fill: 'var(--color-paper-warn)' } as const

function Black({
  children,
  revealed,
  onReveal,
  label,
}: {
  children: React.ReactNode
  revealed: boolean
  onReveal: () => void
  /** 未揭開時畀讀屏用戶嘅說明。揭開之後唔再需要 —— 內容自己講嘢。 */
  label: string
}) {
  // ⚠️ 2026-09-12：未揭開嘅遮蓋塊係一個【真正嘅操作點】，唔淨係一個樣式。
  // 原本只有 onClick，即係淨係滑鼠做到 —— 鍵盤同讀屏用戶見到個黑格但揭唔開，
  // 而格入面係題目嘅數字（「∠APB = ⬛°」），揭唔開就讀唔到條題。WCAG 2.1.1。
  // 揭開之後就唔再係操作點，所以 role / tabIndex / onKeyDown 一律收返 ——
  // 留住嘅話，鍵盤用戶要行過一堆冇作用嘅停駐點。
  const interactive = !revealed
  return (
    <span
      onClick={interactive ? onReveal : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? label : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onReveal()
              }
            }
          : undefined
      }
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded px-1 mx-0.5 align-middle transition-colors ${
 revealed
 ? 'bg-paper-ink/10 text-paper-warn font-semibold'
 : 'bg-paper-ink text-paper-ink cursor-pointer select-none'
 + ' focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'
 + ' focus-visible:outline-paper-warn'
 }`}
    >
      {/* 未揭開時唔好將真數字放喺 DOM 文字入面：讀屏會讀到、axe 亦會當
          可見標籤唔符（label-content-name-mismatch，2026-12-16 axe 實測
          aria-hidden 都唔夠）。遮住時只出空白佔位，揭開先出真數字。 */}
      {interactive ? <span aria-hidden>{'  '}</span> : children}
    </span>
  )
}

export default function BlindTestQuestion() {
  const { locale } = useLocale()
  const en = locale === 'en'
  const tr = (zh: string, eng: string) => (en ? eng : zh)
 const [revealed, setRevealed] = useState(false)
 const [selected, setSelected] = useState<number | null>(null)
 const [checked, setChecked] = useState(false)
 const reveal = () => setRevealed(true)
 const answerIndex = 0

 return (
 <div className="bg-paper border border-paper-warn/40 rounded-2xl p-5 sm:p-6">
      {/* Header */}
      {/* 標題由首頁 h2「試一題盲測」承載，呢度唔再重複出名。
          2026-10-04（審計 #9，創辦人回覆 11a）：講明係示範，唔係練習題。 */}
      <p className="mb-4 text-xs text-paper-muted">{tr('示範題，唔計分', 'Demo — not scored')}</p>

      {/* Figure — two tangents from an external point P to a circle.
          Coordinates come from demoTangentGeometry so A and B stay on the circle. */}
      <svg viewBox="0 0 280 160" width="280" height="160" className="w-full h-36 mb-4" role="img" focusable="false" aria-label={tr(
        '圓心為 O 的圓。圓外一點 P 的兩條切線分別切圓於 A 和 B，C 在優弧 AB 上。',
        'A circle with centre O. Two tangents from an external point P touch the circle at A and B. C is on the major arc AB.',
      )}>
        {/* SVG presentation attributes do not resolve var(); use inline style. */}
        <circle cx={TANGENT_FIGURE.O.x} cy={TANGENT_FIGURE.O.y} r={TANGENT_FIGURE.r} fill="none" style={INK} strokeWidth="2" />
 <circle cx={TANGENT_FIGURE.O.x} cy={TANGENT_FIGURE.O.y} r="2.5" style={INK_FILL} />
 <text x={TANGENT_FIGURE.O.x + 8} y={TANGENT_FIGURE.O.y - 2} style={INK_FILL} fontSize="11">O</text>
        <line x1={TANGENT_FIGURE.P.x} y1={TANGENT_FIGURE.P.y} x2={TANGENT_FIGURE.A.x} y2={TANGENT_FIGURE.A.y} style={TRAP} strokeWidth="2" />
 <line x1={TANGENT_FIGURE.P.x} y1={TANGENT_FIGURE.P.y} x2={TANGENT_FIGURE.B.x} y2={TANGENT_FIGURE.B.y} style={TRAP} strokeWidth="2" />
 <circle cx={TANGENT_FIGURE.P.x} cy={TANGENT_FIGURE.P.y} r="2.5" style={TRAP_FILL} />
 <text x={TANGENT_FIGURE.P.x - 16} y={TANGENT_FIGURE.P.y + 4} style={TRAP_FILL} fontSize="11">P</text>
 <circle cx={TANGENT_FIGURE.A.x} cy={TANGENT_FIGURE.A.y} r="2.5" style={TRAP_FILL} />
 <text x={TANGENT_FIGURE.A.x - 14} y={TANGENT_FIGURE.A.y - 6} style={TRAP_FILL} fontSize="11">A</text>
 <circle cx={TANGENT_FIGURE.B.x} cy={TANGENT_FIGURE.B.y} r="2.5" style={TRAP_FILL} />
 <text x={TANGENT_FIGURE.B.x - 14} y={TANGENT_FIGURE.B.y + 14} style={TRAP_FILL} fontSize="11">B</text>
        <circle cx={TANGENT_FIGURE.C.x} cy={TANGENT_FIGURE.C.y} r="2.5" style={INK_FILL} />
 <text x={TANGENT_FIGURE.C.x + 6} y={TANGENT_FIGURE.C.y - 4} style={INK_FILL} fontSize="11">C</text>
 <line x1={TANGENT_FIGURE.C.x} y1={TANGENT_FIGURE.C.y} x2={TANGENT_FIGURE.A.x} y2={TANGENT_FIGURE.A.y} style={MUTED} strokeWidth="1.3" />
 <line x1={TANGENT_FIGURE.C.x} y1={TANGENT_FIGURE.C.y} x2={TANGENT_FIGURE.B.x} y2={TANGENT_FIGURE.B.y} style={MUTED} strokeWidth="1.3" />
 <path d={tangentAnglePath()} fill="none" style={TRAP} strokeWidth="1.3" />
 </svg>

      {/* Redacted question */}
      <p className="text-sm leading-relaxed text-paper-ink mb-4">
        {tr('由圓外一點 P 引兩條切線，', 'From external point P two tangents are drawn; ')}
        {tr('已知 ∠APB = ', '∠APB = ')}
        <Black revealed={revealed} onReveal={reveal} label={tr('顯示被遮蓋嘅數值', 'Reveal the hidden value')}>50</Black>
        {revealed
          ? tr('°，C 為優弧上一點，求 ∠ACB。', '°, with C on the major arc. Find ∠ACB.')
          : tr('°（數字遮住咗），C 為優弧上一點，求 ∠ACB。', '° (number hidden), with C on the major arc. Find ∠ACB.')}
      </p>

      <p className="mb-3 text-sm leading-relaxed text-paper-ink">
        {tr('先遮住數字練方法：揀一個答案，之後先揭曉數字同解析。可以跳過。', 'Practise the method with the numbers hidden: choose an answer, then reveal the numbers and explanation. You can skip.')}
      </p>
      <div className="mb-4 divide-y divide-paper-ink/15 border-y border-paper-ink/15" role="group" aria-label={tr('盲測選項', 'Blind question options')}>
        {['65', '50', '130', '25'].map((v, i) => (
          <button key={i} type="button" disabled={checked} aria-pressed={selected === i} onClick={() => setSelected(i)}
            className={`flex min-h-11 w-full items-center gap-3 py-2.5 text-left text-sm text-paper-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper-warn ${selected === i ? 'font-bold' : ''}`}>
            <span className="w-5 shrink-0 text-paper-muted">{['A', 'B', 'C', 'D'][i]}</span>
            <span>{revealed || checked ? `${v}°` : tr('遮住咗', 'Hidden')}</span>
            {checked && i === answerIndex && <span className="ml-auto font-semibold">{tr('答案', 'Answer')}</span>}
            {checked && selected === i && i !== answerIndex && <span className="ml-auto">{tr('你揀咗呢個', 'Your choice')}</span>}
          </button>
        ))}
      </div>
      {!checked ? (
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={selected === null} onClick={() => { setChecked(true); setRevealed(true) }} className="min-h-11 rounded-lg bg-paper-ink px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50">{tr('睇解析', 'See explanation')}</button>
          <button type="button" onClick={() => { setChecked(true); setRevealed(true) }} className="min-h-11 px-3 py-2 text-sm font-medium text-paper-muted underline underline-offset-4">{tr('跳過，直接睇解析', 'Skip and see explanation')}</button>
        </div>
      ) : (
        <div role="status" className="rounded-lg bg-paper-ink/5 p-4 text-sm leading-relaxed text-paper-ink">
          <p className="font-semibold">{selected === null ? tr('跳過都得，慢慢睇。', 'Skipping is fine. Take your time.') : selected === answerIndex ? tr('揀中。', 'Chosen.') : tr('未揀中，慢慢睇。', 'Not chosen this time. Take your time.')}</p>
          <p className="mt-2">{tr('∠APB = 50°。半徑同切線成直角，所以圓心角 ∠AOB = 130°。C 喺優弧上，∠ACB 係圓心角一半，即 65°。50° 只係重複已知角，130° 係圓心角本身，25° 係將已知角再減半，全部都唔係所求角。', '∠APB = 50°. Each radius to a tangent is perpendicular, so the central angle ∠AOB = 130°. C is on the major arc, so ∠ACB is half the central angle: 65°. 50° repeats the given angle, 130° is the central angle itself, and 25° halves the given angle; none is the angle asked for.')}</p>
        </div>
      )}
      <p className="text-xs text-paper-muted text-center mt-3">{tr('呢條係 DSE Level Up 原創示範，並非考評局試題。', 'This is an original DSE Level Up demo, not an HKEAA paper.')}</p>
 </div>
  )
}
