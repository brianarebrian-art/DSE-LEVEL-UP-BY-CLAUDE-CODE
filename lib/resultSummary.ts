// Result-page summary: one calculation for every surface (hero, advice,
// next steps, share card, teacher report). Skips are not wrong answers
// (Antigravity F-003/F-004, 2026-12-30): a topic only qualifies as
// "weakest" with actual wrong-answer evidence, and ties break
// deterministically so every surface names the same topic.

export interface TopicBreakdown {
  topic: string
  correct: number
  wrong: number
  skipped: number
}

export interface SessionCounts {
  correct: number
  wrong: number
  skipped: number
  answered: number
  total: number
}

export function sessionCounts(correct: number, wrong: number, skipped: number): SessionCounts {
  return { correct, wrong, skipped, answered: correct + wrong, total: correct + wrong + skipped }
}

/** Weakest topic: wrong > 0, correct/answered < 0.8, deterministic tie-break. */
export function weakestFromBreakdown(rows: readonly TopicBreakdown[]): TopicBreakdown | null {
  const eligible = rows.filter((r) => {
    const answered = r.correct + r.wrong
    return r.wrong > 0 && answered > 0 && r.correct / answered < 0.8
  })
  if (!eligible.length) return null
  return [...eligible].sort((a, b) => {
    const ra = a.correct / (a.correct + a.wrong)
    const rb = b.correct / (b.correct + b.wrong)
    if (ra !== rb) return ra - rb
    if (a.wrong !== b.wrong) return b.wrong - a.wrong
    const aa = a.correct + a.wrong
    const ab = b.correct + b.wrong
    if (aa !== ab) return ab - aa
    return a.topic.localeCompare(b.topic)
  })[0]
}

/** Legacy rows (correct/total only): wrong = total - correct, skipped unknown. */
export function breakdownFromLegacy(
  rows: readonly { topic: string; correct: number; total: number }[],
): TopicBreakdown[] {
  return rows.map((r) => ({
    topic: r.topic,
    correct: r.correct,
    wrong: Math.max(0, r.total - r.correct),
    skipped: 0,
  }))
}
