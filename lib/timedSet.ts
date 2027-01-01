// D8 計時卷：只開放已核實嘅 20／40 題尺寸，倒數分鐘數同題數相同。
// 時間到只提示，唔自動交卷（見 lib/sessionTimer）。
export const TIMED_SET_SIZES = [20, 40] as const
export type TimedSetSize = (typeof TIMED_SET_SIZES)[number]
export function parseTimedSet(size: string | null, timed: string | null): TimedSetSize | null {
  if (timed !== '1') return null
  return size === '20' ? 20 : size === '40' ? 40 : null
}
export function timedSetSeconds(size: TimedSetSize): number { return size * 60 }
