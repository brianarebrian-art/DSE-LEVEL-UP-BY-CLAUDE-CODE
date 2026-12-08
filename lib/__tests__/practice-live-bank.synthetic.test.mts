import test, { afterEach, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire, Module } from 'node:module'
import { readFileSync } from 'node:fs'
import { BILINGUAL_PAPER_SUBJECTS, practiceText } from '../localePreference.ts'
import { checkMc, toPublicMcSeeded, toPublicWritten, writtenKey } from '../practice/publicQuestion.ts'
import type { AnyQuestion, MCQuestion } from '../../data/questions/types.ts'

// Never import a real static bank, including when testing the old fallback bug.
let staticReads = 0
const require = createRequire(import.meta.url)
for (const [id, exports] of [
  [require.resolve('server-only'), {}],
  [require.resolve('../../data/questions/load.ts'), { loadSubjectQuestions: async () => {
    staticReads++
    throw new Error('static_read_forbidden')
  } }],
] as const) {
  const stub = new Module(id)
  stub.exports = exports
  stub.loaded = true
  require.cache[id] = stub
}
const { loadBank, loadMcBank, loadWrittenBank } = await import('../practice/bankCache.ts')
const { clearSupabaseBankCache } = await import('../practice/supabaseBank.ts')
const envKeys = ['SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'QBANK_SOURCE'] as const
const savedEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]))
const originalFetch = globalThis.fetch
let calls: Array<{ url: URL; init?: RequestInit }> = []
let rows: unknown[] = []

function fixture(subject = 'math', type: AnyQuestion['type'] = 'mc', suffix = ''): AnyQuestion {
  const common = {
    id: `synthetic-${subject}-${type}${suffix}`, type, subject, topic: 'synthetic_topic',
    topicZh: '合成課題', topicEn: 'Synthetic topic', framework: 'synthetic_framework',
    frameworkZh: '合成框架', frameworkEn: 'Synthetic framework', frameworkEmoji: '',
    difficulty: 'medium' as const, year: 2027, marks: 1,
    content: '合成題幹', contentEn: 'Synthetic stem',
    explanation: '合成解析', explanationEn: 'Synthetic explanation',
  }
  if (type === 'mc') return {
    ...common, type,
    options: ['合成甲', '合成乙', '合成丙', '合成丁'],
    optionsEn: ['Synthetic alpha', 'Synthetic beta', 'Synthetic gamma', 'Synthetic delta'],
    correctIndex: 1, steps: ['合成步驟'], stepsEn: ['Synthetic step'],
    optionNotes: Array.from({ length: 4 }, (_, optionId) => ({ optionId, zh: `合成註解${optionId}`, en: `Synthetic note ${optionId}` })),
  }
  return { ...common, type, referenceAnswer: '合成參考', referenceAnswerEn: 'Synthetic reference', ...(type === 'long' ? { markingScheme: '合成準則', markingSchemeEn: 'Synthetic rubric' } : {}) }
}
function serve(values: unknown[]) { rows = values.map((data) => ({ data })) }
beforeEach(() => {
  staticReads = 0
  calls = []
  rows = []
  clearSupabaseBankCache()
  process.env.SUPABASE_URL = 'https://synthetic.invalid'
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'synthetic-server-key'
  delete process.env.QBANK_SOURCE
  globalThis.fetch = (async (input, init) => {
    const url = new URL(String(input))
    assert.equal(url.origin, 'https://synthetic.invalid', 'No real project requests permitted')
    calls.push({ url, init })
    if (url.pathname.endsWith('/question_bank_versions')) return Response.json([{ version: 'synthetic-v1' }])
    return Response.json(rows)
  }) as typeof fetch
})
afterEach(() => {
  globalThis.fetch = originalFetch
  clearSupabaseBankCache()
  for (const key of envKeys) {
    if (savedEnv[key] === undefined) delete process.env[key]
    else process.env[key] = savedEnv[key]
  }
})

test('missing credentials fail closed with no static bank or network read', async () => {
  for (const missing of ['SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_URL'] as const) {
    const saved = process.env[missing]
    delete process.env[missing]
    await assert.rejects(loadBank('math'), /not configured|required/)
    assert.equal(staticReads, 0)
    assert.equal(calls.length, 0)
    process.env[missing] = saved
  }
})
test('QBANK_SOURCE=static cannot redirect interactive practice to static content', async () => {
  process.env.QBANK_SOURCE = 'static'
  serve([fixture()])
  assert.equal((await loadBank('math')).length, 1)
  assert.equal(staticReads, 0)
})
test('every selection re-reads live published Grade-A rows with server-only authorization and no student data', async () => {
  serve([fixture()])
  assert.equal((await loadMcBank('math')).length, 1)
  serve([]) // Same version: publication can change without a version bump.
  assert.equal((await loadMcBank('math')).length, 0)
  const questionCalls = calls.filter(({ url }) => url.pathname.endsWith('/questions'))
  assert.equal(questionCalls.length, 2)
  for (const { url, init } of questionCalls) {
    assert.equal(url.searchParams.get('subject'), 'eq.math')
    assert.equal(url.searchParams.get('published'), 'eq.true')
    assert.equal(url.searchParams.get('grade'), 'eq.A')
    assert.equal(url.searchParams.get('select'), 'data')
    assert.equal(url.searchParams.get('order'), 'id.asc')
    assert.equal(init?.cache, 'no-store')
    assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer synthetic-server-key')
    assert.equal(init?.method ?? 'GET', 'GET')
    assert.equal(init?.body, undefined)
    assert.ok(!url.toString().includes('student'))
    assert.ok(init?.signal instanceof AbortSignal, 'Unavailable reads have a finite timeout')
  }
})
test('warm bank cannot bypass missing credentials', async () => {
  serve([fixture()])
  await loadBank('math')
  delete process.env.SUPABASE_SERVICE_ROLE_KEY
  await assert.rejects(loadBank('math'), /not configured|required/)
  assert.equal(staticReads, 0)
})
test('database HTTP, transport, and malformed envelope failures never serve a warm or static bank', async () => {
  for (const failure of [
    async () => new Response('', { status: 503 }),
    async () => { throw new Error('synthetic-unavailable') },
    async () => Response.json({ invalid: true }),
    async () => new Response('not-json', { status: 200 }),
  ]) {
    clearSupabaseBankCache()
    serve([fixture()])
    await loadBank('math')
    globalThis.fetch = failure as typeof fetch
    await assert.rejects(loadBank('math'))
    assert.equal(staticReads, 0)
    globalThis.fetch = (async () => Response.json(rows)) as typeof fetch
  }
})
test('all 20 bilingual subjects support complete MC/text/long projections and coherent grading in both locales', async () => {
  assert.equal(BILINGUAL_PAPER_SUBJECTS.size, 20)
  for (const subject of BILINGUAL_PAPER_SUBJECTS) {
    serve(['mc', 'text', 'long'].map((type) => fixture(subject, type as AnyQuestion['type'])))
    const bank = await loadBank(subject)
    assert.equal(bank.length, 3)
    for (const q of bank) {
      for (const locale of ['zh', 'en'] as const) {
        assert.equal(practiceText(subject, q.content, q.contentEn, locale), locale === 'zh' ? q.content : q.contentEn)
        if (q.type === 'mc') {
          const pub = toPublicMcSeeded(q, 'synthetic-student')
          assert.equal(pub.options.length, pub.optionsEn!.length)
          assert.equal('correctIndex' in pub, false)
          assert.equal('explanation' in pub, false)
          for (let i = 0; i < pub.options.length; i++) {
            const selected = locale === 'zh' ? pub.options[i] : pub.optionsEn![i]
            const graded = checkMc(q, selected)
            assert.ok(graded)
            assert.equal('optionIds' in pub, false)
            assert.equal(graded.correct, pub.options[i] === q.options[q.correctIndex])
            assert.equal(practiceText(subject, graded.explanation, graded.explanationEn, locale), locale === 'zh' ? q.explanation : q.explanationEn)
            assert.equal(practiceText(subject, graded.correctText, q.optionsEn![q.correctIndex], locale), locale === 'zh' ? q.options[q.correctIndex] : q.optionsEn![q.correctIndex])
          }
        } else {
          assert.equal('referenceAnswer' in toPublicWritten(q), false)
          const key = writtenKey(q)
          assert.equal('correct' in key, false, 'Written answers remain self-assessed')
          assert.equal(practiceText(subject, key.referenceAnswer, key.referenceAnswerEn, locale), locale === 'zh' ? q.referenceAnswer : q.referenceAnswerEn)
        }
      }
    }
    assert.equal((await loadWrittenBank(subject)).length, 2)
  }
})
test('incomplete bilingual mandatory fields are excluded for every subject and question type', async () => {
  for (const subject of BILINGUAL_PAPER_SUBJECTS) {
    for (const type of ['mc', 'text', 'long'] as const) {
      const fields = ['content', 'contentEn', 'topicZh', 'topicEn', 'frameworkZh', 'frameworkEn', 'explanation', 'explanationEn', ...(type === 'mc' ? ['options', 'optionsEn', 'steps', 'stepsEn', 'optionNotes'] : ['referenceAnswer', 'referenceAnswerEn']), ...(type === 'long' ? ['markingScheme', 'markingSchemeEn'] : [])]
      for (const field of fields) {
        for (const absent of [undefined, null, '   ', []]) {
          const q = { ...fixture(subject, type), [field]: absent }
          serve([q])
          assert.equal((await loadBank(subject)).length, 0, `${subject}/${type}/${field}/${String(absent)}`)
        }
      }
    }
  }
})
test('malformed MC options, answer index, and cross-locale text collisions cannot corrupt grading', async () => {
  const mutations = [
    { optionsEn: undefined }, { optionsEn: ['Synthetic alpha'] }, { optionsEn: ['', 'Synthetic beta'] },
    { options: ['same', 'same'] }, { optionsEn: ['same', 'same'] },
    { optionsEn: ['合成乙', '合成甲'] }, { options: ['only'] },
    { correctIndex: -1 }, { correctIndex: 4 }, { correctIndex: 0.5 }, { correctIndex: '1' },
  ]
  for (const mutation of mutations) {
    serve([{ ...fixture(), ...mutation }])
    clearSupabaseBankCache()
    assert.equal((await loadMcBank('math')).length, 0)
  }
})
test('mandatory bilingual feedback and optional shortcut pairs must be complete and structurally valid', async () => {
  const mutations = [
    { mcHack: '合成捷徑' }, { steps: undefined, stepsEn: undefined }, { steps: [] }, { steps: ['合成步驟'], stepsEn: [] },
    { optionNotes: [{ optionId: 0, zh: '合成註解', en: 'Synthetic note' }] },
    { optionNotes: [{ optionId: 0, zh: '合成註解', en: 'Synthetic note' }, { optionId: 0, zh: '合成註解', en: 'Synthetic note' }] },
  ]
  for (const mutation of mutations) {
    serve([{ ...fixture(), ...mutation }])
    clearSupabaseBankCache()
    assert.equal((await loadBank('math')).length, 0)
  }
  for (const field of ['markingScheme', 'markingSchemeEn']) {
    const q = { ...fixture('math', 'long'), [field]: undefined }
    serve([q])
    clearSupabaseBankCache()
    assert.equal((await loadWrittenBank('math')).length, 0)
  }
})
test('bad row types, wrong subjects, duplicate ids, and invalid metadata never enter the student bank', async () => {
  serve([null, 7, {}, { ...fixture(), subject: 'physics' }, { ...fixture(), type: 'essay' }, { ...fixture(), marks: 0 }, { ...fixture(), difficulty: 'unknown' }, { ...fixture(), year: '2027' }])
  assert.equal((await loadBank('math')).length, 0)
  clearSupabaseBankCache()
  serve([fixture(), { ...fixture(), correctIndex: 0 }])
  assert.equal((await loadMcBank('math')).length, 0)
})
test('pagination remains published/A-only and terminates with a bounded final page', async () => {
  const page = Array.from({ length: 1000 }, (_, i) => ({ data: fixture('math', 'mc', `-${i}`) }))
  globalThis.fetch = (async (input, init) => {
    const url = new URL(String(input))
    if (url.pathname.endsWith('/question_bank_versions')) return Response.json([{ version: 'synthetic-v1' }])
    calls.push({ url, init })
    const range = new Headers(init?.headers).get('Range')
    return Response.json(range === '0-999' ? page : [{ data: fixture('math', 'mc', '-last') }])
  }) as typeof fetch
  assert.equal((await loadBank('math')).length, 1001)
  assert.deepEqual(calls.map(({ init }) => new Headers(init?.headers).get('Range')), ['0-999', '1000-1999'])
  assert.ok(calls.every(({ url }) => url.searchParams.get('published') === 'eq.true' && url.searchParams.get('grade') === 'eq.A'))
})
test('complete optional bilingual feedback is preserved, not generated or reordered', async () => {
  const q: MCQuestion = {
    ...fixture() as MCQuestion,
    mcHack: '合成捷徑', mcHackEn: 'Synthetic shortcut',
    steps: ['合成步驟'], stepsEn: ['Synthetic step'],
    optionNotes: [
      { optionId: 0, zh: '合成甲註', en: 'Synthetic alpha note' },
      { optionId: 1, zh: '合成乙註', en: 'Synthetic beta note' },
      { optionId: 2, zh: '合成丙註', en: 'Synthetic gamma note' },
      { optionId: 3, zh: '合成丁註', en: 'Synthetic delta note' },
    ],
  }
  serve([q])
  const bank = await loadMcBank('math')
  assert.equal(bank.length, 1)
  assert.deepEqual(bank[0], q)
  assert.equal(checkMc(bank[0], q.optionsEn![q.correctIndex])?.correct, true)
})
test('transport exceptions never expose credentials, student text, or upstream details', async () => {
  globalThis.fetch = (async () => { throw new Error('synthetic-server-key synthetic-student-answer https://synthetic.invalid') }) as typeof fetch
  await assert.rejects(loadBank('math'), (error: unknown) => {
    assert.ok(error instanceof Error)
    assert.equal(error.message, 'Supabase question bank is unavailable')
    assert.equal(error.cause, undefined)
    return true
  })
})
test('a failed later page cannot return a partially fetched bank', async () => {
  let page = 0
  globalThis.fetch = (async () => {
    page++
    return page === 1
      ? Response.json(Array.from({ length: 1000 }, (_, i) => ({ data: fixture('math', 'mc', `-${i}`) })))
      : new Response('', { status: 503 })
  }) as typeof fetch
  await assert.rejects(loadBank('math'), /unavailable/)
  assert.equal(page, 2)
  assert.equal(staticReads, 0)
})
test('invalid subject identifiers fail before any network request', async () => {
  await assert.rejects(loadBank('math&grade=eq.B'), /Invalid question bank subject/)
  assert.equal(calls.length, 0)
})
test('student bank module has no static bank dependency', () => {
  const src = readFileSync(new URL('../practice/bankCache.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(src, /data\/questions\/load|staticCache|loadSubjectQuestions\(/)
})

test('missing both mandatory paired fields cannot pass bilingual validation', async () => {
  for (const subject of BILINGUAL_PAPER_SUBJECTS) {
    for (const type of ['mc', 'text', 'long'] as const) {
      for (const field of ['explanation', ...(type === 'mc' ? ['options', 'steps'] : ['referenceAnswer']), ...(type === 'long' ? ['markingScheme'] : [])]) {
        serve([{ ...fixture(subject, type), [field]: undefined, [`${field}En`]: undefined }])
        assert.equal((await loadBank(subject)).length, 0, `${subject}/${type}/${field} pair`)
      }
    }
  }
})
test('bilingual MC requires exactly four paired options and four complete indexed notes', async () => {
  for (const subject of BILINGUAL_PAPER_SUBJECTS) {
    const q = fixture(subject) as MCQuestion
    for (const count of [2, 3, 5, 6]) {
      const options = Array.from({ length: count }, (_, i) => `合成${i}`)
      const optionsEn = Array.from({ length: count }, (_, i) => `Synthetic ${i}`)
      const optionNotes = Array.from({ length: count }, (_, optionId) => ({ optionId, zh: '合成註解', en: 'Synthetic note' }))
      serve([{ ...q, options, optionsEn, optionNotes }])
      assert.equal((await loadBank(subject)).length, 0, `${subject}/${count} options`)
    }
    for (const missing of ['zh', 'en'] as const) {
      for (const absent of [undefined, null, '   ']) {
        const optionNotes = q.optionNotes!.map((note, i) => i === 2 ? { ...note, [missing]: absent } : note)
        serve([{ ...q, optionNotes }])
        assert.equal((await loadBank(subject)).length, 0, `${subject}/note/${missing}`)
      }
    }
    serve([{ ...q, optionNotes: undefined }])
    assert.equal((await loadBank(subject)).length, 0, `${subject}/missing notes`)
  }
})
test('monolingual papers accept complete source content without invented translations or bilingual-only MC feedback', async () => {
  for (const subject of ['chinese', 'chinese-history', 'chinese-literature', 'english', 'english-literature']) {
    for (const type of ['mc', 'text', 'long'] as const) {
      const q = { ...fixture(subject, type) } as unknown as Record<string, unknown>
      for (const field of Object.keys(q)) if (field.endsWith('En')) delete q[field]
      if (type === 'mc') { delete q.optionNotes; delete q.steps }
      if (type === 'long') { delete q.explanation; delete q.markingScheme }
      serve([q])
      assert.equal((await loadBank(subject)).length, 1, `${subject}/${type}`)
    }
  }
})
test('bank and credentials modules enforce the server-only import boundary', () => {
  for (const path of ['../practice/bankCache.ts', '../practice/supabaseBank.ts', '../supabase/practiceCredentials.ts']) {
    const src = readFileSync(new URL(path, import.meta.url), 'utf8')
    assert.match(src, /^import ['"]server-only['"]/m)
  }
  const loader = readFileSync(new URL('../practice/supabaseBank.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(loader, /process\.env/)
})
