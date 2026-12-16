import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read=(p:string)=>readFileSync(p,'utf8')
test('new audit: honest quality KPI and report SLA',()=>{
 const s=read('app/transparency/TransparencyClient.tsx')
 assert.match(s,/註冊教師逐題審定覆蓋率目前係 0%/)
 assert.match(s,/7 日內回覆/)
 assert.match(s,/難度未經考生樣本校準/)
})
test('new audit: subject coverage matrix limits',()=>{
 const s=read('app/subjects/[subject]/SubjectDetailView.tsx')
 assert.match(s,/課題層面對照，未逐題驗證/)
 assert.match(s,/BANK_UPDATED_AT/)
})
test('new audit: practice loading retry at 10 seconds',()=>{
 assert.match(read('app/practice/PracticeGate.tsx'),/LOADING_SLOW_MS = 10_000/)
})
test('new audit: sitemap lists canonical trust page not redirects',()=>{
 const s=read('app/sitemap.ts')
 assert.match(s,/path: '\/transparency'/)
 assert.doesNotMatch(s,/path: '\/trust'/)
 assert.doesNotMatch(s,/path: '\/community-safety'/)
})
test('third audit: per-question label, non-full-paper warning, contact SLA',()=>{
 assert.match(read('app/practice/PracticeSession.tsx'),/未經註冊教師逐題審定/)
 assert.match(read('app/practice/PracticeSession.tsx'),/唔係完整模擬卷/)
 assert.match(read('app/transparency/TransparencyClient.tsx'),/聯絡目標：7 日內回覆/)
 assert.match(read('app/transparency/TransparencyClient.tsx'),/2 個工作天內核查/)
})
