import { countDriveTotals, driveTotalsReconcile, type DriveTotals } from './driveImport.ts'
import { findDuplicateKeys, findCoverageGaps } from './ledger.ts'
import type { AuditLedgerRecord, DriveInventoryRecord } from './validate.ts'

export interface DecisionTotals {
  before: number
  retain: number
  revise: number
  replace: number
  remove: number
}

export interface ReconcileFailure {
  scope: string
  leftLabel: string
  left: number
  rightLabel: string
  right: number
  message: string
}

export interface LedgerReconcileReport {
  ok: boolean
  overall: DecisionTotals
  bySubject: Record<string, DecisionTotals>
  failures: ReconcileFailure[]
}

export interface DriveReconcileReport {
  ok: boolean
  overall: DriveTotals
  bySubject: Record<string, DriveTotals>
  failures: ReconcileFailure[]
}

function emptyDecisions(): DecisionTotals {
  return { before: 0, retain: 0, revise: 0, replace: 0, remove: 0 }
}

function decisionSum(totals: DecisionTotals): number {
  return totals.retain + totals.revise + totals.replace + totals.remove
}

function mismatch(
  scope: string,
  leftLabel: string,
  left: number,
  rightLabel: string,
  right: number,
): ReconcileFailure {
  return {
    scope,
    leftLabel,
    left,
    rightLabel,
    right,
    message: `${scope}: ${leftLabel}=${left} but ${rightLabel}=${right}`,
  }
}

export function countDecisionTotals(records: AuditLedgerRecord[]): DecisionTotals {
  const totals = emptyDecisions()
  totals.before = records.length
  for (const record of records) {
    totals[record.decision] += 1
  }
  return totals
}

export function reconcileLedger(
  records: AuditLedgerRecord[],
  expectedBeforeBySubject?: Record<string, number>,
): LedgerReconcileReport {
  const bySubject: Record<string, DecisionTotals> = {}
  for (const record of records) {
    bySubject[record.subject] ??= emptyDecisions()
    bySubject[record.subject].before += 1
    bySubject[record.subject][record.decision] += 1
  }

  const failures: ReconcileFailure[] = []
  const overall = countDecisionTotals(records)
  if (overall.before !== decisionSum(overall)) {
    failures.push(mismatch('overall', 'before', overall.before, 'retain+revise+replace+remove', decisionSum(overall)))
  }

  const subjects = new Set([...Object.keys(bySubject), ...Object.keys(expectedBeforeBySubject ?? {})])
  for (const subject of subjects) {
    const totals = bySubject[subject] ?? emptyDecisions()
    const sum = decisionSum(totals)
    if (totals.before !== sum) {
      failures.push(mismatch(subject, 'before', totals.before, 'retain+revise+replace+remove', sum))
    }
    const expected = expectedBeforeBySubject?.[subject]
    if (expected !== undefined && expected !== totals.before) {
      failures.push(mismatch(subject, 'expected_before', expected, 'counted_before', totals.before))
    }
  }

  if (expectedBeforeBySubject) {
    const expectedOverall = Object.values(expectedBeforeBySubject).reduce((sum, value) => sum + value, 0)
    if (expectedOverall !== overall.before) {
      failures.push(mismatch('overall', 'expected_before', expectedOverall, 'counted_before', overall.before))
    }
  }

  return { ok: failures.length === 0, overall, bySubject, failures }
}

export function reconcileDrive(records: DriveInventoryRecord[]): DriveReconcileReport {
  const bySubject: Record<string, DriveInventoryRecord[]> = {}
  for (const record of records) {
    bySubject[record.subject] ??= []
    bySubject[record.subject].push(record)
  }
  const failures: ReconcileFailure[] = []
  const overall = countDriveTotals(records)
  if (!driveTotalsReconcile(overall)) {
    failures.push(
      mismatch('overall', 'total', overall.total, 'clear+partial+unverified', overall.clear + overall.partial + overall.unverified),
    )
  }
  const subjectTotals: Record<string, DriveTotals> = {}
  for (const [subject, rows] of Object.entries(bySubject)) {
    const totals = countDriveTotals(rows)
    subjectTotals[subject] = totals
    if (!driveTotalsReconcile(totals)) {
      failures.push(
        mismatch(subject, 'total', totals.total, 'clear+partial+unverified', totals.clear + totals.partial + totals.unverified),
      )
    }
  }
  return { ok: failures.length === 0, overall, bySubject: subjectTotals, failures }
}

export function formatReconcileFailures(failures: ReconcileFailure[]): string {
  return failures.map((failure) => failure.message).join('\n')
}

export function ledgerAuditBlockers(
  records: AuditLedgerRecord[],
  examinedTopics2027: ReadonlySet<string>,
): string[] {
  const blockers: string[] = []
  const duplicates = findDuplicateKeys(records)
  if (duplicates.length > 0) blockers.push(`duplicates: ${duplicates.join(', ')}`)
  const gaps = findCoverageGaps(records, examinedTopics2027)
  if (gaps.length > 0) {
    blockers.push(`coverage gaps: ${gaps.map((gap) => gap.question_id ?? gap.locator).join(', ')}`)
  }
  return blockers
}
