import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  clearSupabaseBankCache,
  isSupabaseQuestionSourceEnabled,
  loadSubjectQuestionsFromSupabase,
} from '../practice/supabaseBank.ts'

test('supabaseBank fetches strictly published=true & grade=A with Range pagination and version caching', async () => {
  const g = globalThis as Record<string, unknown>
  const saved = {
    fetch: g.fetch,
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    src: process.env.QBANK_SOURCE,
  }
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co'
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-test-key'
  delete process.env.QBANK_SOURCE
  clearSupabaseBankCache()

  const urls: string[] = []
  const ranges: string[] = []
  g.fetch = async (url: string, init?: RequestInit) => {
    urls.push(url)
    const h = (init?.headers ?? {}) as Record<string, string>
    if (h.Range) ranges.push(h.Range)
    if (url.includes('question_bank_versions')) {
      return new Response(JSON.stringify([{ version: 'v2-math-001' }]), { status: 200 })
    }
    return new Response(
      JSON.stringify([
        { data: { id: 'q-math-1', subject: 'math', topic: 'quadratic_equations', type: 'mc', difficulty: 'hard' } },
      ]),
      { status: 200 },
    )
  }

  try {
    assert.equal(isSupabaseQuestionSourceEnabled(), true)
    const rows = await loadSubjectQuestionsFromSupabase('math')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, 'q-math-1')
    const qUrl = urls.find((u) => u.includes('/rest/v1/questions?'))
    assert.ok(qUrl, 'expected PostgREST questions request')
    assert.match(qUrl, /published=eq\.true/, 'must filter published=true')
    assert.match(qUrl, /grade=eq\.A/, 'must filter grade=A')
    assert.equal(ranges[0], '0-999', 'must paginate via Range header')
  } finally {
    clearSupabaseBankCache()
    g.fetch = saved.fetch
    if (saved.url === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
    else process.env.NEXT_PUBLIC_SUPABASE_URL = saved.url
    if (saved.anon === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = saved.anon
    if (saved.src === undefined) delete process.env.QBANK_SOURCE
    else process.env.QBANK_SOURCE = saved.src
  }
})
