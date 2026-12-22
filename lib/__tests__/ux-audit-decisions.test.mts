// Decisions from the external UX audit (docs/DECISIONS-ux-audit-2026-09-20.md).
// Options chosen by Yuna on 2026-09-21; carried out on 2026-09-26 under charter §18
// (no signatures needed). One test block per item, so an item cannot quietly revert.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(p, 'utf8')

// ── A1 (b): keep the IG link on the share card, say the group is off-site ─────
test('A1: community safety says the Instagram group is not part of this site', () => {
  const card = read('app/result/ResultPageClient.tsx') + read('components/DailyStatsCard.tsx')
  // 學生安全段已併入 /transparency#student-safety（2026-12-11），舊檔刪除，改掃新頁。
  const page = read('app/transparency/TransparencyClient.tsx')
  if (!/ig\.me\//.test(card)) return // link removed from the card: nothing to explain
  assert.ok(page.includes('IG 溫書群組唔屬於本站'), 'Chinese section missing')
  assert.ok(page.includes('The Instagram group is not part of this site'), 'English section missing')
})

// ── B4 (b): the practice clock is hidden by default for every user ──────────
function withStorage(init: Record<string, string>, fn: () => void) {
  const store = new Map(Object.entries(init))
  const prev = (globalThis as any).localStorage
  ;(globalThis as any).localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
  }
  try { fn() } finally { (globalThis as any).localStorage = prev }
}
const tp: any = await import('../timerPreference.ts')
const T = tp.default?.readTimerPref ? tp.default : tp

test('B4: no choice and the old default both mean hidden', () => {
  withStorage({}, () => assert.equal(T.readTimerPref(), 'default'))
  withStorage({ dse_hide_timer: '0' }, () => assert.equal(T.readTimerPref(), 'default'), )
})

test('B4: an explicit hide still hides; turning the clock on is remembered', () => {
  withStorage({ dse_hide_timer: '1' }, () => assert.equal(T.readTimerPref(), 'hide'))
  withStorage({}, () => {
    T.writeTimerHidden(false)
    assert.equal(T.readTimerPref(), 'show')
    T.writeTimerHidden(true)
    assert.equal(T.readTimerPref(), 'hide')
  })
})

test('B4: the practice page hides the running clock unless the student chose to show it', () => {
  const ps = read('app/practice/PracticeSession.tsx')
  assert.match(ps, /const showElapsed = timerPref === 'show' && !quiet/)
  // Wave 2 sticky top bar: elapsed clock is sm+ only (hidden on narrow phones).
  assert.match(
    ps,
    /\{showElapsed && \(\s*<span className="(?:hidden sm:)?(?:inline-)?flex items-center gap-1[^"]*">\s*<Clock/,
    'elapsed clock must depend on showElapsed',
  )
  // The per-question timer button stays available in the default state.
  assert.match(ps, /const hideTimer = timerPref === 'hide'/)
})

// ── B3 (a): the emotion check-in focuses its heading, not "I'm OK" ──────────
// 2026-10-02（創辦人決定）：情緒溫度計彈窗已刪除，B3 守嘅對象已不存在。
test('B3: the mood check-in pop-up has been removed from practice', async () => {
  const { existsSync } = await import('node:fs')
  assert.equal(existsSync('components/EmotionThermometer.tsx'), false)
  assert.doesNotMatch(read('app/practice/PracticeSession.tsx'), /EmotionThermometer|emoOpen/)
})

// ── B2 (a): a repeated error cause is a pattern the student found, not an alert ──
test('B2: the repeat-pattern card is gold and framed as a finding, and concept blind spots are not red', () => {
  const src = read('components/ErrorDNA.tsx')
  assert.doesNotMatch(src, /重複模式警示|Repeat-pattern alert/)
  assert.match(src, /你搵到一個規律/)
  const card = src.slice(src.indexOf('{streak && ('), src.indexOf('{streak && (') + 400)
  assert.match(card, /border-gold/)
  assert.doesNotMatch(card, /rose/)
  const conceptColour = src.match(/zh: '概念盲區', en: 'Concept blind spot', color: '(#[0-9A-Fa-f]{6})'/)?.[1]
  assert.equal(conceptColour, '#6D28D9', 'concept blind spot must leave the red family')
})

// ── B1 (a): a chosen rest day is a full rest page on the dashboard ─────────
test('B1: the dashboard shows a full rest page on a rest day, before any task or count', () => {
  const src = read('app/dashboard/DashboardPageClient.tsx')
  assert.match(src, /setRestDay\(isRestDayToday\(\)\)/)
  assert.match(src, /addEventListener\('dse-rest-day', read\)/)
  const branch = src.indexOf('if (restDay) {')
  assert.ok(branch > 0, 'rest-day branch missing')
  assert.ok(branch < src.indexOf('const deviceDone'), 'the rest page must return before stats are rendered')
  const page = src.slice(branch, branch + 2500)
  assert.match(page, /今日想做少少都得/, 'keep the small "do one anyway" link')
  assert.match(page, /href="\/relax"/)
})

// ── C1 (a): a bank that fails to load says so instead of spinning forever ────
test('C1: both bank loads have a catch that leads to an error screen', () => {
  const gate = read('app/practice/PracticeGate.tsx')
  // 混合模式加入後 kind 三分；書寫／選擇題分流不變。
  assert.match(gate, /kind = mixed \? 'mixed' : long \? 'written' : 'mc'/)
  // Catalog query is built with URLSearchParams (subject/kind/size/exclude),
  // not a hand-written query string.
  assert.match(gate, /params\.set\('subject', subjectId\)/)
  assert.match(gate, /params\.set\('kind', kind\)/)
  assert.match(gate, /fetch\(`\/api\/practice\/catalog\?\$\{params\.toString\(\)\}`\)/)
  // Every failure path lands on the error screen, never an endless skeleton:
  // 404 (bank not ready), 429 (rate limited) and network/other errors.
  assert.match(gate, /res\.status === 404[\s\S]*?setLoadError\('empty'\)/)
  assert.match(gate, /res\.status === 429[\s\S]*?setLoadError\('rate_limited'\)/)
  assert.match(gate, /\.catch\(\(\) => \{[\s\S]*?if \(alive\) setLoadError\('network'\)/)
  assert.match(gate, /if \(loadError\) return <BankLoadError subjectId=\{subjectId\} reason=\{loadError\} \/>/)
  // 載入失敗唔准怪學生部機冇網：文案要講明係伺服器嗰邊（中英同步），
  // 錯誤畫面同載入畫面都要有看得見嘅返回揀科掣。
  assert.match(gate, /題目暫時載入唔到，唔係你部機冇網/)
  assert.match(gate, /it's not your connection/)
  assert.match(gate, /返回揀科/)
  assert.match(gate, /Back to subjects/)
  assert.doesNotMatch(gate, /呢科未存喺部機/)
  // 暫時性 5xx 自動重試一次先至彈錯誤畫面。
  assert.match(gate, /res\.status >= 500 && retriesLeft > 0/)
  assert.match(gate, /attempt\(1\)/)
})

test('C1: the version check gives up after a few seconds only when a local copy exists', () => {
  const cloud = read('lib/questionCloud.ts')
  const ms = Number(cloud.match(/export const VERSION_TIMEOUT_MS = (\d+)/)?.[1])
  assert.ok(ms >= 3000 && ms <= 4000, `timeout ${ms} ms is outside the chosen 3–4 s`)
  assert.match(cloud, /cached\?\.questions\.length \? setTimeout\(\(\) => ctrl\.abort\(\), VERSION_TIMEOUT_MS\) : null/)
  assert.match(cloud, /clearTimeout\(timer\)/)
})

// ── B5 (b): quiet mode also hides the numbers, and its toggle comes first ─────
test('B5: the dashboard score line and stat cards are hidden in quiet mode, after the toggle', () => {
  const src = read('app/dashboard/DashboardPageClient.tsx')
  assert.match(src, /const quiet = useQuiet\(\)/)
  assert.match(src, /\{!quiet && \(\s*<p className="text-ink-muted text-sm">\s*\{d\.subtitleA\}/, 'score line must depend on quiet')
  assert.match(src, /\{!quiet && \(\s*<section aria-labelledby="dashboard-summary"/, 'summary numbers must depend on quiet')
  const toggle = src.indexOf('<QuietModeToggle />')
  const detailed = src.indexOf('<PracticePerformance')
  assert.ok(toggle > 0 && toggle < detailed, 'the toggle must come before the detailed records')
})

test('B5: quiet mode also hides the practice clock and the encouragement wall', () => {
  const ps = read('app/practice/PracticeSession.tsx')
  assert.match(ps, /const showElapsed = timerPref === 'show' && !quiet/)
  // The per-question timer button still depends only on an explicit hide.
  assert.match(ps, /const hideTimer = timerPref === 'hide'/)
  const result = read('app/result/ResultPageClient.tsx')
  assert.match(result, /\{!quiet && <EncouragementWall \/>\}/)
})
