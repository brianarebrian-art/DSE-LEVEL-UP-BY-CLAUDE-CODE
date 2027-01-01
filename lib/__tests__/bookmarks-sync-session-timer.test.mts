// P2 審計修復（2026-12-16）：收藏跟帳戶同步（union＋墓碑）＋可選單節倒數預設關。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { mergeBookmarks } = await import('../sync.ts')
const { CLOUD_PROGRESS_KEYS } = await import('../cloudKeys.ts')
const st = await import('../sessionTimer.ts')

const bm = (questionId: string, ts: number, folder = '未分類') => ({
  subjectId: 'chinese-history', questionId, topic: '課題', folder, ts,
})

test('dse_bookmarks is on the cloud allow-list', () => {
  assert.ok((CLOUD_PROGRESS_KEYS as readonly string[]).includes('dse_bookmarks'))
})

test('bookmarks union across devices; newer folder wins', () => {
  const merged = mergeBookmarks(
    { items: [bm('q1', 200, '考試前睇')], deleted: [] },
    { items: [bm('q1', 100), bm('q2', 100)], deleted: [] },
  )
  assert.equal(merged?.items.length, 2)
  assert.equal(merged?.items.find((b) => b.questionId === 'q1')?.folder, '考試前睇')
})

test('a deletion tombstone stops an old copy resurrecting the bookmark', () => {
  const merged = mergeBookmarks(
    { items: [], deleted: [{ subjectId: 'chinese-history', questionId: 'q1', ts: 300 }] },
    { items: [bm('q1', 100)], deleted: [] },
  )
  assert.equal(merged?.items.length, 0)
  assert.equal(merged?.deleted.length, 1)
})

test('re-saving after deletion wins over the tombstone', () => {
  const merged = mergeBookmarks(
    { items: [bm('q1', 400)], deleted: [] },
    { items: [], deleted: [{ subjectId: 'chinese-history', questionId: 'q1', ts: 300 }] },
  )
  assert.equal(merged?.items.length, 1)
  assert.equal(merged?.deleted.length, 0)
})

test('old snapshots without bookmarks do not touch local ones', () => {
  assert.equal(mergeBookmarks(undefined, undefined), undefined)
  const merged = mergeBookmarks({ items: [bm('q1', 100)], deleted: [] }, undefined)
  assert.equal(merged?.items.length, 1)
})

test('malformed cloud bookmark rows are dropped, not trusted', () => {
  const merged = mergeBookmarks(undefined, {
    items: [{ subjectId: 'x', questionId: 'q', topic: 't', folder: 'f', ts: 'now' } as never, bm('q9', 5)],
    deleted: [],
  })
  assert.deepEqual(merged?.items.map((b) => b.questionId), ['q9'])
})

test('session countdown is off by default and never negative', () => {
  assert.equal(st.DEFAULT_SESSION_TIMER, 0)
  assert.deepEqual([...st.SESSION_TIMER_OPTIONS], [0, 600, 1200, 1800, 2400])
  assert.equal(st.sessionRemainingSeconds(0, 9999), 0)
  assert.equal(st.isSessionTimeUp(0, 9999), false)
  assert.equal(st.sessionRemainingSeconds(600, 700), 0)
  assert.equal(st.isSessionTimeUp(600, 600), true)
})

test('bookmarks page states sync status honestly in both languages', () => {
  const page = readFileSync('app/bookmarks/BookmarksView.tsx', 'utf8')
  for (const part of ['已登入並同步', '同步未完成', '未登入：收藏同錯題紀錄只留喺呢部裝置',
    'Signed in and synced', 'sync has not completed yet', '錯題重溫', 'Wrong questions to revisit']) {
    assert.ok(page.includes(part), part)
  }
  assert.ok(!page.includes('未會跟帳戶同步'))
})
