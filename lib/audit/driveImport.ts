import {
  driveRecordKey,
  parseDriveInventoryObject,
  type DriveInventoryRecord,
  type LineError,
} from './validate.ts'

export interface DriveImportResult {
  records: DriveInventoryRecord[]
  errors: LineError[]
  totals: DriveTotals
}

export interface DriveTotals {
  total: number
  clear: number
  partial: number
  unverified: number
}

export interface DriveFieldChange {
  field: string
  before: unknown
  after: unknown
}

export interface DriveReimportDiff {
  added: DriveInventoryRecord[]
  removed: DriveInventoryRecord[]
  changed: Array<{ key: string; before: DriveInventoryRecord; after: DriveInventoryRecord; fields: DriveFieldChange[] }>
  unchanged: number
}

export function countDriveTotals(records: DriveInventoryRecord[]): DriveTotals {
  const totals: DriveTotals = { total: records.length, clear: 0, partial: 0, unverified: 0 }
  for (const record of records) {
    totals[record.final_state] += 1
  }
  return totals
}

export function driveTotalsReconcile(totals: DriveTotals): boolean {
  return totals.total === totals.clear + totals.partial + totals.unverified
}

export function importDriveInventoryJsonl(text: string): DriveImportResult {
  const records: DriveInventoryRecord[] = []
  const errors: LineError[] = []
  const seen = new Map<string, number>()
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
    const result = parseDriveInventoryObject(parsed, line)
    if (result.error) {
      errors.push(result.error)
      return
    }
    const record = result.record
    if (!record) return
    const key = driveRecordKey(record)
    const previousLine = seen.get(key)
    if (previousLine !== undefined) {
      errors.push({
        line,
        reason: `duplicate path+filename already imported on line ${previousLine}`,
      })
      return
    }
    seen.set(key, line)
    records.push(record)
  })

  return { records, errors, totals: countDriveTotals(records) }
}

function fieldChanges(before: DriveInventoryRecord, after: DriveInventoryRecord): DriveFieldChange[] {
  const fields: DriveFieldChange[] = []
  for (const field of Object.keys(before) as Array<keyof DriveInventoryRecord>) {
    if (before[field] !== after[field]) {
      fields.push({ field, before: before[field], after: after[field] })
    }
  }
  return fields
}

export function diffDriveReimport(
  previous: DriveInventoryRecord[],
  next: DriveInventoryRecord[],
): DriveReimportDiff {
  const prevMap = new Map(previous.map((record) => [driveRecordKey(record), record]))
  const nextMap = new Map(next.map((record) => [driveRecordKey(record), record]))
  const added: DriveInventoryRecord[] = []
  const removed: DriveInventoryRecord[] = []
  const changed: DriveReimportDiff['changed'] = []
  let unchanged = 0

  for (const [key, record] of nextMap) {
    const before = prevMap.get(key)
    if (!before) {
      added.push(record)
      continue
    }
    const fields = fieldChanges(before, record)
    if (fields.length === 0) unchanged += 1
    else changed.push({ key, before, after: record, fields })
  }
  for (const [key, record] of prevMap) {
    if (!nextMap.has(key)) removed.push(record)
  }
  return { added, removed, changed, unchanged }
}

export function mergeDriveReimport(
  previous: DriveInventoryRecord[],
  incoming: DriveInventoryRecord[],
): DriveInventoryRecord[] {
  const map = new Map(previous.map((record) => [driveRecordKey(record), record]))
  for (const record of incoming) {
    map.set(driveRecordKey(record), record)
  }
  return [...map.values()]
}
