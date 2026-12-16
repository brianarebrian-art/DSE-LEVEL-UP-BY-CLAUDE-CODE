#!/usr/bin/env -S npx tsx
// 選項長短偏差重寫清單（P2 審計修復，2026-12-16）。
// 只，唔改任何題目：批量改已入庫題目內容要創辦人批准先做。
// 用法：npx tsx scripts/option-length-rewrite-list.mts [輸出目錄]
// 量度同 scripts/gen-question-summary.mts 一致（visualLength，唯一最長選項）。
import { mkdirSync, writeFileSync} from 'node:fs'
import { join, dirname} from 'node:path'
import { fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = process.argv[2]?? join(ROOT, '..', 'p2-option-length-20261216')

const idx = await import(join(ROOT, 'data/questions/index.ts')) as {
getSubjectQuestions: (id: string) => Record<string, unknown>[]
}
const { subjects} = await import(join(ROOT, 'data/subjects.ts')) as {
subjects: { id: string; name: string; isActive?: boolean}[]
}
const { visualLength} = await import(join(ROOT, 'scripts/qbank/_gate.mjs')) as unknown as {
visualLength: (s: string) => number
}
const { lengthBiasedSubjects, longestOptionRate} = await import(join(ROOT, 'lib/optionLengthBias.ts')) as {
lengthBiasedSubjects: () => string[]
longestOptionRate: (id: string) => number | null
}

interface Row { subject: string; id: string; topic: string; margin: number; correctLen: number; longestDistractorLen: number}

const summary: string[] = []
mkdirSync(OUT, { recursive: true})

for (const subjectId of lengthBiasedSubjects()) {
const qs = idx.getSubjectQuestions(subjectId).filter((q) => (q.type?? 'mc') === 'mc')
const rows: Row[] = []
let unique = 0
let correct = 0
for (const q of qs) {
const options = q.options as string[] | undefined
const correctIndex = q.correctIndex as number | undefined
if (!Array.isArray(options) || options.length!== 4 ||!Number.isInteger(correctIndex)) continue
const v = options.map(visualLength)
const max = Math.max(...v)
if (v.filter((x) => x === max).length!== 1) continue
unique++
if (v[correctIndex!]!== max) continue
correct++
const longestDistractor = Math.max(...v.filter((_, i) => i!== correctIndex))
rows.push({
subject: subjectId, id: String(q.id), topic: String(q.topic?? ''),
margin: v[correctIndex!] - longestDistractor,
correctLen: v[correctIndex!], longestDistractorLen: longestDistractor,
})
}
rows.sort((a, b) => b.margin - a.margin)
// 重寫一題（加長干擾項至唔再唯一最長）同時減 correct 同 unique 各一。
const toRate = (target: number) => Math.max(0, Math.ceil((correct - target * unique) / (1 - target)))
const name = subjects.find((s) => s.id === subjectId)?.name?? subjectId
summary.push(
`| ${name} (${subjectId}) | ${unique} | ${correct} | ${((longestOptionRate(subjectId)?? 0) * 100).toFixed(1)}% | ${toRate(0.5)} | ${toRate(0.4)} |`,
)
const csv = ['subject,id,topic,margin,correct_len,longest_distractor_len',
...rows.map((r) => [r.subject, r.id, JSON.stringify(r.topic), r.margin, r.correctLen, r.longestDistractorLen].join(',')),
].join('\n')
writeFileSync(join(OUT, `${subjectId}.csv`), csv + '\n')
console.log(subjectId, 'unique', unique, 'longest=correct', correct, 'listed', rows.length)
}

writeFileSync(join(OUT, 'README.md'), `# 8 科選項長短偏差：重寫清單（2026-12-16）

量度：已上線 MC、四選項有唯一最長者之中，最長嗰個係正解嘅比例
（同 data/questions/option-length.generated.ts、/about 披露同一口徑）。
隨機揀約 25%。每科 CSV 列出「最長＝正解」嘅題，按 margin
（正解比最長干擾項長幾多字）由大到細排，先改最明顯嗰啲。

| 科目 | 唯一最長題數 | 最長＝正解 | 命中率 | 改到 ≤50% 至少改 | 改到 ≤40% 至少改 |
|---|---|---|---|---|---|
${summary.join('\n')}

「至少改」假設每改一題都令正解唔再係唯一最長（加長干擾項或縮短正解，
唔改答案正確性），correct 同 unique 同時減一。40% 係新題入庫閘
（scripts/qbank/_gate.mjs SUBJECT_LONGEST_LIMIT）；50% 係 /about 披露門檻。

狀態：累積等級估算對呢 8 科維持暫停（lib/levelEstimatePolicy.ts），
唔恢復等級預測。批量改題內容等何善恒 Brian 批准先做，呢度只列清單。
`)
console.log('written to', OUT)
