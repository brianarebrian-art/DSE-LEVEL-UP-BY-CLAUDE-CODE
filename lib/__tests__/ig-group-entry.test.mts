// ============================================================================
// ig-group-entry.test.mts — P0 審計 2026-12-16
// ----------------------------------------------------------------------------
// 站外未受控 IG 溫書群組連結已移除：/relax、dashboard、/transparency 唔再
// 連去學生自發群組，/relax/group 舊深連結只留官方帳戶同專業熱線說明。
// 呢個測試釘住：app／components 唔准再出現 ig.me 群組連結或者群組入口卡。
// ============================================================================
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : tsxFiles(p)
    return p.endsWith('.tsx') || p.endsWith('.ts') ? [p] : []
  })
}

test('no off-site Instagram group link anywhere in app or components', () => {
  const files = [...tsxFiles(join(ROOT, 'app')), ...tsxFiles(join(ROOT, 'components'))]
  const bad = files
    .filter((p) => /ig\.me\/j\//.test(readFileSync(p, 'utf8')))
    .map((p) => relative(ROOT, p))
  assert.deepEqual(bad, [], `ig.me group link still present: ${bad.join(', ')}`)
})

test('no entry card links to /relax/group as a chat group', () => {
  const files = [...tsxFiles(join(ROOT, 'app')), ...tsxFiles(join(ROOT, 'components'))]
    .filter((p) => !p.endsWith(join('relax', 'group', 'page.tsx')))
  const bad = files
    .filter((p) => /href=["'{`]*\/relax\/group["'`}]/.test(readFileSync(p, 'utf8')))
    .map((p) => relative(ROOT, p))
  assert.deepEqual(bad, [], `cards still linking to /relax/group: ${bad.join(', ')}`)
})

test('official accounts remain the only social links in lib/site', async () => {
  const { OFFICIAL_SOCIAL } = await import('../site.ts')
  assert.deepEqual(
    OFFICIAL_SOCIAL.map((s: { href: string }) => s.href),
    ['https://www.instagram.com/dselevelup', 'https://www.threads.com/@dselevelup'],
  )
})
