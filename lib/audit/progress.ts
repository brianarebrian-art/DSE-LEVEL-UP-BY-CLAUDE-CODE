import { findCoverageGaps, findDuplicateKeys } from './ledger.ts'
import { reconcileLedger, type DecisionTotals } from './reconcile.ts'
import type { AuditLedgerRecord } from './validate.ts'

export interface SubjectProgress {
  subject: string
  decisions: DecisionTotals
  p0: number
  p1: number
  p2: number
  unverified: number
  missingDecision: number
  duplicates: number
  coverageGaps: number
  reconcileOk: boolean
  complete: boolean
  unverifiedIds: string[]
  coverageGapIds: string[]
}

export interface DashboardModel {
  fixture: true
  subjects: SubjectProgress[]
  overallComplete: boolean
}

function severityCount(records: AuditLedgerRecord[], severity: AuditLedgerRecord['severity']): number {
  return records.filter((record) => record.severity === severity).length
}

export function buildSubjectProgress(
  subject: string,
  records: AuditLedgerRecord[],
  examinedTopics2027: ReadonlySet<string>,
  expectedBefore?: number,
): SubjectProgress {
  const subjectRows = records.filter((record) => record.subject === subject)
  const reconcile = reconcileLedger(
    subjectRows,
    expectedBefore === undefined ? undefined : { [subject]: expectedBefore },
  )
  const duplicates = findDuplicateKeys(subjectRows)
  const gaps = findCoverageGaps(subjectRows, examinedTopics2027)
  const missingDecision = subjectRows.filter((record) => !record.decision).length
  const p0 = severityCount(subjectRows, 'P0')
  const p1 = severityCount(subjectRows, 'P1')
  const p2 = severityCount(subjectRows, 'P2')
  const unverified = severityCount(subjectRows, 'unverified')
  const complete =
    p0 === 0 &&
    p1 === 0 &&
    p2 === 0 &&
    unverified === 0 &&
    missingDecision === 0 &&
    duplicates.length === 0 &&
    gaps.length === 0 &&
    reconcile.ok &&
    subjectRows.length > 0

  return {
    subject,
    decisions: reconcile.overall,
    p0,
    p1,
    p2,
    unverified,
    missingDecision,
    duplicates: duplicates.length,
    coverageGaps: gaps.length,
    reconcileOk: reconcile.ok,
    complete,
    unverifiedIds: subjectRows
      .filter((record) => record.severity === 'unverified')
      .map((record) => record.question_id ?? record.locator ?? ''),
    coverageGapIds: gaps.map((record) => record.question_id ?? record.locator ?? ''),
  }
}

export function buildDashboardModel(
  records: AuditLedgerRecord[],
  examinedTopics2027: ReadonlySet<string>,
  expectedBeforeBySubject: Record<string, number> = {},
): DashboardModel {
  const subjects = [...new Set(records.map((record) => record.subject))].sort()
  const progress = subjects.map((subject) =>
    buildSubjectProgress(subject, records, examinedTopics2027, expectedBeforeBySubject[subject]),
  )
  return {
    fixture: true,
    subjects: progress,
    overallComplete: progress.length > 0 && progress.every((row) => row.complete),
  }
}
