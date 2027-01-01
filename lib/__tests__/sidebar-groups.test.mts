// Morandi shell sidebar: five primary tabs match BottomNav
// （練習、筆記、列印卷、我的、陪伴，2026-12-16 Council 斷捨離定版）。
// 2026-12-16 P3：空白「更多」組已移除，唔可以再渲染冇連結嘅標題。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const side = readFileSync('components/Sidebar.tsx', 'utf8')
const dict = readFileSync('lib/dictionary.ts', 'utf8')
const bottom = readFileSync('components/BottomNav.tsx', 'utf8')

const primaryBlock = side.slice(side.indexOf('const PRIMARY'), side.indexOf(']', side.indexOf('const PRIMARY')) + 1)
const primary = [...primaryBlock.matchAll(/href: '([^']+)'/g)].map((m) => m[1])

test('primary five match the bottom tab hrefs in the same order', () => {
  assert.deepEqual(primary, ['/subjects', '/notes', '/paper-warrior', '/dashboard', '/relax'])
  for (const href of primary) {
    assert.ok(bottom.includes(`'${href}'`), `bottom nav missing ${href}`)
  }
})

test('no blank more group in the sidebar', () => {
  assert.doesNotMatch(side, /const MORE|groupMore/)
  assert.doesNotMatch(side, /off-syllabus|offSyllabus|不考之地/)
})

test('group label exists in both languages', () => {
  assert.equal(dict.match(/\bgroupMain: '/g)?.length, 2, 'groupMain')
})

test('sidebar uses material chrome class', () => {
  assert.match(side, /chrome-material/)
})
