// WP-R1 preview rewrite lock.
// The 171 ids stay loadable. The 169 former duplicate stems no longer share a
// stem fingerprint (Chinese or English, across the served set). The two
// economics items no longer use the old answer-position wording.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stemFingerprint } from '../../../lib/loop-engineering/asset-map.ts'
import { subjects } from '../../subjects.ts'
import { getSubjectQuestions } from '../index.ts'
import { loadSubjectQuestions } from '../load.ts'
import { WP_R1_DUPLICATE_STEM_IDS, WP_R1_IDS, WP_R1_POSITIONAL_IDS } from '../wp-r1-ids.ts'
import { wpR1RewrittenIds } from '../wp-r1-preview-rewrites.ts'

type Q = {
  id: string
  type?: string
  subject?: string
  content?: string
  contentEn?: string
  options?: string[]
  optionsEn?: string[]
  correctIndex?: number
  explanation?: string
  explanationEn?: string
}

const active = subjects.filter((s) => s.isActive !== false)
const served: (Q & { subjectId: string })[] = []
for (const s of active) {
  for (const q of getSubjectQuestions(s.id) as Q[]) served.push({ ...q, subjectId: s.id })
}
const byId = new Map(served.map((q) => [q.id, q]))

function indexFingerprints(field: 'content' | 'contentEn'): Map<string, string[]> {
  const map = new Map<string, string[]>()
  for (const q of served) {
    const fp = stemFingerprint(q[field])
    if (!fp) continue
    const group = map.get(fp) ?? []
    group.push(`${q.subjectId}/${q.id}`)
    map.set(fp, group)
  }
  return map
}

const zhFingerprints = indexFingerprints('content')
const enFingerprints = indexFingerprints('contentEn')

function partners(field: 'content' | 'contentEn', id: string): string[] {
  const q = byId.get(id)
  const fp = stemFingerprint(q?.[field])
  if (!fp) return ['(empty stem)']
  const group = (field === 'content' ? zhFingerprints : enFingerprints).get(fp) ?? []
  return group.filter((key) => key.slice(key.indexOf('/') + 1) !== id)
}

test('WP-R1 清單有 171 個不重複 id，並已在題庫建構時改寫', () => {
  const listed = [...WP_R1_DUPLICATE_STEM_IDS, ...WP_R1_POSITIONAL_IDS]
  assert.equal(new Set(listed).size, 171)
  assert.equal(WP_R1_DUPLICATE_STEM_IDS.length, 169)
  assert.deepEqual([...WP_R1_POSITIONAL_IDS], ['econ_oc_1', 'econ_oc_2'])
  assert.equal(WP_R1_IDS.size, 171)
  assert.deepEqual([...wpR1RewrittenIds].sort(), [...WP_R1_IDS].sort())
})

test('171 題仍在練習池，而且 loader 與 barrel 的題幹一致', async () => {
  const missing: string[] = []
  const bad: string[] = []
  const diverged: string[] = []
  for (const id of WP_R1_IDS) {
    const q = byId.get(id)
    if (!q) {
      missing.push(id)
      continue
    }
    if (q.type !== 'mc' || !q.options || q.options.length !== 4) bad.push(`${id} options`)
    if (!Number.isInteger(q.correctIndex) || (q.correctIndex ?? -1) < 0 || (q.correctIndex ?? 99) > 3) bad.push(`${id} index`)
    if (q.options && new Set(q.options).size !== 4) bad.push(`${id} duplicate option`)
    if (!q.content?.trim() || !q.contentEn?.trim() || !q.explanation?.trim()) bad.push(`${id} text`)
    const viaLoader = (await loadSubjectQuestions(q.subjectId)).find((item) => item.id === id) as Q | undefined
    if (!viaLoader || viaLoader.content !== q.content || viaLoader.contentEn !== q.contentEn) diverged.push(id)
  }
  assert.deepEqual(missing, [])
  assert.deepEqual(bad, [])
  assert.deepEqual(diverged, [])
})

test('169 條舊重複題幹不再與任何在練題共用中文或英文指紋', () => {
  const hits: string[] = []
  for (const id of WP_R1_DUPLICATE_STEM_IDS) {
    const zh = partners('content', id)
    const en = partners('contentEn', id)
    if (zh.length || en.length) hits.push(`${id} zh=${zh.join(',')} en=${en.join(',')}`)
  }
  assert.deepEqual(hits, [], `still sharing stem fingerprints:\n${hits.join('\n')}`)
})

test('不在清單內的同族題目保持原題幹', () => {
  const untouched = byId.get('biob2_ch1_55_100')
  assert.equal(untouched?.content, '某人的心搏量為 55 毫升，心率為每分鐘 100 次。其心輸出量為每分鐘多少公升？')
  const otherMin = byId.get('m2_camin_99')
  assert.match(otherMin?.content ?? '', /^求 \$f\(x\)=/)
  const otherSeq = byId.get('mb_m2_1_2_6')
  assert.match(otherSeq?.content ?? '', /^一等差數列首項為 \$1\$/)
})

test('econ_oc_1 與 econ_oc_2 不再用語序或甲乙標籤提示答案', () => {
  const banned = /方案[甲乙丙丁]|option\s*[A-D]\b|第一個選項|第二個選項|選項甲|選項乙/i
  for (const id of WP_R1_POSITIONAL_IDS) {
    const q = byId.get(id)
    assert.ok(q)
    const blob = `${q!.content}\n${q!.contentEn}\n${q!.explanation}\n${q!.explanationEn}`
    assert.equal(banned.test(blob), false, id)
    assert.doesNotMatch(q!.content ?? '', /免費活動/)
  }
  const first = byId.get('econ_oc_1')!
  const second = byId.get('econ_oc_2')!
  assert.equal(first.options?.[first.correctIndex!], '\\$260')
  assert.equal(second.options?.[second.correctIndex!], '\\$320')
  const amounts = (stem: string) => [...stem.matchAll(/\\\$(\d+)/g)].map((m) => Number(m[1]))
  const a1 = amounts(first.content ?? '')
  const a2 = amounts(second.content ?? '')
  assert.deepEqual(a1, [180, 260])
  assert.deepEqual(a2, [320, 275])
  assert.equal(Math.max(...a1), 260)
  assert.equal(Math.max(...a2), 320)
  assert.notEqual(a1.indexOf(Math.max(...a1)), a2.indexOf(Math.max(...a2)))
})

test('練習載入器與 withdrawn.json 沒有接入這次改寫', () => {
  const loader = readFileSync('data/questions/load.ts', 'utf8')
  const withdrawn = readFileSync('data/questions/withdrawn.json', 'utf8')
  assert.equal(loader.includes('wp-r1'), false)
  assert.equal(withdrawn.includes('econ_oc_1'), false)
  assert.equal(withdrawn.includes('WP-R1'), false)
})
