// 可選單節倒數（模擬考試節奏）—— 2026-12-16 審計修復 P2。
//
// 同逐題計時（lib/questionTimer.ts）同一套原則：
// 1. —— SEN／焦慮考生唔應該無意中被倒數追住。
// 2. —— 唔自動交卷、唔跳題、唔扣分，只出一句溫和提示，
// 學生可以繼續做完，或者閂咗計時。
// 3. —— 開咗「隱藏練習計時器」就連倒數同提示都唔出。
// 4. 唔加排行榜、streak、同齡比較 —— 倒數只係畀自己感受節奏。
//
// 2026-12-20 起登入＋同意後同步（同逐題計時一致，lib/syncExtra.ts）。

import { markSyncExtraChanged } from '@/lib/syncMark'

export const SESSION_TIMER_KEY = 'dse_session_timer'

/** 0 = 關閉。其餘係一節秒數（10／20／30 分鐘）。 */
export const SESSION_TIMER_OPTIONS = [0, 600, 1200, 1800, 2400] as const
export type SessionTimerOption = (typeof SESSION_TIMER_OPTIONS)[number]

export const DEFAULT_SESSION_TIMER: SessionTimerOption = 0

function isOption(n: number): n is SessionTimerOption {
return (SESSION_TIMER_OPTIONS as readonly number[]).includes(n)
}

/** 任何唔認得嘅值一律當關閉 —— 出錯向「唔計時」嗰邊倒。 */
export function getSessionTimer(): SessionTimerOption {
if (typeof window === 'undefined') return DEFAULT_SESSION_TIMER
try {
const n = Number(localStorage.getItem(SESSION_TIMER_KEY))
return isOption(n)? n: DEFAULT_SESSION_TIMER
} catch {
return DEFAULT_SESSION_TIMER
}
}

export function setSessionTimer(v: SessionTimerOption): void {
if (typeof window === 'undefined') return
try {
localStorage.setItem(SESSION_TIMER_KEY, String(v))
markSyncExtraChanged(SESSION_TIMER_KEY)
} catch {
/* ignore */
}
}

/** 剩返幾多秒，永遠唔負數。limit=0（關閉）回 0。 */
export function sessionRemainingSeconds(limit: SessionTimerOption, elapsedSeconds: number): number {
if (limit === 0) return 0
return Math.max(0, limit - Math.max(0, Math.floor(elapsedSeconds)))
}

export function isSessionTimeUp(limit: SessionTimerOption, elapsedSeconds: number): boolean {
return limit!== 0 && sessionRemainingSeconds(limit, elapsedSeconds) === 0
}
