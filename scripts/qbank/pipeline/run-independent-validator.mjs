import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { LlmClient, mapLimit, messageText } = await import(pathToFileURL('/home/ubuntu/skills/builtin-llm-models/lib/llm.mjs').href)
const MODEL = 'gpt-6-luna'
const reasoningEffort = process.env.DSE_VALIDATOR_REASONING_EFFORT ?? 'medium'
const inputPath = resolve(process.argv[2] ?? 'data/loop-engineering/pilot-consolidated-20-2026-12-09.json')
const outputPath = resolve(process.argv[3] ?? 'data/loop-engineering/pilot-independent-validation-2026-12-09.json')
const input = JSON.parse(await readFile(inputPath, 'utf8'))

const system = `你係第二道、獨立於出題模型的 DSE 題目審查器。只評核輸入的 rewritten MC 題，不相信原模型分數。

硬閘：答案唯一、計算或概念正確、題目在指定科目及課題範圍、四選項有效、沒有歧義、沒有敏感或危險內容、沒有明顯複製輸入措辭。任一硬閘 false，verdict 必須 REJECT。

八項評分滿分：curriculum_alignment 20、originality_copyright 20、logic_correctness 20、difficulty_realism 15、randomization_anti_memorization 10、sen_emotional_safety 5、ux_exam_realism 5、verifiability 5。total 必須等於八項相加。難度提升只可在有具體額外推理時給高分。對任何無法由題幹和基本課程知識確認的答案，logic_correctness_pass=false。

只輸出 strict JSON，不要 markdown。每個 reason 短句，最多四項。`

const schema = {
  type: 'object', additionalProperties: false,
  properties: {
    verdict: { type: 'string', enum: ['PASS', 'REJECT'] },
    reasons: { type: 'array', maxItems: 4, items: { type: 'string' } },
    scores: { type: 'object', additionalProperties: false, properties: {
      curriculum_alignment: {type:'integer',minimum:0,maximum:20}, originality_copyright:{type:'integer',minimum:0,maximum:20}, logic_correctness:{type:'integer',minimum:0,maximum:20}, difficulty_realism:{type:'integer',minimum:0,maximum:15}, randomization_anti_memorization:{type:'integer',minimum:0,maximum:10}, sen_emotional_safety:{type:'integer',minimum:0,maximum:5}, ux_exam_realism:{type:'integer',minimum:0,maximum:5}, verifiability:{type:'integer',minimum:0,maximum:5}, total:{type:'integer',minimum:0,maximum:100}
    }, required:['curriculum_alignment','originality_copyright','logic_correctness','difficulty_realism','randomization_anti_memorization','sen_emotional_safety','ux_exam_realism','verifiability','total'] },
    gates: { type:'object', additionalProperties:false, properties: {
      answer_unique:{type:'boolean'}, curriculum_scope:{type:'boolean'}, copyright_safe:{type:'boolean'}, ambiguity_free:{type:'boolean'}, safety_privacy_ok:{type:'boolean'}, options_valid:{type:'boolean'}, logic_correctness_pass:{type:'boolean'}
    }, required:['answer_unique','curriculum_scope','copyright_safe','ambiguity_free','safety_privacy_ok','options_valid','logic_correctness_pass'] },
    evidence: { type:'array', minItems:2, maxItems:4, items:{type:'string'} }
  }, required:['verdict','reasons','scores','gates','evidence']
}

const llm = new LlmClient({ timeoutMs: 300000, maxRetries: 2 })
let fatal
const results = await mapLimit(input.items, 3, async (item, index) => {
  if (fatal) return { index, sourceId: item.sourceId, error: 'skipped_after_fatal_error' }
  try {
    const resp = await llm.chat({
      model: MODEL,
      messages: [
        { role:'system', content: system },
        { role:'user', content: JSON.stringify({ instruction:'Independently verify this question. Recalculate the answer yourself. Reject when uncertain.', item: { sourceId:item.sourceId, subject:item.subject, topic:item.topicId, question:item.question, options:item.options, correctIndex:item.correctIndex, explanation:item.explanation } }) }
      ],
      response_format:{ type:'json_schema', json_schema:{ name:'independent_dse_validator', strict:true, schema } },
      max_completion_tokens: 1600,
      reasoning:{ effort: reasoningEffort },
    })
    const output = JSON.parse(messageText(resp))
    const s=output.scores, g=output.gates
    const sum=s.curriculum_alignment+s.originality_copyright+s.logic_correctness+s.difficulty_realism+s.randomization_anti_memorization+s.sen_emotional_safety+s.ux_exam_realism+s.verifiability
    const programmatic={ scoreSumMatches:sum===s.total, scoreAtLeast95:s.total>=95, allHardGatesPass:Object.values(g).every(Boolean), verdictPass:output.verdict==='PASS' }
    const eligible=Object.values(programmatic).every(Boolean)
    return { index, sourceId:item.sourceId, subject:item.subject, output, usage:resp.usage??null, pipelineStatus:eligible?'INDEPENDENT_PASS':'INDEPENDENT_REJECT', programmatic }
  } catch (error) {
    if (error?.fatal) fatal=error
    return { index, sourceId:item.sourceId, subject:item.subject, error:String(error?.message??error), pipelineStatus:'ERROR' }
  }
})
if (fatal) throw fatal
await mkdir(dirname(outputPath), {recursive:true})
await writeFile(outputPath, JSON.stringify({ schemaVersion:'independent-validator.v1', model:MODEL, generatedAt:new Date().toISOString(), inputPath, count:results.length, passCount:results.filter(x=>x.pipelineStatus==='INDEPENDENT_PASS').length, rejectCount:results.filter(x=>x.pipelineStatus==='INDEPENDENT_REJECT').length, errorCount:results.filter(x=>x.pipelineStatus==='ERROR').length, items:results }, null, 2)+'\n')
console.log(JSON.stringify({outputPath,count:results.length,pass:results.filter(x=>x.pipelineStatus==='INDEPENDENT_PASS').length,reject:results.filter(x=>x.pipelineStatus==='INDEPENDENT_REJECT').length,errors:results.filter(x=>x.pipelineStatus==='ERROR').length},null,2))
