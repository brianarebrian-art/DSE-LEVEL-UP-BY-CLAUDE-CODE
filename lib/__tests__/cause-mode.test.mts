// Practice by error cause (UX audit F1 (a); Yuna 2026-09-21, carried out 2026-09-26).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const cw: any = await import('../commandWords.ts')
const CW = cw.default?.hasCommandWord ? cw.default : cw
const cm: any = await import('../causeMode.ts')
const CM = cm.default?.orderByCause ? cm.default : cm

test('hasCommandWord gives the same answer every time (no /g lastIndex state)', () => {
  const s = 'Which of the following is NOT a reason?'
  assert.deepEqual([1, 2, 3, 4].map(() => CW.hasCommandWord(s)), [true, true, true, true])
  assert.equal(CW.hasCommandWord('下列哪項並非原因？'), true)
  assert.equal(CW.hasCommandWord('政府消除了貿易壁壘。'), false, '消除了 is not a command word')
  assert.equal(CW.hasCommandWord('所有權屬於誰？'), false, '所有權 is not a command word')
  assert.equal(CW.hasCommandWord('Write a note on the cannon.'), false)
})

// 2026-10-02（憲章 §7.2）：練習頁的指令字高亮已隨錯因自診刪除，詞表只剩錯因練習使用。
test('the command-word list now only feeds cause-based practice; the highlight is gone', async () => {
  const { existsSync } = await import('node:fs')
  assert.equal(existsSync('components/CommandWordText.tsx'), false)
  assert.match(readFileSync('lib/causeMode.ts', 'utf8'), /from '@\/lib\/commandWords'/)
})

const q = (id: string, topic: string, content: string) => ({ id, topic, content })
const log = (cause: string, topicId: string, subjectId = 'economics') => ({
  subjectId, questionId: 'x', topic: topicId, topicId, cause, selected: '', correct: '', ts: 0,
})

test('B puts command-word questions first and keeps the rest', () => {
  const bank = [q('1', 't', '以下哪項正確？'), q('2', 't', '以下哪項並非原因？'), q('3', 't', '計算 3 + 4')]
  const out = CM.orderByCause(bank, 'B', [], 'economics').map((x: any) => x.id)
  assert.deepEqual(out, ['2', '1', '3'])
  const en = [q('1', 't', '哪項是原因？'), { ...q('2', 't', '哪項是原因？'), contentEn: 'Which is NOT a cause?' }]
  assert.deepEqual(CM.orderByCause(en, 'B', [], 'economics').map((x: any) => x.id), ['2', '1'], 'the English stem counts too')
})

test('A uses topics the student marked A in this subject only', () => {
  const bank = [q('1', 'demand', '...'), q('2', 'supply', '...'), q('3', 'money', '...')]
  const entries = [log('A', 'money'), log('C', 'demand'), log('A', 'supply', 'physics')]
  assert.deepEqual(CM.orderByCause(bank, 'A', entries, 'economics').map((x: any) => x.id), ['3', '1', '2'])
})

test('C needs a C topic and a number or formula in the stem', () => {
  const bank = [q('1', 'money', '貨幣的功能是？'), q('2', 'money', '若利率為 5%，求……'), q('3', 'trade', '$x^2$')]
  assert.deepEqual(CM.orderByCause(bank, 'C', [log('C', 'money')], 'economics').map((x: any) => x.id), ['2', '1', '3'])
})

test('A and C only offer a session when the log has topic ids for them', () => {
  assert.equal(CM.causeHasMaterial([], 'economics', 'B'), true)
  assert.equal(CM.causeHasMaterial([], 'economics', 'A'), false)
  assert.equal(CM.causeHasMaterial([log('A', 'money')], 'economics', 'A'), true)
  assert.equal(CM.parseCause('B'), 'B')
  assert.equal(CM.parseCause('D'), null)
})

test('the session reorders before stratifying, so 3:5:2 still holds', async () => {
  const src = readFileSync('app/practice/PracticeSession.tsx', 'utf8')
  const reorder = src.indexOf("if (mode === 'cause' && cause) ordered = orderByCause(")
  // 加權排序夾喺中間（weightedOrder 只排次序唔分層），分層仍係最後一步。
  const weighted = src.indexOf('const weighted = weightedOrder(')
  const stratify = src.indexOf('const picked = shuffle(pickByDifficulty(weighted, sessionSize, subjectId))')
  assert.ok(reorder > 0 && reorder < weighted && weighted < stratify)

  // 行為證明，唔靠 regex：cause 排序後再分層，10 題仍係易3／中5／難2，
  // 而且每層填入嘅係 cause 優先嗰批（指令字題排前）。
  const ss: any = await import('../sessionSample.ts')
  const pickByDifficulty = (ss.default ?? ss).pickByDifficulty
  const mk = (difficulty: string, i: number, causeHit: boolean) => ({
    id: `${difficulty}-${causeHit ? 'hit' : 'miss'}-${i}`,
    // 每題獨立課題，避免 family 去重（同題幹骨架）干擾比例證明。
    topic: `t-${difficulty}-${i}`,
    difficulty,
    content: causeHit ? `以下哪項並非原因？${difficulty}${i}` : `普通題幹 ${difficulty} ${i}`,
  })
  const bank = [
    ...Array.from({ length: 6 }, (_, i) => mk('easy', i, i >= 3)),
    ...Array.from({ length: 10 }, (_, i) => mk('medium', i, i >= 5)),
    ...Array.from({ length: 4 }, (_, i) => mk('hard', i, i >= 2)),
  ]
  const ordered = CM.orderByCause(bank, 'B', [], 'economics')
  const picked = pickByDifficulty(ordered, 10, 'economics')
  assert.equal(picked.length, 10)
  const count = (d: string) => picked.filter((x: any) => x.difficulty === d).length
  assert.deepEqual([count('easy'), count('medium'), count('hard')], [3, 5, 2])
  assert.ok(
    picked.every((x: any) => x.id.includes('-hit-')),
    'cause hits fill every tier before non-hits',
  )
})

test('the pattern card links to a cause session', () => {
  const src = readFileSync('components/ErrorDNA.tsx', 'utf8')
  // 2026-09-30: the URL is built by causePracticeHref (shared with /result); check both the call and its output.
  assert.match(src, /causePracticeHref\(subjectId, head\)/)
  assert.equal(CM.causePracticeHref('math', 'A'), '/practice?subject=math&mode=cause&cause=A')
  assert.match(src, /即刻練返呢類/)
  const shell = readFileSync('app/practice/PracticeShell.tsx', 'utf8')
  assert.match(shell, /rawMode === 'cause' && cause \? 'cause'/)
})
