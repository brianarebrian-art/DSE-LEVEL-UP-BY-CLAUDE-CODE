import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import Module from 'node:module'

// Egress 減量（2026-12-18）：抽題行 DB RPC 只回 ≤40 題、按 id 批量攞題、
// 題數預聚合。呢度驗 server 側呼叫形狀同補抽邏輯，DB 分層語義喺
// migration 入面，live 驗證見部署報告。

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

function makeMcRow(id: string, sel: number, valid = true, topic = 'loci') {
  return {
    id,
    subject: 'math',
    topic,
    type: 'mc',
    difficulty: 'medium',
    sel,
    data: {
      topicZh: '軌跡',
      framework: 'loci',
      content: `題目 ${id}`,
      options: ['1', '2', '3', '4'],
      ...(valid ? { correctIndex: 0 } : {}),
      explanation: valid ? '解析' : '',
    },
  }
}

async function withMockFetch(
  handler: (url: string, body: Record<string, unknown>) => unknown,
  run: () => Promise<void>,
) {
  const prevUrl = process.env.SUPABASE_URL
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY
  const prevMode = process.env.QBANK_SOURCE
  const origFetch = globalThis.fetch
  try {
    supabaseBank.clearSupabaseBankCache()
    delete process.env.QBANK_SOURCE
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_only'
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      const body = init?.body ? JSON.parse(String(init.body)) : {}
      return new Response(JSON.stringify(handler(url, body)), { status: 200 })
    }) as typeof fetch
    await run()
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
}

test('sampleQuestionsFromSupabase calls DB RPC with clamped limit and subject mapping', async () => {
  const calls: { url: string; body: Record<string, unknown> }[] = []
  await withMockFetch(
    (url, body) => {
      calls.push({ url, body })
      return [makeMcRow('m1-q1', 1, true, 'm1_binomial_expansion'), makeMcRow('m1-q2', 2, true, 'm1_binomial_expansion')]
    },
    async () => {
      const qs = await supabaseBank.sampleQuestionsFromSupabase('m1', {
        types: ['mc'],
        limit: 99,
        seed: 'seed-1',
        cooldownIds: ['seen-1'],
      })
      assert.equal(qs.length, 2)
      assert.equal(calls.length, 1)
      assert.match(calls[0].url, /\/rest\/v1\/rpc\/sample_practice_questions$/)
      assert.equal(calls[0].body.p_db_subject, 'math')
      assert.equal(calls[0].body.p_topic_prefix, 'm1_')
      assert.equal(calls[0].body.p_limit, 40)
      assert.deepEqual(calls[0].body.p_cooldown_ids, ['seen-1'])
      assert.ok(Array.isArray(calls[0].body.p_hard_exclude_ids))
    },
  )
})

test('sample top-up: normalize-dropped question is hard-excluded and replaced', async () => {
  const bodies: Record<string, unknown>[] = []
  await withMockFetch(
    (_url, body) => {
      bodies.push(body)
      if (bodies.length === 1) return [makeMcRow('bad-1', 1, false), makeMcRow('good-1', 2)]
      return [makeMcRow('good-2', 1)]
    },
    async () => {
      const qs = await supabaseBank.sampleQuestionsFromSupabase('math', {
        types: ['mc'],
        limit: 2,
        seed: 'seed-2',
      })
      assert.deepEqual(qs.map((q) => q.id), ['good-1', 'good-2'])
      assert.equal(bodies.length, 2)
      assert.equal(bodies[1].p_limit, 1)
      assert.ok((bodies[1].p_hard_exclude_ids as string[]).includes('bad-1'))
      assert.ok((bodies[1].p_hard_exclude_ids as string[]).includes('good-1'))
    },
  )
})

test('loadQuestionsByIdsFromSupabase batches ids through RPC, dedupes _en', async () => {
  const calls: { url: string; body: Record<string, unknown> }[] = []
  await withMockFetch(
    (url, body) => {
      calls.push({ url, body })
      return [makeMcRow('q1', 1), makeMcRow('q2', 2)]
    },
    async () => {
      const qs = await supabaseBank.loadQuestionsByIdsFromSupabase('math', ['q1', 'q1_en', 'q2'])
      assert.deepEqual(qs.map((q) => q.id), ['q1', 'q2'])
      assert.match(calls[0].url, /\/rest\/v1\/rpc\/practice_questions_by_ids$/)
      assert.deepEqual(calls[0].body.p_ids, ['q1', 'q2'])
      assert.deepEqual(calls[0].body.p_exclude_topic_prefixes, ['m1_', 'm2_'])
    },
  )
})

test('practice routes no longer load the whole subject pool', () => {
  const read = (p: string) => readFileSync(p, 'utf8')
  for (const route of [
    'app/api/practice/catalog/route.ts',
    'app/api/questions/bundle/route.ts',
    'app/api/notes/topic/route.ts',
    'app/api/concept-net/preview/route.ts',
    'app/api/practice/session/route.ts',
    'app/api/practice/set-text-counts/route.ts',
  ]) {
    assert.doesNotMatch(read(route), /loadBank\(|loadMcBank\(|loadWrittenBank\(/, route)
  }
  // grade：v3 按 id，v2 舊 token 先至全池 replay
  const grade = read('app/api/practice/grade/route.ts')
  assert.match(grade, /session\.v === 3 \? await loadBankByIds/)
  // set-text 題數行 DB 分組 RPC，CDN 5 分鐘
  const setText = read('app/api/practice/set-text-counts/route.ts')
  assert.match(setText, /readSetTextCounts/)
  assert.match(setText, /s-maxage=300/)
})

test('migration clamps sample to 40 and locks RPCs to service_role', () => {
  const sql = readFileSync('supabase/migrations/20261218230000_egress_sampling_counts.sql', 'utf8')
  assert.match(sql, /least\(40, greatest\(1/)
  assert.match(sql, /sample_practice_questions/)
  assert.match(sql, /live_bank_counts_v3/)
  assert.match(sql, /set_text_counts/)
  assert.match(sql, /revoke all on function public\.sample_practice_questions/)
  assert.doesNotMatch(sql, /grant execute[^;]*to (anon|authenticated|public)/)
})
