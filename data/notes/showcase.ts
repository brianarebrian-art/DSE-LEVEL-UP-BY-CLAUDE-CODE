import type { StudyNote } from './types'
import { SHOWCASE_A } from './showcase-a'
import { SHOWCASE_B } from './showcase-b'
import { SHOWCASE_C } from './showcase-c'
import { BATCH1_MATH } from './batch1-math'
import { BATCH1_CHINESE } from './batch1-chinese'
import { BATCH1_ENGLISH } from './batch1-english'
import { BATCH1_CSD } from './batch1-csd'
import { BATCH2_PHYSICS } from './batch2-physics'
import { BATCH2_CHEMISTRY } from './batch2-chemistry'
import { BATCH2_BIOLOGY } from './batch2-biology'
import { BATCH2_M2 } from './batch2-m2'
import { BATCH2_M1 } from './batch2-m1'
import { BATCH3_CHINESE_LITERATURE } from './batch3-chinese-literature'
import { BATCH3_ENGLISH_LITERATURE } from './batch3-english-literature'
import { BATCH3_ETHICS } from './batch3-ethics'
import { BATCH3_THS } from './batch3-ths'
import { BATCH3_HEALTH } from './batch3-health'
import { BATCH3_PE } from './batch3-pe'
import { BATCH3_DESIGN_TECH } from './batch3-design-tech'
import { BATCH3_VISUAL_ARTS } from './batch3-visual-arts'
import { BATCH3_MUSIC } from './batch3-music'
import { BATCH3_ICT } from './batch3-ict'
import { BATCH3_TECHNOLOGY_LIVING } from './batch3-technology-living'
import { BATCH4_ECONOMICS } from './batch4-economics'
import { BATCH4_BAFS } from './batch4-bafs'
import { BATCH4_GEOGRAPHY } from './batch4-geography'
import { BATCH4_CHINESE_HISTORY } from './batch4-chinese-history'
import { BATCH4_HISTORY } from './batch4-history'

/**
 * 知識凝結升級筆記（模板 v2 標準，內容原創）。
 * 示範 25 份＋分批升級（第一批必修四科 63 份、第二批理科 55 份）。
 * 優先級：overrides > showcase > generated。逐科深合併，唔覆蓋同科其他課題。
 */
function mergeNotes(
  ...sources: Record<string, Record<string, StudyNote>>[]
): Record<string, Record<string, StudyNote>> {
  const out: Record<string, Record<string, StudyNote>> = {}
  for (const src of sources) {
    for (const [subjectId, topics] of Object.entries(src)) {
      out[subjectId] = { ...(out[subjectId] ?? {}), ...topics }
    }
  }
  return out
}

export const SHOWCASE_NOTES: Record<string, Record<string, StudyNote>> = mergeNotes(
  SHOWCASE_A,
  SHOWCASE_B,
  SHOWCASE_C,
  BATCH1_MATH, BATCH1_CHINESE, BATCH1_ENGLISH, BATCH1_CSD,
  BATCH2_PHYSICS, BATCH2_CHEMISTRY, BATCH2_BIOLOGY, BATCH2_M2, BATCH2_M1,
  BATCH3_CHINESE_LITERATURE,
  BATCH3_ENGLISH_LITERATURE,
  BATCH3_ETHICS,
  BATCH3_THS,
  BATCH3_HEALTH,
  BATCH3_PE,
  BATCH3_DESIGN_TECH,
  BATCH3_VISUAL_ARTS,
  BATCH3_MUSIC,
  BATCH3_ICT,
  BATCH3_TECHNOLOGY_LIVING,
  BATCH4_ECONOMICS,
  BATCH4_BAFS,
  BATCH4_GEOGRAPHY,
  BATCH4_CHINESE_HISTORY,
  BATCH4_HISTORY,
)
