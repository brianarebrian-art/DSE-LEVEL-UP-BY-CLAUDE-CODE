// ============================================================================
// set-texts-practice.test.mts —— 指定文言篇章按篇練習
// ----------------------------------------------------------------------------
// 守三件事：
//  1. 十二篇辨認唔可以認錯篇（生產格式「出處：《…》」兩種寫法都要認到，
//     跨篇題同時屬於兩篇，唔相干題一篇都唔命中）。
//  2. 混合抽題真係三種題型都有，純題型篩選唔會漏入其他題型。
//  3. 科目頁入口同練習路由參數一致（text/qtype），唔好一邊改咗另一邊唔知。
// ============================================================================
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8')

const {
  SET_TEXTS,
  SET_TEXT_QTYPES,
  countSetTextQuestions,
  isSetTextId,
  parseSetTextQType,
  questionBelongsToSetText,
  setTextPracticeHref,
  setTextsInQuestion,
} = await import('../setTexts.ts')
const { selectMixedSlice } = await import('../practice/antiCheat.ts')

test('十二篇齊全，id 唯一', () => {
  assert.equal(SET_TEXTS.length, 12)
  assert.equal(new Set(SET_TEXTS.map((t) => t.id)).size, 12)
  assert.ok(isSetTextId('lunyu'))
  assert.ok(!isSetTextId('fanwen_content'))
  assert.ok(!isSetTextId(null))
})

test('生產出處格式逐篇認得返', () => {
  const cases: [string, string][] = [
    ['出處：《論語·學而》\n子曰：「學而時習之」', 'lunyu'],
    ['出處：《論仁、論孝、論君子》（《論語》）\n不仁者，不可以久處約', 'lunyu'],
    ['出處：《孟子·告子上·魚我所欲也》\n魚，我所欲也', 'yuwo'],
    ['出處：《魚我所欲也》（《孟子·告子上》）\n萬鍾則不辯禮義而受之', 'yuwo'],
    ['出處：《逍遙遊》（節錄）（《莊子》）\n北冥有魚', 'xiaoyao'],
    ['出處：《荀子·勸學》（節錄）\n君子曰：學不可以已', 'quanxue'],
    ['出處：《史記·廉頗藺相如列傳》（節錄）\n廉頗者，趙之良將也', 'lianpo'],
    ['出處：《出師表》（諸葛亮）\n先帝創業未半而中道崩殂', 'chushi'],
    ['出處：《師說》（韓愈）\n古之學者必有師', 'shishuo'],
    ['出處：《六國論》（蘇洵）\n六國破滅，非兵不利', 'liuguo'],
    ['出處：《始得西山宴遊記》（柳宗元）\n自余為僇人', 'xishan'],
    ['出處：《岳陽樓記》（范仲淹）\n慶曆四年春', 'yueyang'],
    ['出處：《山居秋暝》（王維）\n空山新雨後', 'tangshi'],
    ['出處：《月下獨酌》（李白）\n花間一壺酒', 'tangshi'],
    ['出處：《登樓》（杜甫）\n花近高樓傷客心', 'tangshi'],
    ['出處：《念奴嬌·赤壁懷古》（蘇軾）\n大江東去', 'songci'],
    ['出處：《聲聲慢·秋情》（李清照）\n尋尋覓覓', 'songci'],
    ['出處：《青玉案·元夕》（辛棄疾）\n東風夜放花千樹', 'songci'],
  ]
  for (const [content, expected] of cases) {
    assert.deepEqual(
      setTextsInQuestion(content),
      [expected],
      `「${content.slice(0, 24)}」應只屬於 ${expected}`,
    )
    assert.ok(questionBelongsToSetText({ content }, expected))
  }
})

test('跨篇比較題同時屬於兩篇；唔相干題一篇都唔命中', () => {
  assert.deepEqual(
    setTextsInQuestion('出處一：《荀子·勸學》（節錄）\n出處二：《莊子·逍遙遊》（節錄）'),
    ['xiaoyao', 'quanxue'],
  )
  assert.deepEqual(setTextsInQuestion('下列哪一項是「莘莘學子」的正確讀音？'), [])
  assert.deepEqual(setTextsInQuestion(''), [])
  assert.deepEqual(setTextsInQuestion(null, undefined), [])
})

test('題數統計：分題型、跨篇雙計、認唔到嘅如實入 unclassified', () => {
  const counts = countSetTextQuestions([
    { type: 'mc', content: '出處：《師說》' },
    { type: 'text', content: '出處：《師說》' },
    { type: 'long', content: '比較《師說》與《六國論》' },
    { type: 'mc', content: '冇篇名嘅題' },
    { type: 'other', content: '出處：《師說》' },
  ])
  assert.equal(counts.topicTotal, 4)
  assert.deepEqual(counts.texts.shishuo, { mc: 1, text: 1, long: 1, total: 3 })
  assert.deepEqual(counts.texts.liuguo, { mc: 0, text: 0, long: 1, total: 1 })
  assert.deepEqual(counts.unclassified, { mc: 1, text: 0, long: 0, total: 1 })
  // 十二篇全部有 key，科目頁唔使逐個防 undefined
  assert.equal(Object.keys(counts.texts).length, 12)
})

test('qtype 解析同練習連結', () => {
  assert.deepEqual(SET_TEXT_QTYPES, ['mixed', 'mc', 'text', 'long'])
  assert.equal(parseSetTextQType('mixed'), 'mixed')
  assert.equal(parseSetTextQType('written'), null)
  assert.equal(parseSetTextQType(null), null)
  assert.equal(
    setTextPracticeHref('shishuo', 'text'),
    '/practice?subject=chinese&topic=reading_classical&text=shishuo&qtype=text',
  )
})

test('混合抽題三種題型交錯，唔重複，唔超上限', () => {
  const bank = (['mc', 'text', 'long'] as const).flatMap((type) =>
    Array.from({ length: 20 }, (_, i) => ({
      id: `${type}-${i}`,
      topic: 'reading_classical',
      difficulty: 'medium' as const,
      type,
    })),
  )
  const picked = selectMixedSlice(bank, {
    seed: 'test-seed',
    limit: 10,
    topicFilter: 'reading_classical',
  })
  assert.equal(picked.length, 10)
  assert.equal(new Set(picked.map((q) => q.id)).size, 10)
  const byType = { mc: 0, text: 0, long: 0 }
  for (const q of picked) byType[q.type as keyof typeof byType]++
  assert.ok(byType.mc >= 3 && byType.text >= 3 && byType.long >= 3, JSON.stringify(byType))
  // 交錯：唔可以頭三條同一種題型
  assert.ok(new Set(picked.slice(0, 3).map((q) => q.type)).size > 1)
})

test('混合抽題避開見過嘅題，池細過一節就出晒', () => {
  const bank = [
    { id: 'a', topic: 'reading_classical', difficulty: 'medium' as const, type: 'mc' },
    { id: 'b', topic: 'reading_classical', difficulty: 'medium' as const, type: 'text' },
    { id: 'c', topic: 'reading_classical', difficulty: 'medium' as const, type: 'long' },
  ]
  const picked = selectMixedSlice(bank, {
    seed: 's',
    limit: 10,
    topicFilter: 'reading_classical',
    excludeIds: new Set(['a']),
  })
  assert.deepEqual(picked.map((q) => q.id).sort(), ['a', 'b', 'c'])
  assert.equal(picked[picked.length - 1].id, 'a', '見過嘅題要排最後補位')
})

test('科目頁、練習路由、catalog 三邊參數一致', () => {
  const section = read('app/subjects/[subject]/SetTextPracticeSection.tsx')
  assert.match(section, /setTextPracticeHref/)
  assert.match(section, /\/api\/practice\/set-text-counts/)
  const subjectView = read('app/subjects/[subject]/SubjectDetailView.tsx')
  assert.match(subjectView, /meta\.id === 'chinese'[\s\S]*SetTextPracticeSection/)
  const shell = read('app/practice/PracticeShell.tsx')
  assert.match(shell, /params\.get\('text'\)/)
  assert.match(shell, /params\.get\('qtype'\)/)
  const gate = read('app/practice/PracticeGate.tsx')
  assert.match(gate, /params\.set\('text', setText\)/)
  assert.match(gate, /params\.set\('qtype', qtype\)/)
  const catalog = read('app/api/practice/catalog/route.ts')
  assert.match(catalog, /questionBelongsToSetText/)
  // 混合抽題喺 DB RPC 做（egress 減量 2026-12-18），catalog 傳 mixed 旗
  assert.match(catalog, /loadSampledBank/)
  assert.match(catalog, /mixed: kind === 'mixed'/)
  // 概念網唔可以再連去已不存在的 fanwen_content 課題
  const conceptNet = read('app/concept-net/ConceptNetView.tsx')
  assert.doesNotMatch(conceptNet, /fanwen_content/)
})
