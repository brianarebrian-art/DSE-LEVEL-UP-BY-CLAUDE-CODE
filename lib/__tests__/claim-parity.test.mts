// Public metadata and static SEO assets must not advertise volatile bank inventory.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')
const txt = read('public/llms.txt')
const CLAIM_PATTERNS = [
  /([\d][\d,]{3,})\s*(?:[A-Za-z-]+\s+){0,3}(?:questions?|items?)\b/gi,
  /([\d][\d,]{3,})\s*條\s*(?:題|試題|題目)/g,
  /題[數目][^\d\n]{0,8}([\d][\d,]{3,})/g,
]

test('llms.txt omits inventory totals and explains live-only unknown counts', () => {
  assert.match(txt, /counts are unknown/)
  assert.match(txt, /contains no question inventory totals/)
  assert.doesNotMatch(txt, /[\d,]+ questions across|[\d,]+ multiple-choice and|^- [a-z-]+ \d+$/m)
})

test('summary generator cannot restore static inventory totals in llms.txt', () => {
  const generator = read('scripts/gen-question-summary.mts')
  const scope = generator.slice(generator.indexOf('const scope ='))
  assert.match(scope, /contains no question inventory totals/)
  assert.doesNotMatch(scope, /formatCount|summary\[|totalMc|\$\{total\}|\$\{active\.length\}/)
})

test('llms.txt retains when-to-use guidance and limitations', () => {
  assert.match(txt, /##\s*When to use this/i)
  assert.match(txt, /Do NOT reach for us/i)
  for (const must of ['HKEAA past papers', 'listening', 'JUPAS']) assert.ok(txt.includes(must))
})

function claimFiles(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue
    const rel = `${dir}/${e.name}`
    if (e.isDirectory()) claimFiles(rel, out)
    else if (e.name.endsWith('.tsx') && !rel.includes('__tests__')) {
      const src = read(rel)
      if (/export const metadata|'@context'|'@type'/.test(src)) out.push(rel)
    }
  }
  return out
}

test('public metadata and static assets have no literal bank inventory claims', () => {
  const files = ['public/llms.txt', 'app/opengraph-image.tsx', ...claimFiles('app'), ...claimFiles('components')]
  const bad: string[] = []
  for (const f of files) {
    const src = read(f)
    for (const re of CLAIM_PATTERNS) for (const m of src.matchAll(re)) {
      bad.push(`${f}:${src.slice(0, m.index).split('\n').length}: ${m[0]}`)
    }
  }
  assert.deepEqual(bad, [], 'Remove volatile counts from externally cached surfaces; build-time parity is not live parity.')
})

test('social image and root structured data have no generated inventory dependency', () => {
  for (const file of ['app/layout.tsx', 'app/opengraph-image.tsx', 'app/manifest.ts']) {
    assert.doesNotMatch(read(file), /TOTAL_QUESTIONS|SUBJECT_COUNT|summary\.generated|questionCount|getActiveSubjects/)
  }
})

test('negative self-test: original-item claims are still detected', () => {
  const hit = [...'we hold 27,106 original items'.matchAll(CLAIM_PATTERNS[0])]
  assert.equal(hit.length, 1)
  assert.equal(Number(hit[0][1].replace(/,/g, '')), 27106)
})
