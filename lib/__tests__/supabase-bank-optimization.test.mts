import test from 'node:test'
import assert from 'node:assert/strict'
import Module from 'node:module'

// 攔截 CJS require('server-only')，避免喺 Node 測試環境報錯（唔改 supabaseBank 嘅 guard）。
type ModuleLoad = (this: unknown, request: string, ...args: unknown[]) => unknown
const moduleInternals = Module as unknown as { _load: ModuleLoad }
const originalModuleLoad = moduleInternals._load
moduleInternals._load = function (request, ...args) {
  if (request === 'server-only' || request.includes('/server-only/')) return {}
  return originalModuleLoad.call(this, request, ...args)
}

let supabaseBank: typeof import('../practice/supabaseBank.ts')
try {
  supabaseBank = await import('../practice/supabaseBank.ts')
} finally {
  moduleInternals._load = originalModuleLoad
}

function makeMcRow(id: string, topic: string) {
  return {
    id,
    subject: 'math',
    topic,
    type: 'mc',
    difficulty: 'medium',
    data: {
      id,
      subject: 'math',
      topic,
      topicZh: '代數',
      framework: 'algebra',
      frameworkZh: '代數',
      frameworkEmoji: '📐',
      type: 'mc',
      difficulty: 'medium',
      year: 2026,
      marks: 1,
      content: `題目 ${id}`,
      options: ['1', '2', '3', '4'],
      correctIndex: 0,
      explanation: '解析',
    },
  }
}

test('supabaseBank pushes down topic filters for math / m1 and deduplicates 10 concurrent calls', async () => {
  const prevUrl = process.env.SUPABASE_URL
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY
  const prevMode = process.env.QBANK_SOURCE
  const origFetch = globalThis.fetch

  try {
    supabaseBank.clearSupabaseBankCache()
    delete process.env.QBANK_SOURCE
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only'

    const seenUrls: string[] = []
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input)
      seenUrls.push(url)
      if (url.includes('question_bank_versions')) {
        return new Response(JSON.stringify([{ version: 'v-opt-1' }]), { status: 200 })
      }
      if (url.includes('topic=like.m1_')) {
        return new Response(JSON.stringify([makeMcRow('m1-q1', 'm1_binomial_expansion')]), {
          status: 200,
          headers: { 'content-range': '0-0/1' },
        })
      }
      return new Response(JSON.stringify([makeMcRow('math-q1', 'loci')]), {
        status: 200,
        headers: { 'content-range': '0-0/1' },
      })
    }) as typeof fetch

    // 並發 10 個請求同一科：只應該打 1 次版本表 + 1 次題庫表。
    const results = await Promise.all(
      Array.from({ length: 10 }, () => supabaseBank.loadSubjectQuestionsFromSupabase('math')),
    )
    assert.equal(results.length, 10)
    for (const r of results) {
      assert.equal(r.length, 1)
      assert.equal(r[0].id, 'math-q1')
    }
    const questionFetches = seenUrls.filter((u) => u.includes('/rest/v1/questions'))
    assert.equal(questionFetches.length, 1)
    assert.match(questionFetches[0], /and=\(topic\.not\.like\.m1_\*,topic\.not\.like\.m2_\*\)/)

    // M1 應該下推 topic=like.m1_*
    const m1Rows = await supabaseBank.loadSubjectQuestionsFromSupabase('m1')
    assert.equal(m1Rows.length, 1)
    assert.equal(m1Rows[0].id, 'm1-q1')
    const m1Fetch = seenUrls.find((u) => u.includes('topic=like.m1_'))
    assert.ok(m1Fetch, 'Expected m1 query to push down topic=like.m1_*')
  } finally {
    globalThis.fetch = origFetch
    supabaseBank.clearSupabaseBankCache()
    if (prevUrl === undefined) delete process.env.SUPABASE_URL
    else process.env.SUPABASE_URL = prevUrl
    if (prevSvc === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc
    if (prevMode === undefined) delete process.env.QBANK_SOURCE
    else process.env.QBANK_SOURCE = prevMode
  }
})

test('supabaseBank fetches remaining pages when Content-Range total exceeds PAGE_SIZE', async () => {
  const prevUrl = process.env.SUPABASE_URL
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY
  const prevMode = process.env.QBANK_SOURCE
  const origFetch = globalThis.fetch

  try {
    supabaseBank.clearSupabaseBankCache()
    delete process.env.QBANK_SOURCE
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only'

    const seenRanges: string[] = []
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      if (url.includes('question_bank_versions')) {
        return new Response(JSON.stringify([{ version: 'v-opt-2' }]), { status: 200 })
      }
      const headers = (init?.headers ?? {}) as Record<string, string>
      const range = headers.Range || ''
      seenRanges.push(range)
      if (range === '0-999') {
        const page0 = Array.from({ length: 1000 }, (_, i) => makeMcRow(`q-${i}`, 'loci'))
        return new Response(JSON.stringify(page0), {
          status: 200,
          headers: { 'content-range': '0-999/1500' },
        })
      }
      if (range === '1000-1999') {
        const page1 = Array.from({ length: 500 }, (_, i) => makeMcRow(`q-${1000 + i}`, 'loci'))
        return new Response(JSON.stringify(page1), {
          status: 200,
          headers: { 'content-range': '1000-1499/1500' },
        })
      }
      throw new Error(`Unexpected range: ${range}`)
    }) as typeof fetch

    const rows = await supabaseBank.loadSubjectQuestionsFromSupabase('chinese')
    assert.equal(rows.length, 1500)
    assert.deepEqual(seenRanges, ['0-999', '1000-1999'])
  } finally {
    globalThis.fetch = origFetch
    supabaseBank.clearSupabaseBankCache()
    if (prevUrl === undefined) delete process.env.SUPABASE_URL
    else process.env.SUPABASE_URL = prevUrl
    if (prevSvc === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc
    if (prevMode === undefined) delete process.env.QBANK_SOURCE
    else process.env.QBANK_SOURCE = prevMode
  }
})

test('loadQuestionFromSupabase queries only the paired rows, not the whole bank', async () => {
  const prevUrl = process.env.SUPABASE_URL
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY
  const prevMode = process.env.QBANK_SOURCE
  const origFetch = globalThis.fetch
  try {
    supabaseBank.clearSupabaseBankCache()
    delete process.env.QBANK_SOURCE
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only'
    const seenUrls: string[] = []
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input)
      seenUrls.push(url)
      return new Response(JSON.stringify([makeMcRow('math-q9', 'loci')]), { status: 200 })
    }) as typeof fetch

    const q = await supabaseBank.loadQuestionFromSupabase('math', 'math-q9_en')
    assert.equal(q?.id, 'math-q9')
    assert.equal(seenUrls.length, 1)
    assert.match(seenUrls[0], /id=in\.\(/)
    assert.match(seenUrls[0], /published=eq\.true/)
    assert.match(seenUrls[0], /grade=eq\.A/)
    // Second check of the same question is served from the single cache.
    const again = await supabaseBank.loadQuestionFromSupabase('math', 'math-q9')
    assert.equal(again?.id, 'math-q9')
    assert.equal(seenUrls.length, 1)
  } finally {
    globalThis.fetch = origFetch
    supabaseBank.clearSupabaseBankCache()
    if (prevUrl === undefined) delete process.env.SUPABASE_URL
    else process.env.SUPABASE_URL = prevUrl
    if (prevSvc === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc
    if (prevMode === undefined) delete process.env.QBANK_SOURCE
    else process.env.QBANK_SOURCE = prevMode
  }
})
