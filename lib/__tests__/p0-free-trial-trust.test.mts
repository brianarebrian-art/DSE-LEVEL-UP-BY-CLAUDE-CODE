// P0 2026-12-22：免費試入口、3 分鐘開始、信任證據。
// 3 分鐘開始同證據一覽由第一階段 commit 6ad5bec 上線；呢度釘住四項齊全：
// 首頁第一屏列印免費試、列印頁編號三步、3 分鐘開始、信任頁證據一覽。
// 中英雙版，價錢唔改，唔保證成績。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

test('homepage hero shows 3-minute start and the printable free trial, both languages', () => {
  const home = read('app/HomePageClient.tsx')
  const hero = home.slice(home.indexOf('id="homepage-hero"'), home.indexOf('</section>', home.indexOf('id="homepage-hero"')))
  assert.match(hero, /3 分鐘開始/)
  assert.match(hero, /Start in 3 minutes/)
  assert.match(hero, /揀科、揀課題、即刻做。做錯嘅題可以收藏/)
  assert.match(hero, /想用紙筆做？登入後有 1 份列印練習卷免費試。/)
  assert.match(hero, /Prefer pen and paper\? Sign in for 1 free trial printable paper\./)
  // 免費試一行喺主按鈕之前，唔係碌到 FAQ 先知。
  assert.ok(hero.indexOf('列印練習卷免費試') < hero.indexOf("placement: 'home_hero'"))
})

test('paper page numbers the free trial steps in order, both languages', () => {
  const paper = read('app/paper-warrior/PaperWarriorClient.tsx')
  const at = paper.indexOf('免費試三步')
  assert.ok(at > 0)
  assert.match(paper.slice(at - 60, at), /<ol className="ux-steps/)
  const steps = paper.slice(at, at + 700)
  assert.ok(steps.indexOf('登入') < steps.indexOf('揀科同課題生成（成功先扣免費試）'))
  assert.ok(steps.indexOf('揀科同課題生成') < steps.indexOf('列印或另存 PDF'))
  assert.match(steps, /Sign in/)
  assert.match(steps, /Print or save as PDF/)
  assert.match(paper, /HK\$12/)
  assert.match(paper, /HK\$79/)
})

test('trust page concentrates the five evidence items at the top, both languages', () => {
  const t = read('app/transparency/TransparencyClient.tsx')
  const at = t.indexOf('id="evidence-at-a-glance"')
  const detail = t.indexOf('id="what-we-are-not"')
  assert.ok(at > 0 && at < detail, 'glance section before detail sections')
  const glance = t.slice(at, detail)
  for (const s of ['原創模擬練習', '唔係考評局試卷', '基本功能免費，冇廣告', '註冊教師逐題審定覆蓋率目前係 0%', '免費試 1 份', 'HK$12', 'HK$79', '唔會承諾你攞咩成績']) {
    assert.ok(glance.includes(s), s)
  }
  for (const s of ['Evidence at a glance', 'not HKEAA papers', 'Core features are free, with no ads', 'coverage is currently 0%', 'one free trial paper', 'never promise what grade']) {
    assert.ok(glance.includes(s), s)
  }
})
