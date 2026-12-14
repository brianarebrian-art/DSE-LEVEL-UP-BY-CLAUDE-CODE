// ============================================================================
// math-renders.test.mts — every formula in every question can be drawn
// ----------------------------------------------------------------------------
// Founders' reply 39a (2026-10-08). Seventeen physics questions wrote the unit as
// \text{\Omega}. KaTeX cannot parse that, and components/MathText.tsx renders with
// throwOnError: false, so instead of failing anywhere visible the page showed a red
// "\Omega" to students, eleven of them live. Nothing caught it because no check ever
// drew the formulas.
//
// This test splits every string of every question (all subjects, withdrawn included)
// the way MathText does and parses each math span with KaTeX, strictly. It imports
// the real tokeniser (lib/mathTextTokens.ts) instead of replicating the split:
// the old replicated version omitted MathText's currency-protection regex, which
// is exactly why that regex eating digit-led formulas ($2x^2-5x-3=0$) and
// mispairing English currency (HK$480,000 and HK$170,000) went unseen
// (notes scan 2026-12-14: 141 fields across 38 study notes).
// ============================================================================
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const pick = <T,>(m: T): T => ((m as { default?: T }).default ?? m)
const katex = pick(await import('katex')) as { renderToString: (tex: string, o: object) => string }
const I = pick(await import('../../data/questions/index.ts')) as { getSubjectQuestionsRaw: (s: string) => object[] }
const S = pick(await import('../../data/subjects.ts')) as { subjects: { id: string }[] }
const { tokenizeMathText } = await import('../mathTextTokens.ts')
const notes = await import('../notes/studyNotes.ts')
const { normalizeMath } = await import('../../app/notes/[subject]/[topic]/noteText.ts')

// The same tokenising as components/MathText.tsx: the real function, not a copy.
/** The math spans of one string, as MathText would hand them to KaTeX. */
function mathSpans(text: string): { tex: string; display: boolean }[] {
  return tokenizeMathText(text)
    .filter((t) => t.kind === 'math')
    .map((t) => ({ tex: (t as { tex: string }).tex, display: (t as { display: boolean }).display }))
}

/** KaTeX's complaint about the first span of `text` it cannot parse, or null. */
function unparsable(text: string): string | null {
  for (const { tex, display } of mathSpans(text)) {
    try {
      katex.renderToString(tex, { throwOnError: true, strict: 'ignore', displayMode: display })
    } catch (e) {
      return `${tex.slice(0, 60)} → ${(e as Error).message.slice(0, 80)}`
    }
  }
  return null
}

function strings(v: unknown, field: string, out: [string, string][]): void {
  if (typeof v === 'string') out.push([field, v])
  else if (Array.isArray(v)) for (const x of v) strings(x, field, out)
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, k, out)
}

test('MathText uses the shared tokeniser, with no currency regex of its own', () => {
  const src = readFileSync(`${ROOT}components/MathText.tsx`, 'utf8')
  assert.match(src, /import \{ tokenizeMathText \} from '@\/lib\/mathTextTokens'/, 'shared tokeniser')
  assert.match(src, /tokenizeMathText\(text\)/, 'rendering goes through it')
  assert.doesNotMatch(src, /\\d\[\\d,\]/, 'the old currency-protection regex is gone')
  assert.match(src, /output: 'htmlAndMathml'/, 'MathML for screen readers stays')
})

test('self-test: the check catches an unparsable span and leaves currency alone', () => {
  assert.ok(unparsable('$10\\,\\text{\\Omega}$'))
  assert.equal(unparsable('$10\\,\\Omega$'), null)
  assert.equal(unparsable('售價 \\$500，成本 \\$300'), null)
  assert.ok(unparsable('$$\\frac{1}{$$'))
})

test('every formula in every question bank can be drawn', () => {
  const bad: string[] = []
  let questions = 0
  for (const { id: subject } of S.subjects) {
    for (const q of I.getSubjectQuestionsRaw(subject)) {
      questions++
      const fields: [string, string][] = []
      strings(q, '', fields)
      for (const [field, text] of fields) {
        const why = unparsable(text)
        if (why) bad.push(`${subject}/${(q as { id: string }).id} [${field}] ${why}`)
      }
    }
  }
  assert.ok(questions > 20000, `only ${questions} questions scanned; the scan went blind`)
  assert.deepEqual(bad, [], `${bad.length} formula(s) cannot be drawn:\n  ${bad.slice(0, 20).join('\n  ')}`)
})

// 2026-12-14: currency vs formula. Digit-led formulas must render; real money
// must stay literal even when two amounts share a sentence. Each case pins the
// exact token split, and every split must be lossless (raws rejoin to the input).
test('currency stays literal and digit-led formulas render', () => {
  const show = (s: string) =>
    tokenizeMathText(s)
      .map((t) => (t.kind === 'math' ? `[${t.display ? '$$' : '$'}${t.tex}]` : `(${t.text})`))
      .join(' ')
  const cases: [string, string][] = [
    // digit-led formulas (the old regex ate the opening $2 / $72 / $1200)
    ['解 $2x^2-5x-3=0$。', '(解 ) [$2x^2-5x-3=0] (。)'],
    ['$72 \\times 70 = 5040$', '[$72 \\times 70 = 5040]'],
    ['$1200$', '[$1200]'],
    ['$3x+2y=13$', '[$3x+2y=13]'],
    ['$6CO_2 + 6H_2O$', '[$6CO_2 + 6H_2O]'],
    // letter-led formulas
    ['$x^2+3x-4=0$', '[$x^2+3x-4=0]'],
    ['$AB \\parallel CD$', '[$AB \\parallel CD]'],
    // HK$ currency, English sentence punctuation included
    [
      'assets of HK$480,000 and liabilities of HK$170,000. Find capital; the answer is HK$310,000.',
      '(assets of HK$480,000 and liabilities of HK$170,000. Find capital; the answer is HK$310,000.)',
    ],
    ['售價 HK$120,000，成本 HK$80,000', '(售價 HK$120,000，成本 HK$80,000)'],
    // bare $ currency
    ['$45 billion', '($45 billion)'],
    ['售價 $120,000、成本 $80,000', '(售價 $120,000、成本 $80,000)'],
    ['售價 $120,000，成本 $80,000，利潤多少？', '(售價 $120,000，成本 $80,000，利潤多少？)'],
    ['$500元和$300元', '($500元和$300元)'],
    // currency and formula in one sentence
    ['HK$500 的 $x$ 倍是 HK$1,000，即 $500x=1000$', '(HK$500 的 ) [$x] ( 倍是 HK$1,000，即 ) [$500x=1000]'],
    ['If the price is $45 and $x=3$, find $45x$.', '(If the price is $45 and ) [$x=3] (, find ) [$45x] (.)'],
    ['cost $45, formula $x=1$', '(cost $45, formula ) [$x=1]'],
    // percent: formula form renders, plain text stays plain, unescaped % stays literal
    ['增長 $50\\%$，即 50%', '(增長 ) [$50\\%] (，即 50%)'],
    ['$50%$', '($50%$)'],
    // unmatched $
    ['價錢是 $', '(價錢是 $)'],
    ['a $ b', '(a $ b)'],
    // mixed Chinese / English
    ['已知 $x=2$，find $y$ 的值。', '(已知 ) [$x=2] (，find ) [$y] ( 的值。)'],
    // display math
    ['$$x^2+y^2=z^2$$', '[$$x^2+y^2=z^2]'],
    ['前 $$\\frac{a}{b}$$ 後', '(前 ) [$$\\frac{a}{b}] ( 後)'],
    // escaped dollars
    ['售價 \\$500，成本 \\$300', '(售價 $500，成本 $300)'],
    ['$\\text{售價} = \\$500$', '[$\\text{售價} = \\$500]'],
  ]
  for (const [input, expected] of cases) {
    assert.equal(show(input), expected, input)
    assert.equal(tokenizeMathText(input).map((t) => t.raw).join(''), input, `lossless: ${input}`)
  }
})

// The notes template used to prepend {} to digit-led formulas to dodge the old
// currency regex. With the tokeniser fixed that dodge is removed; the other
// normalisations (\(...\) conversion, bare x^2 wrapping) must keep working,
// and digit-led formulas must pass through untouched.
test('notes normalizeMath no longer dodges digit-led formulas', () => {
  assert.equal(normalizeMath('解 $2x^2-5x-3=0$'), '解 $2x^2-5x-3=0$')
  assert.equal(normalizeMath('\\(x^2\\)'), '$x^2$')
  assert.equal(normalizeMath('\\[x^2\\]'), '$$x^2$$')
  assert.equal(normalizeMath('裸寫 x^2 同 x_{n}'), '裸寫 $x^2$ 同 $x_{n}$')
  assert.equal(normalizeMath('HK$480,000 and HK$170,000'), 'HK$480,000 and HK$170,000')
})

// Every study-note field through the real tokeniser: splits are lossless, no
// math span is a mispaired currency sentence, HK$ amounts stay literal, and
// digit-led formulas really are present and recognised (the scan is not blind).
test('every study note field tokenises without currency mispairing', async () => {
  let noteCount = 0
  let fieldCount = 0
  let digitLed = 0
  let hkAmounts = 0
  const bad: string[] = []
  for (const subject of notes.STUDY_NOTE_SUBJECT_IDS) {
    const byTopic = await notes.getSubjectStudyNotes(subject)
    for (const [topic, note] of Object.entries(byTopic)) {
      noteCount++
      const fields: [string, string][] = []
      strings(note, '', fields)
      for (const [field, text] of fields) {
        fieldCount++
        const tokens = tokenizeMathText(text)
        if (tokens.map((t) => t.raw).join('') !== text) bad.push(`${subject}/${topic} [${field}] not lossless`)
        for (const t of tokens) {
          if (t.kind === 'text') {
            hkAmounts += (t.text.match(/HK\$\d/g) ?? []).length
            continue
          }
          if (/^\d/.test(t.tex.trim())) digitLed++
          const bareTex = t.tex.replace(/\\(?:text|textbf|textit|textrm|mathrm|mathbf|operatorname)\{[^{}]*\}/g, ' ')
          if (/(?:^|[^A-Za-z])HK\s*$/.test(bareTex)) bad.push(`${subject}/${topic} [${field}] math ends in HK: ${t.tex.slice(0, 60)}`)
          if (/[.!?]\s+[A-Z]/.test(bareTex)) bad.push(`${subject}/${topic} [${field}] math is a sentence: ${t.tex.slice(0, 60)}`)
          if (/;\s*[A-Za-z]{2,}/.test(bareTex))
            bad.push(`${subject}/${topic} [${field}] math has prose after ;: ${t.tex.slice(0, 60)}`)
        }
      }
    }
  }
  assert.ok(noteCount >= 290, `only ${noteCount} study notes scanned; the scan went blind`)
  assert.ok(fieldCount > 15000, `only ${fieldCount} note fields scanned`)
  assert.ok(digitLed > 0, 'no digit-led formula recognised in any study note')
  assert.ok(hkAmounts > 0, 'no HK$ amount kept literal in any study note')
  assert.deepEqual(bad, [], `${bad.length} bad tokenisation(s):\n  ${bad.slice(0, 20).join('\n  ')}`)
})

// Founders' reply 48a (2026-10-08): a copied formula carries its LaTeX source ("$5$"), not the
// visible text plus the screen-reader text ("55"). KaTeX's copy-tex listens on `document`, so it
// must be loaded in the browser only: a top-level import would run during server rendering.
test('MathText loads KaTeX copy-tex in the browser only', () => {
  const src = readFileSync(`${ROOT}components/MathText.tsx`, 'utf8')
  assert.match(src, /void import\('katex\/contrib\/copy-tex'\)/, 'loaded with a dynamic import')
  assert.match(src, /useEffect\(loadCopyTex, \[\]\)/, 'from an effect, after the page is in the browser')
  assert.doesNotMatch(src, /^import .*copy-tex/m, 'never a top-level import')
})
