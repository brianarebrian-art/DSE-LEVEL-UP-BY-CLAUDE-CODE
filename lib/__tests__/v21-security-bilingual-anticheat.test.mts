import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  ANSWER_LANGUAGE_EXCEPTIONS,
  answerLanguageLabel,
  BILINGUAL_PAPER_SUBJECTS,
  CHINESE_ONLY_PAPER_SUBJECTS,
  ENGLISH_PAPER_SUBJECTS,
  hasBilingualDsePaper,
  isChineseOnlyPaperSubject,
  isEnglishPaperSubject,
  practiceText,
} from '../localePreference.ts'
import {
  checkCatalogRateLimit,
  clearCatalogRateLimit,
  evaluateTimingFlag,
  MAX_CATALOG_SLICE,
  seededOptionOrder,
  selectAntiCheatSlice,
} from '../practice/antiCheat.ts'
import { checkMc, toPublicMc, toPublicMcSeeded } from '../practice/publicQuestion.ts'
// supabaseBank 頂層 import 'server-only'（用 service role key，唔准入 client bundle）。
// 測試環境唔係 react-server 條件，直接 static import 會成檔載入失敗。
// 唔好刪 supabaseBank 嘅 server-only guard 嚟就測試。
//
// 點解要兩條路一齊 mock（CI #918 實證：淨 registerHooks 仍然 crash）：
// 測試用 `tsx --test` 跑，package.json 冇 "type": "module"，所以
// supabaseBank.ts 俾 tsx 當 CommonJS 轉譯，入面嘅 import 'server-only'
// 變成 require('server-only')，經 CJS Module._load 載入，繞過 ESM 嘅
// registerHooks load hook（hook 只管 ESM loader 條路）。
// 所以 ESM 路用 registerHooks、CJS 路用 Module._load 攔截，兩邊都俾空模組，
// 同 subject-notes-live-counts 測試 mock useLiveBankCounts 嘅雙路做法一致。
import Module, { registerHooks } from 'node:module'
registerHooks({
  load(url, context, nextLoad) {
    if (url.includes('/server-only/')) return { format: 'commonjs', source: '', shortCircuit: true }
    return nextLoad(url, context)
  },
})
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
const {
  clearSupabaseBankCache,
  isSupabaseQuestionSourceEnabled,
  loadSubjectQuestionsFromSupabase,
} = supabaseBank
import type { MCQuestion } from '../../data/questions/types.ts'

const SAMPLE_MC: MCQuestion = {
  id: 'math_quad_v2_001',
  type: 'mc',
  subject: 'math',
  topic: 'quadratic_equations',
  topicZh: '二次方程',
  topicEn: 'Quadratic Equations',
  framework: 'algebra',
  frameworkZh: '代數',
  frameworkEn: 'Algebra',
  frameworkEmoji: '📐',
  difficulty: 'hard',
  year: 2027,
  marks: 1,
  content: '若方程 x² - 6x + k = 0 有兩個相等實根，求 k 的值。',
  contentEn: 'If the equation x² - 6x + k = 0 has two equal real roots, find the value of k.',
  options: ['6', '9', '12', '36'],
  optionsEn: ['6', '9', '12', '36'],
  correctIndex: 1,
  explanation: '判別式 Δ = (-6)² - 4(1)(k) = 0，故 k = 9。',
  explanationEn: 'Discriminant Δ = (-6)² - 4(1)(k) = 0, therefore k = 9.',
  expected_seconds: 90,
  difficulty_level: 5,
  question_subtype: 'calculation',
  knowledge_tags: ['discriminant', 'quadratic_equations'],
}

test('25-subject HKDSE language classification covers 3 zh-only + 2 en-only + 20 bilingual', () => {
  assert.equal(CHINESE_ONLY_PAPER_SUBJECTS.size, 3)
  assert.equal(ENGLISH_PAPER_SUBJECTS.size, 2)
  assert.equal(BILINGUAL_PAPER_SUBJECTS.size, 20)

  const union = new Set([
    ...CHINESE_ONLY_PAPER_SUBJECTS,
    ...ENGLISH_PAPER_SUBJECTS,
    ...BILINGUAL_PAPER_SUBJECTS,
  ])
  assert.equal(union.size, 25, 'All 25 subjects must be disjoint and complete')

  assert.equal(isChineseOnlyPaperSubject('chinese'), true)
  assert.equal(isEnglishPaperSubject('english'), true)
  assert.equal(hasBilingualDsePaper('math'), true)
  assert.equal(hasBilingualDsePaper('physics'), true)
  assert.equal(hasBilingualDsePaper('chinese'), false)
  assert.equal(hasBilingualDsePaper('english'), false)

  // Chinese-only subject always stays Chinese even under English UI
  assert.equal(practiceText('chinese', '文言文題幹', 'English gloss', 'en'), '文言文題幹')
  // English-only subject always stays English even under Chinese UI
  assert.equal(practiceText('english', '中文註解', 'Original passage', 'zh'), 'Original passage')
  // Bilingual dual-paper subject switches smoothly
  assert.equal(practiceText('math', '求解', 'Find the value', 'zh'), '求解')
  assert.equal(practiceText('math', '求解', 'Find the value', 'en'), 'Find the value')
})

test('answerLanguageLabel: 25 subjects non-empty zh+en, 5 exceptions carry exception sentence, other 20 do not', () => {
  const all = [
    ...CHINESE_ONLY_PAPER_SUBJECTS,
    ...ENGLISH_PAPER_SUBJECTS,
    ...BILINGUAL_PAPER_SUBJECTS,
  ]
  assert.equal(all.length, 25)
  assert.deepEqual(Object.keys(ANSWER_LANGUAGE_EXCEPTIONS).sort(), [
    'ethics-religious',
    'm1',
    'm2',
    'math',
    'music',
  ])

  const exceptionSentences = {
    zh: [
      '數學必修同延伸部分須用同一語言版本。',
      '音樂所有卷別須用同一語言。',
      '2027 年卷二單元一佛教只設中文版。',
    ],
    en: [
      'Mathematics compulsory and extended parts must use the same language version.',
      'All Music papers must use the same language.',
      'In 2027, Paper 2 Unit 1 (Buddhism) is offered in Chinese only.',
    ],
  }

  for (const id of all) {
    for (const locale of ['zh', 'en'] as const) {
      const label = answerLanguageLabel(id, locale)
      assert.ok(label.trim().length > 0, `${id} ${locale} label must be non-empty`)
      const exception = ANSWER_LANGUAGE_EXCEPTIONS[id]
      if (exception) {
        assert.ok(
          label.includes(exception[locale]),
          `${id} ${locale} label must include its exception sentence`,
        )
      } else {
        for (const sentence of exceptionSentences[locale]) {
          assert.ok(
            !label.includes(sentence),
            `${id} ${locale} label must not include exception sentence: ${sentence}`,
          )
        }
      }
    }
  }

  // 分類句逐字（清單批准文字）
  assert.equal(
    answerLanguageLabel('chinese', 'zh'),
    '本科只設中文試卷，題目以中文作答；介面語言跟你嘅選擇。',
  )
  assert.equal(
    answerLanguageLabel('english', 'en'),
    'This subject is examined in English only, so its questions stay in English; the interface around them follows your language choice.',
  )
  assert.equal(
    answerLanguageLabel('physics', 'zh'),
    '本科設中文版同英文版試卷，報考時揀一種語言版本。',
  )
  assert.equal(
    answerLanguageLabel('physics', 'en'),
    'This subject offers Chinese and English paper versions; you choose one language version when you enter.',
  )
  assert.equal(
    answerLanguageLabel('ethics-religious', 'en'),
    'This subject offers Chinese and English paper versions; you choose one language version when you enter. In 2027, Paper 2 Unit 1 (Buddhism) is offered in Chinese only.',
  )
  assert.equal(answerLanguageLabel('unknown-subject', 'zh'), '')
  assert.equal(answerLanguageLabel(null, 'en'), '')
})

test('DOCX Layer 1 + Layer 5: seededOptionOrder is deterministic per student and independent across students', () => {
  const orderA1 = seededOptionOrder('u:student-alice', 'math_quad_v2_001', 4)
  const orderA2 = seededOptionOrder('u:student-alice', 'math_quad_v2_001', 4)
  assert.deepEqual(orderA1, orderA2, 'Same student must see identical option order on refresh')
  assert.deepEqual([...orderA1].sort(), [0, 1, 2, 3])

  // Check uniform spread of correct option position across 400 students
  const posCounts = [0, 0, 0, 0]
  for (let i = 0; i < 400; i++) {
    const pub = toPublicMcSeeded(SAMPLE_MC, `u:student-${i}`)
    assert.equal('optionIds' in pub, false, 'stored option indices must not reach the client')
    assert.equal(pub.options.length, 4)
    assert.deepEqual([...pub.options].sort(), [...SAMPLE_MC.options].sort())
    const correctPos = pub.options.indexOf(SAMPLE_MC.options[SAMPLE_MC.correctIndex])
    assert.ok(correctPos >= 0 && correctPos < 4)
    posCounts[correctPos]++
  }
  for (const c of posCounts) {
    assert.ok(c >= 65 && c <= 135, `Expected near-uniform ~25% spread, got ${JSON.stringify(posCounts)}`)
  }
  assert.equal('optionIds' in toPublicMc(SAMPLE_MC, () => 0.5), false)
})

test('DOCX Layer 4 + Anti-Scraping: selectAntiCheatSlice caps slice size, stratifies topics, and respects cooldown excludeIds', () => {
  const bigBank = Array.from({ length: 180 }, (_, i) => ({
    id: `q_${i}`,
    topic: `topic_${i % 6}`,
    difficulty: (['easy', 'medium', 'hard'] as const)[i % 3],
  }))

  // Even if caller requests 500 questions (scraping attempt), server caps at MAX_CATALOG_SLICE (25)
  const slice = selectAntiCheatSlice(bigBank, { seed: 'u:scraper', limit: 500 })
  assert.equal(slice.length, MAX_CATALOG_SLICE)

  // Stratified across all 6 topics
  const topics = new Set(slice.map((q) => q.topic))
  assert.equal(topics.size, 6)

  // Cooldown exclusion avoids recently attempted IDs
  const excluded = new Set(bigBank.slice(0, 100).map((q) => q.id))
  const freshSlice = selectAntiCheatSlice(bigBank, {
    seed: 'u:student-1',
    limit: 20,
    excludeIds: excluded,
  })
  assert.equal(freshSlice.length, 20)
  for (const q of freshSlice) {
    assert.equal(excluded.has(q.id), false, 'Should pick unseen questions before cooled ones')
  }

  // Classmate overlap across 180-question pool for two different students should be well under 30%
  const s1 = new Set(selectAntiCheatSlice(bigBank, { seed: 'u:classmate-1', limit: 20 }).map((q) => q.id))
  const s2 = new Set(selectAntiCheatSlice(bigBank, { seed: 'u:classmate-2', limit: 20 }).map((q) => q.id))
  const overlap = [...s1].filter((id) => s2.has(id)).length / 20
  assert.ok(overlap < 0.35, `Expected low classmate overlap, got ${(overlap * 100).toFixed(1)}%`)
})

test('DOCX §7 P1: checkMc grades both Chinese and English option text and flags fast hard solves non-punitively', () => {
  const bilingualQ: MCQuestion = {
    ...SAMPLE_MC,
    options: ['甲：零', '乙：九', '丙：十二', '丁：三十六'],
    optionsEn: ['Zero', 'Nine', 'Twelve', 'Thirty-six'],
    correctIndex: 1,
  }
  const zhRes = checkMc(bilingualQ, '乙：九', { durationMs: 32_000 })
  assert.ok(zhRes && zhRes.correct && zhRes.timingFlag === 'normal')

  const enRes = checkMc(bilingualQ, 'Nine', { durationMs: 4_500 })
  assert.ok(enRes && enRes.correct && enRes.timingFlag === 'suspicious_fast')

  // Wrong fast answer is NOT flagged as suspicious_fast
  const wrongFast = checkMc(bilingualQ, 'Zero', { durationMs: 2_000 })
  assert.ok(wrongFast && !wrongFast.correct && wrongFast.timingFlag === 'normal')

  const timingEasy = evaluateTimingFlag({ durationMs: 3_000, difficulty: 'easy', correct: true })
  assert.equal(timingEasy.timingFlag, 'normal')
})

test('Anti-Scraping rate limiter blocks rapid scraping bursts and resets cleanly', () => {
  clearCatalogRateLimit()
  const t0 = 1_700_000_000_000
  for (let i = 0; i < 3; i++) {
    const r = checkCatalogRateLimit('ip:1.2.3.4', t0 + i * 1000, 3)
    assert.equal(r.allowed, true)
  }
  const blocked = checkCatalogRateLimit('ip:1.2.3.4', t0 + 4000, 3)
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterSeconds > 0)
  clearCatalogRateLimit()
})

test('Locked Supabase loader requires SUPABASE_SERVICE_ROLE_KEY and never queries with anon key', async () => {
  const prevUrl = process.env.SUPABASE_URL
  const prevPubUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY
  const prevMode = process.env.QBANK_SOURCE
  const origFetch = globalThis.fetch

  try {
    clearSupabaseBankCache()
    delete process.env.QBANK_SOURCE
    process.env.SUPABASE_URL = 'https://example.supabase.co'
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    assert.equal(isSupabaseQuestionSourceEnabled(), false, 'Must NOT enable without service_role key')

    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_key_only'
    assert.equal(isSupabaseQuestionSourceEnabled(), true)

    const seenAuth: string[] = []
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      const headers = (init?.headers ?? {}) as Record<string, string>
      seenAuth.push(headers.Authorization || '')
      if (url.includes('question_bank_versions')) {
        return new Response(JSON.stringify([{ version: 'v2.1-math-abc' }]), { status: 200 })
      }
      assert.match(url, /published=eq\.true&grade=eq\.A/)
      return new Response(JSON.stringify([{ id: SAMPLE_MC.id, subject: 'math', topic: SAMPLE_MC.topic, type: 'mc', difficulty: SAMPLE_MC.difficulty, data: SAMPLE_MC }]), { status: 200 })
    }) as typeof fetch

    const rows = await loadSubjectQuestionsFromSupabase('math')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].id, SAMPLE_MC.id)
    assert.ok(seenAuth.every((a) => a === 'Bearer sb_secret_test_key_only'))
  } finally {
    globalThis.fetch = origFetch
    clearSupabaseBankCache()
    if (prevUrl === undefined) delete process.env.SUPABASE_URL
    else process.env.SUPABASE_URL = prevUrl
    if (prevPubUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevPubUrl
    if (prevSvc === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc
    if (prevMode === undefined) delete process.env.QBANK_SOURCE
    else process.env.QBANK_SOURCE = prevMode
  }
})

test('All practice API routes read via bankCache (no direct static loadSubjectQuestions bypass)', () => {
  for (const route of [
    'app/api/practice/catalog/route.ts',
    'app/api/practice/check/route.ts',
    'app/api/practice/session/route.ts',
    'app/api/practice/grade/route.ts',
  ]) {
    const src = readFileSync(route, 'utf8')
    assert.doesNotMatch(src, /loadSubjectQuestions/, `${route} must not bypass bankCache`)
    assert.match(src, /lib\/practice\/bankCache/, `${route} must load questions through bankCache`)
  }
})
