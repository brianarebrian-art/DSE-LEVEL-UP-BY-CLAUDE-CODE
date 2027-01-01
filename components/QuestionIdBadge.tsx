// 題目獨一無二編號（2027-01-01 何善恒 Brian 批准）：右上角細字膠囊。
// 教師或學生發現問題，講編號就查到，唔使截圖抄題。
export default function QuestionIdBadge({ displayId, className = '' }: { displayId?: string; className?: string }) {
  if (!displayId) return null
  return (
    <span
      data-question-display-id={displayId}
      className={`ml-auto shrink-0 select-all whitespace-nowrap rounded-full border border-line bg-surface-sunken px-2.5 py-1 font-mono text-[11px] tracking-wide text-ink-muted ${className}`}
    >
      {displayId}
    </span>
  )
}
