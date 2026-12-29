import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8')

test('batch0: unlimited practice is qualified everywhere student-facing', () => {
  for (const f of ['app/HomePageClient.tsx', 'lib/faq.ts', 'app/practice/PracticeGate.tsx', 'public/llms.txt']) {
    const s = read(f)
    assert.match(s, /訪客每日|Visitors get one|Guests get one/)
    assert.match(s, /登入後無限|unlimited practice/)
  }
})

test('batch0: no difficulty percentage claim', () => {
  for (const f of ['app/terms/TermsClient.tsx', 'app/practice/PracticeCatalogHeader.tsx', 'app/paper-warrior/PaperWarriorClient.tsx']) {
    const s = read(f)
    assert.doesNotMatch(s, /10% above|高過公開試水平一成/)
    assert.match(s, /未經考生樣本校準|not been calibrated|has not been calibrated/)
  }
})

test('batch0: gentle wording and sync consent', () => {
  assert.doesNotMatch(read('components/DailyStatsCard.tsx'), /\u4eca\u65e5\u6230\u7e3e|\u505a\u5571/)
  assert.match(read('components/DailyStatsCard.tsx'), /今日練習紀錄/)
  assert.doesNotMatch(read('app/practice/PracticeSession.tsx'), /\u672a\u5571|\u7b54\u5571/)
  assert.match(read('components/SyncStatus.tsx'), /登入並同意後先跨裝置同步，情緒記錄唔上雲/)
})

test('batch0: blind question is answerable with explanation and skip', () => {
  const s = read('components/BlindTestQuestion.tsx')
  assert.match(s, /min-h-11/)
  assert.match(s, /跳過，直接睇解析/)
  assert.match(s, /∠ACB 係圓心角一半，即 65°/)
  assert.match(s, /°（數字遮住咗）/)
  assert.match(s, /° \(number hidden\)/)
})

test('batch0: result primary action reviews explanations, no percentage', () => {
  const s = read('app/result/ResultPageClient.tsx')
  assert.match(s, /href="#result-review"/)
  assert.match(s, /睇返解析/)
  assert.doesNotMatch(s, /displayPct/)
})

test('batch0: FAQ folds only, bottom clearance kept', () => {
  assert.match(read('components/FAQSection.tsx'), /<details/)
  assert.match(read('components/AppShell.tsx'), /--bottom-nav-h/)
})
