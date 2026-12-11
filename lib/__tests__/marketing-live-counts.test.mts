import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file: string) => readFileSync(file, 'utf8')
// /trust 已併入 /transparency（2026-12-11），舊檔刪除；即時題數表面剩低下面三處。
const pages = ['app/HomePageClient.tsx', 'app/(quiz)/components/CalmDseExperience.tsx', 'app/transparency/TransparencyClient.tsx']

test('marketing inventory surfaces depend only on the shared live hook', () => {
  for (const file of pages) {
    const src = read(file)
    assert.match(src, /import \{ useLiveBankCounts \} from '@\/lib\/counts\/useLiveBankCounts'/, file)
    assert.match(src, /const counts = useLiveBankCounts\(\)/, file)
    assert.doesNotMatch(src, /summary\.generated|TOTAL_QUESTIONS|SUBJECT_SUMMARY|CONTENT_STATS|FLAGGED|localStorage\.(getItem|setItem)|indexedDB\.open/, file)
  }
})

test('marketing totals render unknown, true zero and fresh totals distinctly', () => {
  // 首頁同 /transparency 改版後唔再用 `const total = counts === null ? '—' : …`
  // 佔位寫法：統計未載入（counts === null）就成段數字唔顯示，載入到先出
  // counts.total.toLocaleString()（真 0 就出「0」，唔會同未知混淆）。
  // 守嘅仍然係同一件事：未知唔可以扮成一個數，真數唔可以俾佔位食咗。
  for (const file of ['app/HomePageClient.tsx', 'app/transparency/TransparencyClient.tsx']) {
    const src = read(file)
    assert.match(src, /\{counts !== null && \(/, `${file}: unknown must show no figure`)
    assert.match(src, /counts\.total\.toLocaleString\(\)/, `${file}: live total incl. true zero`)
    assert.doesNotMatch(src, /counts === null \? '—' : counts\.total/, `${file}: no placeholder total`)
  }
  // CalmDseExperience 仍然係佔位寫法，照舊逐值驗。
  const calm = read('app/(quiz)/components/CalmDseExperience.tsx')
  assert.match(calm, /counts === null \? '—' : counts\.total\.toLocaleString\('en-US'\)/)
})

test('subject availability derives from live inventory; missing subjects are zero only with a snapshot', () => {
  // /trust 嗰個「有練習科目數」表面合併後冇搬去 /transparency（嗰版只出總題數）；
  // 科目數而家由首頁（counts !== null 守衛入面即場 filter）同 CalmDseExperience 出。
  const home = read('app/HomePageClient.tsx')
  assert.match(home, /activeSubjects\.filter\(\(s\) => \(counts\.subjects\[s\.id\]\?\.total \?\? 0\) > 0\)\.length/)
  for (const file of ['app/(quiz)/components/CalmDseExperience.tsx']) {
    const src = read(file)
    const expr = src.match(/const (?:publishedSubjects|mcSubjects) = ([^\n]+)/)?.[1]
    assert.ok(expr, file)
    const render = new Function('counts', 'subjects', 'activeSubjects', `return ${expr}`)
    const subjects = [{ id: 'alpha' }, { id: 'missing' }]
    assert.equal(render(null, subjects, subjects), '—', file)
    assert.equal(String(render({ total: 0, subjects: {} }, subjects, subjects)), '0', file)
    const snapshot = { total: 3, subjects: { alpha: { total: 3, mc: 2, written: 1, topics: {} } } }
    assert.equal(String(render(snapshot, subjects, subjects)), '1', file)
  }
})

test('transparency omits unsupported current totals and repair-progress claims', () => {
  const client = read('app/transparency/TransparencyClient.tsx')
  const page = read('app/transparency/page.tsx')
  assert.doesNotMatch(page, /CONTENT_STATS|repairStats\(/)
  assert.doesNotMatch(client, /content\.|stats\.|PENDING_ZH|PENDING_EN|WITHDRAWN_COUNT|n\(w\.(?:total|count)\)/)
  assert.match(client, /Dated withdrawal records/)
  assert.match(client, /not current inventory totals/)
  assert.match(client, /<time dateTime=\{w.date\}/)
})
