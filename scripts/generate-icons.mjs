// 統一 icon 圖片產生器（2026-12-18）
// 全部 icon 由同一張黑底白線手繪貓頭鷹母圖產生：favicon 512、apple 180、
// PWA 192/512、maskable 512（76% 安全區）、頂欄 logo 256、favicon.ico 16/32/48。
// 產生好嘅 PNG 以 base64 文字存喺 scripts/icon-assets/，build/dev 前寫返出嚟，
// 等 repo 只需要文字檔都可以完整重現。換母圖時重新產生全部 .b64 同 manifest.json。
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(readFileSync(join(ROOT, 'scripts/icon-assets/manifest.json'), 'utf8'))

for (const [target, { asset, sha256 }] of Object.entries(manifest)) {
  const data = Buffer.from(readFileSync(join(ROOT, 'scripts/icon-assets', asset), 'utf8'), 'base64')
  const actual = createHash('sha256').update(data).digest('hex')
  if (actual !== sha256) throw new Error(`icon 資產損壞：${asset} sha256 對唔上`)
  mkdirSync(dirname(join(ROOT, target)), { recursive: true })
  writeFileSync(join(ROOT, target), data)
}
console.log(`icons: ${Object.keys(manifest).length} 個檔案已產生並核實 sha256`)
