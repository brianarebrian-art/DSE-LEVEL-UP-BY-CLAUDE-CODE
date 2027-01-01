// 知識卡課題深連結：每個映射嘅課題 id 必須真係存在於 topicCatalog，唔可以死連結。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const links = await import('../sensei/cardLinks.ts').then((m: Record<string, unknown>) => (m.default ?? m) as {
  CARD_PRACTICE_TOPICS: Record<string, string>
  practiceHrefForCard: (c: { id: string; subject: string }) => string
})
const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const catalog = readFileSync(join(ROOT, 'app/subjects/topicCatalog.ts'), 'utf8')

test('所有映射課題 id 都存在於課題目錄', () => {
  for (const [cardId, topic] of Object.entries(links.CARD_PRACTICE_TOPICS)) {
    assert.ok(catalog.includes(`"id": "${topic}"`), `${cardId} → ${topic} 唔存在`)
  }
})

test('未映射卡片去科目練習，唔會砌假課題', () => {
  assert.equal(
    links.practiceHrefForCard({ id: 'en-int-trends', subject: 'english' }),
    '/practice?subject=english',
  )
})
