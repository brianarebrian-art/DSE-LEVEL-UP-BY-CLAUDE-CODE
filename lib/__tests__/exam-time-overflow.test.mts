import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// iOS Safari 嘅 datetime-local / date 輸入框有固有最小闊度，
// 淨係 w-full 唔夠，會凸出卡片右邊（2026-12-24 用戶截圖）。
// 守住 min-w-0 + max-w-full + appearance-none，唔好俾人刪走。

const root = join(process.cwd())

test('考試日管家時間框唔超出容器', () => {
  const src = readFileSync(join(root, 'app/exam-day/ExamDayClient.tsx'), 'utf8')
  assert.match(src, /const field = '[^']*min-w-0 max-w-full box-border/)
  assert.match(src, /type="datetime-local"[\s\S]*?className=\{`\$\{field\} appearance-none`\}/)
})

test('時間囊日期框唔超出容器', () => {
  const src = readFileSync(join(root, 'app/capsule/CapsuleClient.tsx'), 'utf8')
  assert.match(src, /type="date"[\s\S]*?className="min-w-0 max-w-full appearance-none/)
})
