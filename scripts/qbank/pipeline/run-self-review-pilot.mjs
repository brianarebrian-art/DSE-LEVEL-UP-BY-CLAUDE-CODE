import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { LlmClient, mapLimit, messageText } = await import(
  pathToFileURL('/home/ubuntu/skills/builtin-llm-models/lib/llm.mjs').href,
)

const MODEL = 'gpt-6-luna'
const reasoningEffort = process.env.DSE_REASONING_EFFORT ?? 'medium'
const inputPath = resolve(process.argv[2] ?? 'data/loop-engineering/pilot-input-2026-12-09.json')
const outputPath = resolve(process.argv[3] ?? 'data/loop-engineering/pilot-results-2026-12-09.json')
const limit = Number(process.argv[4] ?? 0)
const input = JSON.parse(await readFile(inputPath, 'utf8'))
const items = limit > 0 ? input.items.slice(0, limit) : input.items

const system = `你係 DSE Level Up 題庫升級流水線嘅嚴格內容審查器。你要為一條現有 MC 題設計一條真正原創、同課程目標一致、比原題高約 10% 難度但公平可學嘅新題。

硬性規則：
1. 不得重寫或模仿任何官方試題措辭；只可抽取課程概念，改用全新情境、數字、結構及干擾項。
2. 不得聲稱已完成教師覆核、外部查證或真實測試。evidence 只能寫你在本次輸入及推理中實際檢查到的內容。
3. 答案必須唯一。若無法由題目資料自行證明正解，academic_correctness_pass=false。
4. 難度提升必須是真正可驗證的三步或以上互相依賴推理：例如先從資料抽取／計算，再套用課程原理，最後處理限制條件、反事實比較或作出二次判斷。只加長文字、改數字、單次代公式、單純日期排序或單一概念辨認，一律不算提升。
5. pilot 題目預設必須使用 difficulty=hard，且題幹必須包含至少一個資料表／數據／多條件情境或需要比較取捨的條件；若只需一步即可排除三個選項，必須 REJECT。
6. 不得加入 syllabus 外概念、敏感／羞辱／歧視內容、危險指示或私人資料。
7. MC 必須有四個互異選項，correctIndex 必須準確；所有選項長度和語氣要近似，避免靠最長答案猜中。
8. 版權 gate 只能判斷「是否明顯複製輸入措辭」；模型不能宣稱法律意見。

八項滿分：curriculum_alignment 20、originality_copyright 20、logic_correctness 20、difficulty_realism 15、randomization_anti_memorization 10、sen_emotional_safety 5、ux_exam_realism 5、verifiability 5。總分必須等於八項相加。任何硬性問題，總分即使足夠仍然 status=REJECT。

只輸出符合 JSON schema 的 JSON，不要 markdown。每個 evidence 用一句短句，最多四項；explanation 保持在 120 字內，避免輸出被截斷。若輸入含 reviewFeedback，必須逐項修正該 feedback；修正唔到就 status=REJECT，不可假裝 PASS。`

const schema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    status: { type: 'string', enum: ['PASS', 'REJECT'] },
    rejectionReasons: { type: 'array', items: { type: 'string' } },
    rewritten: {
      type: 'object', additionalProperties: false,
      properties: {
        subject: { type: 'string' }, topic: { type: 'string' }, difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
        question: { type: 'string' }, options: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'string' } },
        correctIndex: { type: 'integer', minimum: 0, maximum: 3 }, explanation: { type: 'string' },
        difficultyDelta: { type: 'string' }, originalityNote: { type: 'string' },
      }, required: ['subject','topic','difficulty','question','options','correctIndex','explanation','difficultyDelta','originalityNote'],
    },
    scores: {
      type: 'object', additionalProperties: false,
      properties: {
        curriculum_alignment: { type: 'integer', minimum: 0, maximum: 20 }, originality_copyright: { type: 'integer', minimum: 0, maximum: 20 },
        logic_correctness: { type: 'integer', minimum: 0, maximum: 20 }, difficulty_realism: { type: 'integer', minimum: 0, maximum: 15 },
        randomization_anti_memorization: { type: 'integer', minimum: 0, maximum: 10 }, sen_emotional_safety: { type: 'integer', minimum: 0, maximum: 5 },
        ux_exam_realism: { type: 'integer', minimum: 0, maximum: 5 }, verifiability: { type: 'integer', minimum: 0, maximum: 5 }, total: { type: 'integer', minimum: 0, maximum: 100 },
      }, required: ['curriculum_alignment','originality_copyright','logic_correctness','difficulty_realism','randomization_anti_memorization','sen_emotional_safety','ux_exam_realism','verifiability','total'],
    },
    gates: {
      type: 'object', additionalProperties: false,
      properties: {
        answer_unique: { type: 'boolean' }, curriculum_scope: { type: 'boolean' }, copyright_safe: { type: 'boolean' }, ambiguity_free: { type: 'boolean' }, safety_privacy_ok: { type: 'boolean' }, options_valid: { type: 'boolean' }, academic_correctness_pass: { type: 'boolean' },
      }, required: ['answer_unique','curriculum_scope','copyright_safe','ambiguity_free','safety_privacy_ok','options_valid','academic_correctness_pass'],
    },
    evidence: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'string' } },
  },
  required: ['status','rejectionReasons','rewritten','scores','gates','evidence'],
}

const llm = new LlmClient({ timeoutMs: 300000, maxRetries: 2 })
let fatal
const results = await mapLimit(items, 4, async (item, index) => {
  if (fatal) return { index, sourceId: item.sourceId, error: 'skipped_after_fatal_error' }
  try {
    const resp = await llm.chat({
      model: MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify({ instruction: 'Rewrite and self-audit this source item. Do not preserve its wording or surface structure. If reviewFeedback exists, fix every listed issue in the new output.', item }) },
      ],
      response_format: { type: 'json_schema', json_schema: { name: 'dse_self_review', strict: true, schema } },
      max_completion_tokens: 4096,
      reasoning: { effort: reasoningEffort },
    })
    return { index, sourceId: item.sourceId, subject: item.subject, output: JSON.parse(messageText(resp)), usage: resp.usage ?? null }
  } catch (error) {
    if (error?.fatal) fatal = error
    return { index, sourceId: item.sourceId, subject: item.subject, error: String(error?.message ?? error) }
  }
})
if (fatal) throw fatal

const checked = results.map((r) => {
  if (!r.output) return { ...r, pipelineStatus: 'ERROR' }
  const o = r.output
  const s = o.scores
  const g = o.gates
  const scoreSum = s.curriculum_alignment + s.originality_copyright + s.logic_correctness + s.difficulty_realism + s.randomization_anti_memorization + s.sen_emotional_safety + s.ux_exam_realism + s.verifiability
  const programmatic = {
    scoreSumMatches: scoreSum === s.total,
    scoreAtLeast95: s.total >= 95,
    allHardGatesPass: Object.values(g).every(Boolean),
    fourDistinctOptions: new Set(o.rewritten.options.map((x) => x.trim().toLowerCase())).size === 4,
    correctIndexValid: Number.isInteger(o.rewritten.correctIndex) && o.rewritten.correctIndex >= 0 && o.rewritten.correctIndex < 4,
    hasRejectionReasonWhenRejected: o.status === 'PASS' || o.rejectionReasons.length > 0,
  }
  const eligible = o.status === 'PASS' && Object.values(programmatic).every(Boolean)
  return { ...r, pipelineStatus: eligible ? 'ELIGIBLE_DRAFT' : 'REJECTED', programmatic }
})
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, JSON.stringify({
  schemaVersion: 'self-review-pilot-result.v1', model: MODEL, generatedAt: new Date().toISOString(), inputPath, count: checked.length,
  eligibleCount: checked.filter((x) => x.pipelineStatus === 'ELIGIBLE_DRAFT').length,
  rejectedCount: checked.filter((x) => x.pipelineStatus === 'REJECTED').length,
  errorCount: checked.filter((x) => x.pipelineStatus === 'ERROR').length,
  items: checked,
}, null, 2) + '\n')
console.log(JSON.stringify({ outputPath, count: checked.length, eligible: checked.filter((x) => x.pipelineStatus === 'ELIGIBLE_DRAFT').length, rejected: checked.filter((x) => x.pipelineStatus === 'REJECTED').length, errors: checked.filter((x) => x.pipelineStatus === 'ERROR').length }, null, 2))
