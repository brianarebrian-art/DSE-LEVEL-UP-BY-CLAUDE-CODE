// The practice estimate is not named or sold as a grade prediction (UX loop 21, 2026-09-30;
// hardening loop prompt §6).
//
// Before: the side bar, /predictor title, dashboard card, subject page, home CTA note and the
// site-wide meta description called it 等級預測／Grade Predictor／即時等級預測. The estimate
// itself already gave a range and three kinds of uncertainty; the name promised more.
//
// Allowed: sentences that say it is NOT a prediction. The charter §13 disclaimer used to say
// 「等級預測僅供參考」 and was exempt; the founders amended it on 2026-10-04 (audit #7, A7-1 A),
// so the exemption is gone.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

function files(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = join(dir, f)
    if (f === '__tests__' || f === 'node_modules') return []
    return statSync(join(ROOT, p)).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []
  })
}

const stripComments = (s: string) =>
  s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

const CLAIM = /等級預測|即時等級|Grade Predictor|grade prediction|predicted grade|grade predictor/gi
const ALLOWED = [
  /not an? (?:HKEAA |DSE )?grade prediction/i,
  // 否定句假陽性（2026-12-22）：講明「唔係／唔提供」預測，唔係賣預測。
  /must not be read as an? (?:HKEAA |DSE )?grade prediction/i,
  /No (?:AI marking or )?grade prediction/i,
  /不提供[^。]*等級預測/,
  /唔可以當[^。]*成績預測/,
  /not a prediction of your HKEAA grade/i,
]

test('no user-facing string names the estimate a grade prediction', () => {
  const hits: string[] = []
  for (const f of [...files('app'), ...files('components'), 'lib/dictionary.ts']) {
    const lines = stripComments(read(f)).split('\n')
    lines.forEach((line, i) => {
      if (!CLAIM.test(line)) return
      CLAIM.lastIndex = 0
      if (ALLOWED.some((re) => re.test(line))) return
      hits.push(`${relative(ROOT, join(ROOT, f))}:${i + 1} ${line.trim().slice(0, 90)}`)
    })
    CLAIM.lastIndex = 0
  }
  assert.deepEqual(hits, [])
})

test('the new names are used where the old ones were', () => {
  const dict = read('lib/dictionary.ts')
  // 2026-12-11 練習表現段併入 /dashboard：側欄 predictor 鍵已刪（側欄唔再有
  // 呢一格），文案組 predictor.title 就係段標題，兩種語言都要係「練習表現估算」
  // 嗰個講法，唔可以退返做「等級預測」。
  assert.match(dict, /title: '練習表現估算',/)
  assert.match(dict, /title: 'Practice performance estimate',/)
  assert.doesNotMatch(dict, /predictor: '練習表現',|predictor: 'Practice performance',/)
  assert.match(dict, /唔係考評局成績預測/)
  assert.match(dict, /They are not a prediction of your HKEAA grade/)
  // 段標題真係用緊嗰組文案，而且段真係喺 /dashboard 出。
  assert.match(read('components/PracticePerformance.tsx'), /<h2[^>]*>\{p\.title\}<\/h2>/)
  assert.match(read('app/dashboard/DashboardPageClient.tsx'), /<PracticePerformance /)
  assert.match(read('app/layout.tsx'), /並非考評局官方網站/)
})

test('every estimate says what it is right under the range', () => {
  const src = read('components/MasteryEstimate.tsx')
  const band = src.indexOf('<p className="text-2xl font-medium text-ink mt-2">{band}</p>')
  const note = src.indexOf('唔係考評局成績預測', band)
  assert.ok(band > 0 && note > band && note - band < 400, 'note directly after the band')
  assert.match(src, /not an HKEAA grade prediction/)
  // Only the dashboard practice-performance section shows it; the result page
  // stopped on 2026-09-30 (refinement loop 2). 舊 /predictor 頁檔已刪除。
  assert.match(read('components/PracticePerformance.tsx'), /<MasteryEstimate/)
  assert.doesNotMatch(read('app/result/ResultPageClient.tsx'), /MasteryEstimate/)
})
