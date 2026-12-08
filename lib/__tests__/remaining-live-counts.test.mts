import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), 'utf8')

test('server inventory surfaces use live counts rather than static bank lengths', () => {
  for (const path of ['lib/founder/metrics.ts', 'components/founder/ModuleBodies.tsx']) {
    const source = read(path)
    assert.match(source, /readLiveBankCounts/, path)
    assert.doesNotMatch(source, /import.*getSubjectQuestions|import.*SUBJECT_SUMMARY|import.*TOTAL_QUESTIONS/, path)
    assert.match(source, /catch\(\(\) => null\)/, `${path}: failure must remain unavailable`)
  }
})

test('paper topic inventory and written availability use the live client hook', () => {
  const paper = read('app/paper-warrior/PaperWarriorClient.tsx')
  assert.match(paper, /useLiveBankCounts\(\)/)
  assert.match(paper, /Object\.entries\(subjectCounts\?\.topics \?\? \{\}\)/)
  assert.match(paper, /liveCount: counts\.total/)
  assert.match(paper, /t\.liveCount \?\? '—'/)
  assert.doesNotMatch(paper, /summary\.generated|SUBJECT_SUMMARY|\{t\.count\}/)
  assert.match(paper, /subjectCounts\.written > 0/)
  assert.match(paper, /useState<number>\(20\)/)
  assert.match(paper, /paper\.items\.length/)
})

test('Founder OS refreshes browser counts without replacing unknown inventory with zero', () => {
  const metrics = read('lib/founder/metrics.ts')
  assert.match(metrics, /questionCount: number \| null/)
  assert.match(metrics, /questionCount: counts \? counts\.subjects\[s\.id\]\?\.total \?\? 0 : null/)
  assert.match(metrics, /state: 'unavailable', reason: '未能讀取即時題庫題數'/)
  const center = read('components/founder/CommandCenter.tsx')
  assert.match(center, /useLiveBankCounts\(\)/)
  assert.match(center, /value: liveCounts\.total/)
  assert.match(center, /questionCount: liveCounts \? liveCounts\.subjects\[n\.id\]\?\.total \?\? 0 : null/)
  assert.equal([...center.matchAll(/n\.questionCount \?\? '—'/g)].length, 2)
})

test('Founder question API awaits live counts and identifies catalogue search totals', () => {
  const list = read('lib/founder/questions.ts')
  assert.match(list, /export async function listFounderQuestions/)
  assert.match(list, /count: liveCounts \? liveCounts\.subjects\[s\.id\]\?\.total \?\? 0 : null/)
  assert.match(read('app/api/founder/questions/route.ts'), /await listFounderQuestions/)
  assert.match(read('app/founder/questions/page.tsx'), /await listFounderQuestions/)
  const workbench = read('components/founder/QuestionsWorkbench.tsx')
  assert.match(workbench, /不是即時庫存/)
  assert.doesNotMatch(workbench, /initial\.total|totalPages/)
  assert.match(workbench, /initial\.hasNextPage/)
  assert.match(workbench, /useLiveBankCounts\(\)/)
})

test('notes API replaces static topic counts and difficulty totals, preserving attempts', () => {
  const route = read('app/api/notes/topic/route.ts')
  assert.match(route, /note\.total = topicCounts\.total/)
  assert.match(route, /note\.difficulty = \{ easy: topicCounts\.easy, medium: topicCounts\.medium, hard: topicCounts\.hard \}/)
  assert.match(route, /error: 'bank_counts_unavailable'.*status: 503/)
  assert.match(route, /total: attempted, wrong: wrong \?\? 0/)
  assert.doesNotMatch(route, /if \(!topic\) return/)
})

test('admin and practice labels refresh and do not manufacture review coverage', () => {
  const admin = read('app/admin/page.tsx')
  assert.match(admin, /value=\{<LiveBankCount \/>\}/)
  assert.doesNotMatch(admin, /getSubjectQuestions|reviewedTotal/)
  assert.match(admin, /label="覆蓋率".*value="—"/)
  const practice = read('app/practice/page.tsx')
  assert.match(practice, /<LiveBankCount subject=\{s\.id\} field="mc" \/>/)
  assert.match(practice, /<LiveBankCount subject=\{s\.id\} field="written" \/>/)
  assert.match(practice, /The directory lists \{subjects\.length\} HKDSE subject entries/)
  assert.doesNotMatch(practice, /questions across \{subjects\.length\}|涵蓋 \{subjects\.length\}/)
  assert.doesNotMatch(practice, /getSubjectQuestions/)
  const count = read('components/LiveBankCount.tsx')
  assert.match(count, /useLiveBankCounts\(\)/)
  assert.match(count, /value === null \? '—'/)
})
