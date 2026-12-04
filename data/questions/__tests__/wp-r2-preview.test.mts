// WP-R2 preview lock, package 1.
// The 412 ids stay loadable. The correct option is no longer the uniquely
// longest option (Chinese options and optionsEn). Stems, answers and the
// teaching sentence in each explanation stay. This is not a verified +10%
// claim and not a teacher review.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getSubjectQuestions } from '../index.ts'
import { loadSubjectQuestions } from '../load.ts'
import { WP_R1_IDS } from '../wp-r1-ids.ts'
import { WP_R2_IDS } from '../wp-r2-ids.ts'

const gate = (await import('../../../scripts/qbank/_gate.mjs')) as unknown as {
  visualLength: (s: string) => number
  answerShapeMargin: (options: string[], correctIndex: number) => number
  SHAPE_MARGIN_LIMIT: number
}

type Q = {
  id: string
  type?: string
  content?: string
  contentEn?: string
  options?: string[]
  optionsEn?: string[]
  correctIndex?: number
  explanation?: string
  explanationEn?: string
}

function uniqueLongestCorrect(options: string[] | undefined, correctIndex: number | undefined): boolean {
  if (!Array.isArray(options) || options.length !== 4 || !Number.isInteger(correctIndex)) return false
  const lengths = options.map((option) => gate.visualLength(option))
  const max = Math.max(...lengths)
  if (lengths.filter((length) => length === max).length !== 1) return false
  return lengths[correctIndex as number] === max
}

// Same check as the week-58 guard: do not pad an option by repeating its own ending.
function repeatsOwnEnding(option: string): boolean {
  for (let length = 6; length <= option.length / 2; length += 1) {
    if (option.slice(-length) === option.slice(-2 * length, -length)) return true
  }
  return false
}

const CORRECT: Record<string, string> = {
  'ch_pq_2': '決策權在制度上被分散，君主的意志須通過合議程序才成為政令',
  'ch_pq_3': '選任標準倚賴地方社會的評價，故地方名望之家易於掌握進身之途',
  'ch_pq_5': '身分秩序與行政職能被制度性地區分，同一人可以位尊而權輕',
  'ch_sq': '先說明該準則下的得失各是甚麼，再指出評價會隨準則改變而改變',
  'ch_lq': '甲解釋事件為何在那一刻發生，乙解釋條件為何早已具備；兩者回答的是不同的問題，缺一則解釋不完整',
  'ch_mod': '先分別說明兩個角度各自看見甚麼，再指出評價的分歧來自角度而非事實',
  'ch_rep_0': '分期會落在權力轉移的年份上，社會層面的連續變化則被切斷',
  'ch_rep_1': '分期會落在生產與貿易方式改變的階段上，與政權更替未必重合',
  'ch_rep_2': '分期會呈現緩慢而連續的推移，難以定出明確的斷點',
  'ch_rep_3': '分期會隨外部事件而定，內部的漸進變化容易被忽略',
  'ch_rep_4': '分期會落在觀念傳播的階段上，往往滯後於制度的改變',
  'ch_rep_5': '分期會落在條文頒布的時點上，而實際施行往往另有進度',
}

const STEM: Record<string, string> = {
  'ch_pq_2': '君主之下設多位執政大臣，重大決策須經合議，君主不能單獨頒行',
  'ch_pq_3': '官員的選任以鄉里推舉為主，被舉者的品行由地方輿論評定',
  'ch_pq_5': '爵位與官職分離：爵定尊卑與待遇，官定職掌，二者可以不相稱',
  'ch_sq_0': '中央對地方的控制力',
  'ch_sq_1': '行政效率',
  'ch_sq_2': '選才的公平性',
  'ch_sq_3': '財政的穩定',
  'ch_sq_4': '邊防的安全',
  'ch_sq_5': '君權的約束',
  'ch_lq_0': '一項突發事件在某月觸發了公開的衝突',
  'ch_lq_1': '一份文告在短期內引起了廣泛的反應',
  'ch_lq_2': '一次外部壓力迫使當局在數週內作出讓步',
  'ch_lq_3': '一項新政在推行首年即告失敗',
  'ch_lq_4': '某一群體在某年首次公開提出訴求',
  'ch_lq_5': '一場爭論在數月內迅速擴大',
  'ch_mod_0': '五年之內',
  'ch_mod_1': '受影響最深的一群',
  'ch_mod_2': '推行者的原定目標',
  'ch_mod_3': '與同期其他地方相比',
  'ch_mod_4': '以當時的條件衡量',
  'ch_mod_5': '制度文本所寫的',
  'ch_rep_0': '以政權的更替為準',
  'ch_rep_1': '以經濟結構的轉變為準',
  'ch_rep_2': '以人口與城市的變動為準',
  'ch_rep_3': '以對外關係的轉折為準',
  'ch_rep_4': '以思想與教育的變化為準',
  'ch_rep_5': '以法律制度的訂立為準',
}

const EXPLANATION: Record<string, string> = {
  'ch_pq': '三個誤答的共通毛病，是各自加入了條文沒有提及的權力或安排',
  'ch_sq': '見一利即斷成功、見一弊即斷失敗',
  'ch_lq': '只取近因、只取遠因',
  'ch_mod': '只取一角',
  'ch_rep': '三個誤答分別以為分期是唯一的',
}

function family(id: string): string {
  if (id.startsWith('ch_pq_2_')) return 'ch_pq_2'
  if (id.startsWith('ch_pq_3_')) return 'ch_pq_3'
  if (id.startsWith('ch_pq_5_')) return 'ch_pq_5'
  const match = /^(ch_(?:sq|lq|mod|rep))_(\d+)_/.exec(id)
  if (!match) throw new Error(`id outside package families: ${id}`)
  return `${match[1]}_${match[2]}`
}

function correctKey(id: string): string {
  if (id.startsWith('ch_pq_')) return family(id)
  if (id.startsWith('ch_rep_')) return family(id)
  if (id.startsWith('ch_sq_')) return 'ch_sq'
  if (id.startsWith('ch_lq_')) return 'ch_lq'
  if (id.startsWith('ch_mod_')) return 'ch_mod'
  throw new Error(id)
}

function explanationKey(id: string): string {
  if (id.startsWith('ch_pq_')) return 'ch_pq'
  if (id.startsWith('ch_sq_')) return 'ch_sq'
  if (id.startsWith('ch_lq_')) return 'ch_lq'
  if (id.startsWith('ch_mod_')) return 'ch_mod'
  if (id.startsWith('ch_rep_')) return 'ch_rep'
  throw new Error(id)
}

test('WP-R2 第一包有 412 個不重複 id，而且不與 WP-R1 重疊', () => {
  assert.equal(WP_R2_IDS.length, 412)
  assert.equal(new Set(WP_R2_IDS).size, 412)
  const overlap = WP_R2_IDS.filter((id) => WP_R1_IDS.has(id))
  assert.deepEqual(overlap, [])
})

test('412 題仍可經練習載入器取出，正解不再是唯一最長選項', async () => {
  const loaded = (await loadSubjectQuestions('chinese-history')) as Q[]
  const published = getSubjectQuestions('chinese-history') as Q[]
  const byLoaded = new Map(loaded.map((q) => [q.id, q]))
  const byPublished = new Map(published.map((q) => [q.id, q]))
  const bad: string[] = []
  for (const id of WP_R2_IDS) {
    const q = byLoaded.get(id)
    const barrel = byPublished.get(id)
    if (!q || !barrel) {
      bad.push(`${id} missing`)
      continue
    }
    if (q.type !== 'mc' || !q.options || q.options.length !== 4) bad.push(`${id} options`)
    if (q.correctIndex !== 0) bad.push(`${id} index`)
    if (q.options && new Set(q.options).size !== 4) bad.push(`${id} duplicate`)
    if (q.options?.[0] !== CORRECT[correctKey(id)]) bad.push(`${id} answer changed`)
    if (!q.content?.includes(STEM[family(id)])) bad.push(`${id} stem`)
    if (!q.explanation?.includes(EXPLANATION[explanationKey(id)])) bad.push(`${id} explanation`)
    if (q.content !== barrel.content || q.explanation !== barrel.explanation) bad.push(`${id} loader diverged`)
    if (JSON.stringify(q.options) !== JSON.stringify(barrel.options)) bad.push(`${id} options diverged`)
    if (q.correctIndex !== barrel.correctIndex) bad.push(`${id} index diverged`)
    if (!q.optionsEn || JSON.stringify(q.optionsEn) !== JSON.stringify(q.options)) bad.push(`${id} optionsEn`)
    if (q.options && uniqueLongestCorrect(q.options, q.correctIndex)) bad.push(`${id} zh longest`)
    if (q.optionsEn && uniqueLongestCorrect(q.optionsEn, q.correctIndex)) bad.push(`${id} en longest`)
    if (q.options && q.correctIndex === 0 && gate.answerShapeMargin(q.options, 0) >= gate.SHAPE_MARGIN_LIMIT) {
      bad.push(`${id} margin`)
    }
    const correct = q.options?.[0] ?? ''
    for (const option of q.options ?? []) {
      if (repeatsOwnEnding(option)) bad.push(`${id} repeated ending`)
    }
    for (const wrong of (q.options ?? []).slice(1)) {
      if (wrong.endsWith(correct.slice(-6))) bad.push(`${id} padded with correct ending`)
    }
  }
  assert.deepEqual(bad, [])
})
