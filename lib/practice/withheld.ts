import 'server-only'
import { HIDDEN_TOPICS, PENDING_REVIEW, WITHDRAWN } from '@/data/questions/hidden-topics'
import { MACHINE_RESTORED_IDS } from '@/data/questions/machine-restored-ids'
import { subjectDbMapping } from './subjectMap'

/**
 * 收起題名單（withdrawn／pending review／machine-restored／隱藏課題）
 * 轉做 DB 查詢參數嘅唯一入口。抽題 RPC、題數 RPC、set-text 題數 RPC
 * 同 server 正規化後嘅 withoutWithheld 用同一份名單，唔好各處自己砌。
 */

const machineRestored = new Set<string>(MACHINE_RESTORED_IDS)

/** 某一科要硬排除嘅題 id（前端 id，同 DB base id 一致）。 */
export function withheldIdsForSubject(subjectId: string): string[] {
  const ids = new Set<string>()
  for (const entries of [WITHDRAWN[subjectId], PENDING_REVIEW[subjectId]]) {
    if (entries) for (const id of Object.keys(entries)) ids.add(id)
  }
  // machine-restored 名單冇分科；id 本身全域唯一，成份傳入都只會命中本科。
  for (const id of machineRestored) ids.add(id)
  return [...ids]
}

/** 全科收起 id（題數 RPC 一次過數全庫用）。 */
export function allWithheldIds(): string[] {
  const ids = new Set<string>(machineRestored)
  for (const bySubject of [WITHDRAWN, PENDING_REVIEW]) {
    for (const entries of Object.values(bySubject)) {
      for (const id of Object.keys(entries)) ids.add(id)
    }
  }
  return [...ids]
}

/** 某一科嘅隱藏課題（DB topic slug）。 */
export function hiddenTopicsForSubject(subjectId: string): string[] {
  return [...(HIDDEN_TOPICS[subjectId] ?? [])]
}

/** [dbSubject, topic] 對（題數 RPC 全庫用）。 */
export function hiddenTopicPairs(): [string, string][] {
  const pairs: [string, string][] = []
  for (const [frontendId, topics] of Object.entries(HIDDEN_TOPICS)) {
    const db = subjectDbMapping(frontendId)?.db
    if (!db) continue
    for (const topic of topics) pairs.push([db, topic])
  }
  return pairs
}
