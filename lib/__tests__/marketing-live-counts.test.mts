import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (file: string) => readFileSync(file, 'utf8')
const pages = ['app/HomePageClient.tsx', 'app/(quiz)/components/CalmDseExperience.tsx', 'app/trust/TrustClient.tsx', 'app/transparency/TransparencyClient.tsx']

test('marketing inventory surfaces depend only on the shared live hook', () => {
  for (const file of pages) {
    const src = read(file)
    assert.match(src, /import \{ useLiveBankCounts \} from '@\/lib\/counts\/useLiveBankCounts'/, file)
    assert.match(src, /const counts = useLiveBankCounts\(\)/, file)
    assert.doesNotMatch(src, /summary\.generated|TOTAL_QUESTIONS|SUBJECT_SUMMARY|CONTENT_STATS|FLAGGED|localStorage\.(getItem|setItem)|indexedDB\.open/, file)
  }
})

test('marketing totals render unknown, true zero and fresh synthetic totals distinctly', () => {
  for (const file of pages.filter(f => !f.includes('CalmDse'))) {
    const expr = read(file).match(/const total = ([^\n]+)/)?.[1]
    assert.ok(expr, file)
    const render = new Function('counts', `return ${expr}`)
    assert.equal(render(null), '—', `${file}: offline/unknown`)
    assert.equal(render({ total: 0, subjects: {} }), '0', `${file}: valid empty snapshot`)
    assert.equal(render({ total: 321, subjects: {} }), '321', `${file}: live snapshot`)
    assert.equal(render(null), '—', `${file}: invalidated after success`)
  }
})

test('subject availability derives from live inventory; missing subjects are zero only with a snapshot', () => {
  for (const file of ['app/HomePageClient.tsx', 'app/trust/TrustClient.tsx', 'app/(quiz)/components/CalmDseExperience.tsx']) {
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
