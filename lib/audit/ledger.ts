import { ledgerRecordKey, parseLedgerObject, type AuditLedgerRecord, type LineError } from './validate.ts'

export interface LedgerParseResult {
  records: AuditLedgerRecord[]
  errors: LineError[]
}

export function parseLedgerJsonl(text: string): LedgerParseResult {
  const records: AuditLedgerRecord[] = []
  const errors: LineError[] = []
  const lines = text.split(/\r?\n/)
  lines.forEach((raw, index) => {
    const line = index + 1
    if (raw.trim() === '') return
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      errors.push({ line, reason: 'invalid JSON' })
      return
    }
    const result = parseLedgerObject(parsed, line)
    if (result.error) {
      errors.push(result.error)
      return
    }
    if (result.record) records.push(result.record)
  })
  return { records, errors }
}

export function findDuplicateKeys(records: AuditLedgerRecord[]): string[] {
  const seen = new Map<string, number>()
  const duplicates: string[] = []
  for (const record of records) {
    const key = ledgerRecordKey(record)
    if (!key) continue
    const count = (seen.get(key) ?? 0) + 1
    seen.set(key, count)
    if (count === 2) duplicates.push(key)
  }
  return duplicates
}

export function findCoverageGaps(
  records: AuditLedgerRecord[],
  examinedTopics2027: ReadonlySet<string>,
): AuditLedgerRecord[] {
  return records.filter((record) => {
    if (record.decision !== 'remove') return false
    const topicKey = `${record.subject}::${record.topic_tag ?? ''}`
    if (!examinedTopics2027.has(topicKey)) return false
    return !record.replacement_ref
  })
}

export function validateLedgerCollection(
  records: AuditLedgerRecord[],
  examinedTopics2027: ReadonlySet<string>,
): { duplicates: string[]; coverageGaps: AuditLedgerRecord[] } {
  return {
    duplicates: findDuplicateKeys(records),
    coverageGaps: findCoverageGaps(records, examinedTopics2027),
  }
}
