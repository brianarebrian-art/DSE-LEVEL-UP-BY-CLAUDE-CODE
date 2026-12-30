/**
* 正規化＋語言合併層（唯一入口）。
*
* DB `questions` 行嘅 `data` JSON 歷年有多套 key 形狀，唔可以直接 cast 做
* 前端題目物件。呢層做四件事，之後成個練習池先至係統一形狀：
*
* 1. 欄位正規化：DB 欄位（id／subject／topic／type／difficulty）為準，
* `data` 入面舊 key 映射（question→content、correctAnswer／answer→
* correctIndex 換算、solutionSteps→steps、marking_criteria→markingScheme
* 等）。只抄白名單欄位入池，生產 metadata（skill_target、parameterization
* 等）唔入池，唔會經任何投影漏出街。
* 2. 無 correctIndex 嘅 MC（地理／經濟部分批次）：由 referenceAnswer 同
* 選項比對推導（exact → 正規化 contains → 字元 bigram 相似度，門檻
* 保守）。推導唔到嘅 MC 剔走，唔好出「正確答案空白」嘅題。
* 3. 語言合併：中英配對行（pair_id／`_en` 後綴）合併成一題，中文行做主，
* 英文行填 contentEn／optionsEn／explanationEn／referenceAnswerEn／
* markingSchemeEn／tableEn。選項數唔一致就唔合併英文選項。
* 無配對行（單語科、孤兒行）原樣保留。
* 4. 必填缺失（無題幹、MC 無選項／推導唔到答案、書寫無參考答案亦無
* 解析／評分準則）剔走，唔靜默出空白題。
*/
import type {
AnyQuestion,
Difficulty,
ClozeSpec,
CodeSpec,
DrawingSpec,
StaffNotationSpec,
StimulusSpec,
LongQuestion,
LabellingSpec,
MatchingSpec,
MCQuestion,
NoteTakingSpec,
OrderingSpec,
OptionNote,
TableSpec,
TextQuestion,
TrueFalseSpec,
} from '@/data/questions/types'
import { TOPIC_LABELS } from '@/app/subjects/topicCatalog'
import { safeFrameworkLabel } from './safeLabel'
import { sanitizeQuestionImage } from './questionImage'
import { readBlueprint } from '@/lib/gap-repair/blueprint'

export interface RawBankRow {
id: string
subject: string
topic: string
type: string
difficulty?: string | null
data: Record<string, unknown> | null
}

type Raw = Record<string, unknown>

const str = (v: unknown): string | undefined =>
typeof v === 'string' && v.trim()? v: undefined
const num = (v: unknown): number | undefined =>
typeof v === 'number' && Number.isFinite(v)? v: undefined
const strArray = (v: unknown): string[] | undefined =>
Array.isArray(v) && v.length && v.every((x) => typeof x === 'string')
? (v as string[])
: undefined

function difficultyOf(row: RawBankRow, d: Raw): Difficulty {
const v = row.difficulty?? d.difficulty
if (v === 'easy' || v === 'medium' || v === 'hard') return v
const level = str(d.level)
if (level === 'Level 1') return 'easy'
if (level === 'Level 2') return 'medium'
return 'hard'
}

/** 選項可以係字串陣列，或者物件陣列（{text}/{label}/{content}）。 */
function optionsOf(d: Raw): string[] | undefined {
const raw = d.options
if (!Array.isArray(raw) || raw.length < 2) return undefined
const out: string[] = []
for (const o of raw) {
if (typeof o === 'string' && o.trim()) out.push(o)
else if (o && typeof o === 'object') {
const t = str((o as Raw).text)?? str((o as Raw).label)?? str((o as Raw).content)
if (!t) return undefined
out.push(t)
} else return undefined
}
return stripOptionPrefixes(out)
}

/**
* 剝選項自帶字母前綴（「C. Vinegar」），避免同 UI 字母徽章雙重／錯位。
* 只喺四個選項齊 A–D 前綴（互不重複）先剝，唔誤剝「A 型血」呢類正常開頭。
* 喺 server 正規化階段做，判分用同一份文字，唔會對唔上。
*/
export function stripOptionPrefixes(options: string[]): string[] {
if (options.length!== 4) return options
const letters: string[] = []
const stripped: string[] = []
for (const o of options) {
    const m = o.match(/^\s*([A-Da-dＡ-Ｄ])\s*[.)、:：]\s*([\s\S]+)$/) ?? o.match(/^\s*([A-DＡ-Ｄ])\s+(?=[\S])([\s\S]+)$/)
if (!m) return options
letters.push(m[1].toUpperCase().replace(/[Ａ-Ｄ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)))
stripped.push(m[2].trim())
}
if (new Set(letters).size!== 4) return options
return stripped
}

/**
* 題幹尾嵌 A–D 選項原文（公民科常見）：按鈕會洗牌，字母對唔上會混淆學生。
* 只喺尾四行恰係 A/B/C/D 次序、且文字同選項集合吻合先剔走，唔郁正常題幹。
*/
export function stripEmbeddedOptions(content: string, options: string[]): string {
const lines = content.split('\n')
const idx: number[] = []
for (let i = lines.length - 1; i >= 0 && idx.length < 4; i--) {
if (lines[i].trim()) idx.unshift(i)
}
if (idx.length < 4) return content
const texts: string[] = []
for (let k = 0; k < 4; k++) {
const m = lines[idx[k]].match(/^\s*([A-D])\s*[.)、:：]\s*([\s\S]+)$/)
if (!m || m[1] !== 'ABCD'[k]) return content
texts.push(m[2].trim())
}
const norm = (t: string) => t.replace(/\s+/g, '')
const optSet = new Set(options.map(norm))
if (!texts.every((t) => optSet.has(norm(t)))) return content
return lines.slice(0, idx[0]).join('\n').trimEnd()
}

/** 比對用正規化：去標點空白、統一大小寫。 */
function normText(s: string): string {
return s
.toLowerCase()
.replace(/[\s，。、；：？！·…—\-「」『』（）()[\]"'’‘“”.,;:?!/\\$%]/g, '')
}

function bigrams(s: string): Set<string> {
const t = normText(s)
const out = new Set<string>()
if (t.length < 2) {
if (t) out.add(t)
return out
}
for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2))
return out
}

/**
* 由參考答案推導正確選項 index。次序：exact → 正規化 contains（唯一，
* 或多個入面最長且嚴格最長）→ bigram 相似度（最佳 ≥0.5 且領先次佳
* ≥0.15，保守門檻；喺地理 exact 已知題上驗證過相似度揀啱率）。
* 推導唔到回 null，呼叫方剔走該題。
*/
export function deriveCorrectIndex(options: string[], reference: string | undefined): number | null {
if (!reference) return null
const exact = options.indexOf(reference)
if (exact >= 0) return exact
const refNorm = normText(reference)
const hits = options
.map((o, i) => ({ i, n: normText(o)}))
.filter((x) => x.n.length >= 2 && refNorm.includes(x.n))
if (hits.length === 1) return hits[0].i
if (hits.length > 1) {
const sorted = [...hits].sort((a, b) => b.n.length - a.n.length)
if (sorted[0].n.length > sorted[1].n.length) return sorted[0].i
}
const refGrams = bigrams(reference)
const scores = options.map((o) => {
const g = bigrams(o)
if (!g.size) return 0
let hit = 0
for (const x of g) if (refGrams.has(x)) hit++
return hit / g.size
})
const order = scores.map((s, i) => ({ s, i})).sort((a, b) => b.s - a.s)
if (order[0].s >= 0.5 && order[0].s - (order[1]?.s?? 0) >= 0.15) return order[0].i
return null
}

function correctIndexOf(d: Raw, options: string[]): number | null {
const direct = d.correctIndex?? d.correct_index?? d.answerIndex?? d.answer_index
if (typeof direct === 'number' && Number.isInteger(direct) && direct >= 0 && direct < options.length) {
return direct
}
for (const key of ['correctAnswer', 'correct_answer', 'answer']) {
const v = d[key]
if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < options.length) return v
if (typeof v === 'string' && v.trim()) {
const letter = v.trim().match(/^[A-Da-d]$/)
if (letter) {
const idx = letter[0].toUpperCase().charCodeAt(0) - 65
if (idx < options.length) return idx
}
const exact = options.indexOf(v)
if (exact >= 0) return exact
const derived = deriveCorrectIndex(options, v)
if (derived!== null) return derived
}
}
return (
deriveCorrectIndex(options, str(d.referenceAnswer)?? str(d.reference_answer))??
deriveCorrectIndex(options, str(d.explanation))
)
}

function optionNotesOf(d: Raw, optionCount: number): OptionNote[] | undefined {
const raw = d.optionNotes
if (!Array.isArray(raw)) return undefined
const out: OptionNote[] = []
for (const n of raw) {
if (!n || typeof n!== 'object') continue
const note = n as Raw
const optionId = num(note.optionId)
const zh = str(note.zh)?? str(note.text)
if (optionId === undefined ||!Number.isInteger(optionId) || optionId < 0 || optionId >= optionCount ||!zh) continue
out.push({ optionId, zh, en: str(note.en)})
}
return out.length? out: undefined
}

interface NormalizedRow {
question: AnyQuestion
isEn: boolean
baseId: string
/** 英文行填主行 *En 欄位用嘅來源（已正規化）。 */
enFields: {
contentEn?: string
optionsEn?: string[]
explanationEn?: string
referenceAnswerEn?: string
markingSchemeEn?: string
tableEn?: TableSpec
matchingEn?: MatchingSpec
clozeEn?: ClozeSpec
trueFalseEn?: TrueFalseSpec
orderingEn?: OrderingSpec
labellingEn?: LabellingSpec
noteTakingEn?: NoteTakingSpec
drawingEn?: DrawingSpec
stimulusEn?: StimulusSpec
codeEn?: CodeSpec
staffNotationEn?: StaffNotationSpec
topicEn?: string
frameworkEn?: string
stepsEn?: string[]
image?: import('@/data/questions/types').QuestionImage
}
}

function normalizeRow(row: RawBankRow, frontendSubject: string): NormalizedRow | null {
const d: Raw = row.data && typeof row.data === 'object'? row.data: {}
const id = row.id
const type = row.type === 'mc' || row.type === 'text' || row.type === 'long'? row.type: null
if (!id ||!type ||!row.topic) return null
const content = str(d.content)?? str(d.question)?? str(d.stem)
if (!content) return null

const isEn = d.language === 'en' || id.endsWith('_en')
const pairId = str(d.pair_id)
const baseId = isEn? (pairId?? id.replace(/_en$/, '')): id

const catalogLabel = TOPIC_LABELS[frontendSubject]?.find((l) => l.id === row.topic)
const rawTopicZh = str(d.topicZh) ?? str(d.topic_label)
// 課題名以 topicCatalog 為準（同科目頁課題列一致，例如中文文言指定篇章（12篇））；
// 目錄未有嘅新課題先用 DB topicZh/topicEn。
const topicZh = catalogLabel?.zh ?? (rawTopicZh && rawTopicZh !== row.topic ? rawTopicZh : (rawTopicZh ?? str(d.topicEn) ?? row.topic))
const topicEn = catalogLabel?.en ?? str(d.topicEn) ?? (isEn ? str(d.topicZh) : undefined)
// framework 喺好多行係生產筆記而唔係課題標籤，內容可以載住答案本身
// （實測物理 framework 直接寫出題目要求嘅數值）。唔似短標籤就退回課題名，
// 唔好俾答案經 allowlist 欄位入學生 payload（2026-12-13 metadata 修補）。
const frameworkZh = safeFrameworkLabel(str(d.frameworkZh)?? str(d.framework), topicZh)
const frameworkEnRaw = str(d.frameworkEn)?? (isEn? str(d.framework): undefined)
const frameworkEn = frameworkEnRaw? safeFrameworkLabel(frameworkEnRaw, topicEn?? topicZh, 'en'): undefined
const explanation = str(d.explanation)?? ''
const referenceAnswer =
str(d.referenceAnswer)?? str(d.reference_answer)?? str(d.answer)?? undefined
const markingScheme =
str(d.markingScheme)?? str(d.markingCriteria)?? str(d.marking_criteria)?? str(d.marking_scheme)?? undefined
const steps = strArray(d.steps)?? strArray(d.solutionSteps)?? strArray(d.required_steps)
const table = (d.format === 'table' && d.table && typeof d.table === 'object'
? (d.table as TableSpec)
: undefined)
const tableEn = (d.tableEn && typeof d.tableEn === 'object'? (d.tableEn as TableSpec): undefined)
// 配對／填空／真假子格式：只喺 format 對應時先抄入池（allowlist），
// 答案鍵留喺 server 物件，學生 payload 經 toPublic* 剔除。
const matching = (d.format === 'matching' && d.matching && typeof d.matching === 'object'
? (d.matching as MatchingSpec)
: undefined)
const matchingEn = (d.matchingEn && typeof d.matchingEn === 'object'? (d.matchingEn as MatchingSpec): undefined)
const cloze = (d.format === 'cloze' && d.cloze && typeof d.cloze === 'object'
? (d.cloze as ClozeSpec)
: undefined)
const clozeEn = (d.clozeEn && typeof d.clozeEn === 'object'? (d.clozeEn as ClozeSpec): undefined)
const trueFalse = (d.format === 'true_false' && d.trueFalse && typeof d.trueFalse === 'object'
? (d.trueFalse as TrueFalseSpec)
: undefined)
const trueFalseEn = (d.trueFalseEn && typeof d.trueFalseEn === 'object'? (d.trueFalseEn as TrueFalseSpec): undefined)
// 排序／標籤／筆記子格式：同上 allowlist，答案鍵留 server，學生版經 toPublic* 剔除。
const ordering = (d.format === 'ordering' && d.ordering && typeof d.ordering === 'object'
? (d.ordering as OrderingSpec)
: undefined)
const orderingEn = (d.orderingEn && typeof d.orderingEn === 'object'? (d.orderingEn as OrderingSpec): undefined)
const labelling = (d.format === 'labelling' && d.labelling && typeof d.labelling === 'object'
? (d.labelling as LabellingSpec)
: undefined)
const labellingEn = (d.labellingEn && typeof d.labellingEn === 'object'? (d.labellingEn as LabellingSpec): undefined)
const noteTaking = (d.format === 'note_taking' && d.noteTaking && typeof d.noteTaking === 'object'
? (d.noteTaking as NoteTakingSpec)
: undefined)
const noteTakingEn = (d.noteTakingEn && typeof d.noteTakingEn === 'object'? (d.noteTakingEn as NoteTakingSpec): undefined)
// 繪圖／材料／程式碼／五線譜子格式：只喺 format 對應時先抄入池
// （allowlist），答案鍵留喺 server 物件，學生 payload 經 toPublic* 剔除。
const drawing = (d.format === 'drawing' && d.drawing && typeof d.drawing === 'object'
? (d.drawing as DrawingSpec)
: undefined)
const drawingEn = (d.drawingEn && typeof d.drawingEn === 'object'? (d.drawingEn as DrawingSpec): undefined)
const stimulus = (d.format === 'stimulus' && d.stimulus && typeof d.stimulus === 'object'
? (d.stimulus as StimulusSpec)
: undefined)
const stimulusEn = (d.stimulusEn && typeof d.stimulusEn === 'object'? (d.stimulusEn as StimulusSpec): undefined)
const code = (d.format === 'code' && d.code && typeof d.code === 'object'
? (d.code as CodeSpec)
: undefined)
const codeEn = (d.codeEn && typeof d.codeEn === 'object'? (d.codeEn as CodeSpec): undefined)
const staffNotation = (d.format === 'staff_notation' && d.staffNotation && typeof d.staffNotation === 'object'
? (d.staffNotation as StaffNotationSpec)
: undefined)
const staffNotationEn = (d.staffNotationEn && typeof d.staffNotationEn === 'object'? (d.staffNotationEn as StaffNotationSpec): undefined)

const shared = {
id: baseId,
subject: frontendSubject,
topic: row.topic,
topicZh,
topicEn,
framework: frameworkZh,
frameworkZh,
frameworkEn,
frameworkEmoji: str(d.frameworkEmoji)?? '',
difficulty: difficultyOf(row, d),
year: num(d.year)?? 2027,
content,
contentEn: str(d.contentEn),
image: sanitizeQuestionImage(d.image),
marks: num(d.marks)?? 1,
blueprint: readBlueprint({ blueprint: d.blueprint }) ?? undefined,
}

let question: AnyQuestion
if (type === 'mc') {
const options = optionsOf(d)
if (!options) return null
const correctIndex = correctIndexOf(d, options)
if (correctIndex === null) return null
const q: MCQuestion = {
...shared,
content: stripEmbeddedOptions(content, options),
contentEn: (() => {
const enOpts = strArray(d.optionsEn)
const enContent = str(d.contentEn)
return enContent && enOpts ? stripEmbeddedOptions(enContent, stripOptionPrefixes(enOpts)) : enContent
})(),
type: 'mc',
options,
optionsEn: (() => {
const en = strArray(d.optionsEn)
return en && en.length === options.length? stripOptionPrefixes(en): undefined
})(),
correctIndex,
explanation,
explanationEn: str(d.explanationEn),
optionNotes: optionNotesOf(d, options.length),
steps,
stepsEn: strArray(d.stepsEn),
expected_seconds: num(d.expected_seconds),
}
question = q
} else {
const ref = referenceAnswer?? markingScheme?? (explanation || undefined)
if (!ref &&!table &&!matching &&!cloze &&!trueFalse &&!ordering &&!labelling &&!noteTaking &&!drawing &&!stimulus &&!code &&!staffNotation) return null
const writtenShared = {
...shared,
referenceAnswer: ref?? '',
referenceAnswerEn: str(d.referenceAnswerEn),
format: str(d.format),
table,
tableEn,
matching,
matchingEn,
cloze,
clozeEn,
trueFalse,
trueFalseEn,
ordering,
orderingEn,
labelling,
labellingEn,
noteTaking,
noteTakingEn,
drawing,
drawingEn,
stimulus,
stimulusEn,
code,
codeEn,
staffNotation,
staffNotationEn,
}
if (type === 'long') {
const q: LongQuestion = {
...writtenShared,
type: 'long',
markingScheme,
markingSchemeEn: str(d.markingSchemeEn)?? str(d.markingCriteriaEn),
explanation: explanation || undefined,
explanationEn: str(d.explanationEn),
suggestedMinutes: num(d.suggestedMinutes)?? num(d.timeMinutes),
}
question = q
} else {
const q: TextQuestion = {
...writtenShared,
type: 'text',
markingScheme,
markingSchemeEn: str(d.markingSchemeEn)?? str(d.markingCriteriaEn),
explanation,
explanationEn: str(d.explanationEn),
}
question = q
}
}

return {
question,
isEn,
baseId,
enFields: {
contentEn: question.type === 'mc' ? question.content : content,
optionsEn: question.type === 'mc'? question.options: undefined,
explanationEn: explanation || undefined,
referenceAnswerEn: referenceAnswer,
markingSchemeEn: markingScheme,
tableEn: table,
matchingEn: matching,
clozeEn: cloze,
trueFalseEn: trueFalse,
orderingEn: ordering,
labellingEn: labelling,
noteTakingEn: noteTaking,
drawingEn: drawing,
stimulusEn: stimulus,
codeEn: code,
staffNotationEn: staffNotation,
topicEn: topicEn?? topicZh,
frameworkEn: frameworkEn?? frameworkZh,
stepsEn: steps,
image: sanitizeQuestionImage(d.image),
},
}
}

/**
 * 缺圖閘（P0 審計 2026-12-16）：題幹用指示語指住一幅圖（「下圖」「右圖」
 * 「如圖」「圖中」「the graph shows」等），但題目冇可渲染附件，就唔出畀學生。
 * 背景：全庫掃描 55,200 行，強指圖 170 行／161 題（配對計），其中 159 行／
 * 151 題冇 stimulus 附件；data 亦冇 figure/image/diagram 欄位（0 行），
 * MC 題型本身冇圖片欄位，前端無從渲染。呢啲題暫時收起，等補圖或經評分
 * 流程改題幹後先恢復；唔直接改 DB 行。
 * 「圖像／利用圖像」唔入閘：嗰類題幹通常已用文字畀齊方程、頂點同截距
 * （例如 functions_graphs），「圖像」係概念唔係指向缺失附件。
 * stimulus 材料題（地理 chart/map）有可渲染附件，照出。
 */
const MISSING_FIGURE_REF =
  /(下圖|右圖|左圖|上圖|附圖|見圖|如圖|(?<!意)圖中|圖[0-9一二三四五六七八九十])|\b(figure|diagram|graph|photograph|image)\s+(below|above)\b|shown in the (figure|diagram|graph|image)|in the (figure|diagram|graph) below|the (figure|diagram|graph) shows/i

export function hasMissingFigureReference(q: AnyQuestion): boolean {
  if (q.image) return false
  const hasRenderableMaterial =
    q.type !== 'mc' &&
    Boolean(
      q.stimulus ||
        q.stimulusEn ||
        q.labelling ||
        q.labellingEn ||
        q.drawing ||
        q.drawingEn,
    )
  if (hasRenderableMaterial) return false
  return MISSING_FIGURE_REF.test(q.content) || MISSING_FIGURE_REF.test(q.contentEn ?? '')
}

/**
* 將 DB 行正規化＋合併中英配對，回傳統一題池。
* `frontendSubject` 係前端 id（題目物件 subject 欄同前端一致）。
*/
export function normalizeBankRows(rows: RawBankRow[], frontendSubject: string): AnyQuestion[] {
const byBase = new Map<string, { zh?: NormalizedRow; en?: NormalizedRow}>()
for (const row of rows) {
const normalized = normalizeRow(row, frontendSubject)
if (!normalized) continue
const slot = byBase.get(normalized.baseId)?? {}
if (normalized.isEn) slot.en??= normalized
else slot.zh??= normalized
byBase.set(normalized.baseId, slot)
}

const out: AnyQuestion[] = []
for (const { zh, en} of byBase.values()) {
if (zh && en) {
const q = zh.question
const f = en.enFields
q.contentEn??= f.contentEn
q.image??= f.image
q.topicEn??= f.topicEn
q.frameworkEn??= f.frameworkEn
if (q.type === 'mc') {
// 選項數一致先合併英文選項，唔一致就只出中文版，唔好錯位判分。
if (!q.optionsEn && f.optionsEn && f.optionsEn.length === q.options.length) {
q.optionsEn = f.optionsEn
}
q.explanationEn??= f.explanationEn
q.stepsEn??= f.stepsEn
} else {
q.referenceAnswerEn??= f.referenceAnswerEn
q.explanationEn??= f.explanationEn
if (q.type === 'long') q.markingSchemeEn??= f.markingSchemeEn
q.tableEn??= f.tableEn
q.matchingEn??= f.matchingEn
q.clozeEn??= f.clozeEn
q.trueFalseEn??= f.trueFalseEn
q.orderingEn??= f.orderingEn
q.labellingEn??= f.labellingEn
q.noteTakingEn??= f.noteTakingEn
q.drawingEn??= f.drawingEn
q.stimulusEn??= f.stimulusEn
q.codeEn??= f.codeEn
q.staffNotationEn??= f.staffNotationEn
}
out.push(q)
} else if (zh) {
out.push(zh.question)
} else if (en) {
// 無中文配對嘅英文行（單語科／孤兒行）：原樣保留，補 *En 欄位
// 等英文介面揀到英文欄，唔好當中文題咁出錯欄位。
const q = en.question
const f = en.enFields
q.contentEn??= f.contentEn
q.image??= f.image
q.topicEn??= f.topicEn
q.frameworkEn??= f.frameworkEn
if (q.type === 'mc') {
q.optionsEn??= f.optionsEn
q.explanationEn??= f.explanationEn
q.stepsEn??= f.stepsEn
} else {
q.referenceAnswerEn??= f.referenceAnswerEn
q.explanationEn??= f.explanationEn
if (q.type === 'long') q.markingSchemeEn??= f.markingSchemeEn
q.tableEn??= f.tableEn
q.matchingEn??= f.matchingEn
q.clozeEn??= f.clozeEn
q.trueFalseEn??= f.trueFalseEn
q.orderingEn??= f.orderingEn
q.labellingEn??= f.labellingEn
q.noteTakingEn??= f.noteTakingEn
q.drawingEn??= f.drawingEn
q.stimulusEn??= f.stimulusEn
q.codeEn??= f.codeEn
q.staffNotationEn??= f.staffNotationEn
}
out.push(q)
}
}
return out.filter((q) => !hasMissingFigureReference(q))
}
