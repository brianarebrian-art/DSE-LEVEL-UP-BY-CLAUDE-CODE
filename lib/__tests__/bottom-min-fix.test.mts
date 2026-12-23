// 底部欄最小修復（2026-12-23 何善恒 Brian 批准）：
// ① 路由歸屬著燈——做題／結果／帳戶頁五格要有訊號。
// ② 書寫題草稿本機自動儲存——誤撳離開唔唔見，永不上雲。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { navTabForPath } from '../navActive.ts'
import { CLOUD_KEYS } from '../cloudKeys.ts'
import { WRITTEN_DRAFTS_KEY } from '../writtenDraft.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

test('practice routes light the practice tab', () => {
  for (const p of ['/subjects', '/subjects/math', '/practice', '/result', '/review', '/writing']) {
    assert.equal(navTabForPath(p), '/subjects', p)
  }
})

test('notes, print, mine and companion routes light their own tab', () => {
  assert.equal(navTabForPath('/notes/math/circles'), '/notes')
  assert.equal(navTabForPath('/notes-pack'), '/notes')
  assert.equal(navTabForPath('/paper-warrior'), '/paper-warrior')
  assert.equal(navTabForPath('/answer-sheet'), '/paper-warrior')
  assert.equal(navTabForPath('/account'), '/dashboard')
  assert.equal(navTabForPath('/dashboard'), '/dashboard')
  assert.equal(navTabForPath('/bookmarks'), '/dashboard')
  assert.equal(navTabForPath('/relax/breathing'), '/relax')
})

test('unowned routes light nothing, prefix lookalikes do not match', () => {
  assert.equal(navTabForPath('/'), null)
  assert.equal(navTabForPath('/about'), null)
  assert.equal(navTabForPath('/privacy'), null)
  assert.equal(navTabForPath('/practices'), null)
  assert.equal(navTabForPath(null), null)
})

test('bottom nav, sidebar and navbar share the route owner table', () => {
  for (const f of ['components/BottomNav.tsx', 'components/Sidebar.tsx', 'components/Navbar.tsx']) {
    assert.match(read(f), /navTabForPath\(pathname\)/, f)
  }
})

test('written drafts autosave locally, restore, clear on submit, never sync', () => {
  assert.ok(!(CLOUD_KEYS as readonly string[]).includes(WRITTEN_DRAFTS_KEY))
  for (const f of ['components/TextQuestionCard.tsx', 'components/LongQuestionCard.tsx']) {
    const src = read(f)
    assert.match(src, /loadWrittenDraft\(q\.id\)/, f)
    assert.match(src, /saveWrittenDraft\(q\.id/, f)
    assert.match(src, /if \(submitted\) clearWrittenDraft\(q\.id\)/, f)
  }
  assert.match(read('components/StoredDataInspector.tsx'), /dse_written_drafts:/)
})
