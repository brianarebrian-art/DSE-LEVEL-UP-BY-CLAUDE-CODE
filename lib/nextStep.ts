import { startHref } from '@/lib/quickStart'
import { pickContinueTarget, type ActiveSession, type ContinueTarget } from '@/lib/sessionResume'

/**
 * Phase 1：全站共用「下一步」契約。
 * 未完成 session → 續做；否則最近科新一節；否則去首頁快選（/#quick-start）。
 * 包住現有 startHref／pickContinueTarget，唔另造決策規則。
 *
 * 2027-01：/start 已改寫去首頁；練習 tab 仍去 /subjects（五格 IA）。
 * 本檔服務「繼續／下一步」CTA，唔改底欄練習入口。
 */
export type NextStep =
  | { kind: 'resume'; href: string; subjectId: string; done: number; total: number }
  | { kind: 'again'; href: string; subjectId: string }
  | { kind: 'pick'; href: '/#quick-start' | '/subjects' }

export function resolveNextStep(
  session: ActiveSession | null,
  attempts: readonly { subjectId: string; timestamp: number }[],
  isLive: (id: string) => boolean,
): NextStep {
  const href = startHref(session, attempts, isLive)
  if (href === '/subjects' || href === '/#quick-start') {
    return { kind: 'pick', href }
  }

  const last = attempts.length
    ? [...attempts].sort((a, b) => b.timestamp - a.timestamp)[0]?.subjectId ?? null
    : null
  const target: ContinueTarget | null = pickContinueTarget(session, last, isLive)
  if (target?.kind === 'resume') {
    return {
      kind: 'resume',
      href: target.href,
      subjectId: target.subjectId,
      done: target.done,
      total: target.total,
    }
  }
  if (target?.kind === 'again') {
    return { kind: 'again', href: target.href, subjectId: target.subjectId }
  }
  const subjectMatch = href.match(/[?&]subject=([^&]+)/)
  const subjectId = subjectMatch ? decodeURIComponent(subjectMatch[1]) : ''
  if (subjectId && isLive(subjectId)) {
    return { kind: 'again', href, subjectId }
  }
  return { kind: 'pick', href: '/subjects' }
}
