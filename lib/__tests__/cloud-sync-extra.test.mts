// 雲端同步三批（2026-12-20，何善恒 Brian 批准 B）合併規則鎖。
// 偏好跟較新、收藏 union＋墓碑、草稿／日誌跟較新＋刪除墓碑、
// 空值唔洗雲端、換用戶乾淨石板、同意閘。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const store = new Map<string, string>()
;(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() { return store.size },
}
;(globalThis as any).window = {
  dispatchEvent: () => true,
  addEventListener: () => {},
  removeEventListener: () => {},
}

const extra: any = await import('../syncExtra.ts')
const sync: any = await import('../sync.ts')
const { mergeTimed, mergeNoteBookmarks, mergeLogicLog, mergeReviewDone, mergeExtra, collectExtra, applyExtra, emptyExtra } = extra

test('偏好跟較新：主題／語言／考試日', () => {
  assert.deepEqual(
    mergeTimed('dse-theme', { v: 'cyber', ts: 200 }, { v: 'light', ts: 100 }),
    { v: 'cyber', ts: 200 },
  )
  assert.deepEqual(
    mergeTimed('dse_locale', { v: 'zh', ts: 100 }, { v: 'en', ts: 300 }),
    { v: 'en', ts: 300 },
  )
  const place = { nameZh: '沙田循道衞理中學', nameEn: '', districtZh: '沙田區', districtEn: '', addressZh: '新田圍邨', addressEn: '', lat: 22.37, lng: 114.19, source: 'als' }
  const exam = mergeTimed('dse_exam_day_prefs',
    { v: { examAt: '', examTime: '08:30', mode: 'bus', from: '將軍澳', to: '柴灣', fromPlace: place, toPlace: place, toStation: 5, toVenue: 5, doorToDoor: 60 }, ts: 500 },
    { v: { examAt: '', examTime: '08:30', mode: 'mtr', from: '天后', to: '銅鑼灣', fromPlace: place, toPlace: place, toStation: 10, toVenue: 8, doorToDoor: 45 }, ts: 400 })
  assert.equal(exam.v.from, '將軍澳')
  const cleaned = extra.cleanExtraValue('dse_exam_day_prefs', { examKey: 'chi', examTime: '08:30', fromPlace: place, toPlace: place })
  assert.equal(cleaned.examKey, 'chi')
  assert.equal(cleaned.examTime, '08:30')
  assert.equal(cleaned.fromPlace.lat, 22.37)
  // 未確認草稿唔同步：壞座標／缺開考時間／缺地點都回 null，唔覆蓋已確認
  assert.equal(extra.cleanExtraValue('dse_exam_day_prefs', { examKey: 'chi', examTime: '08:30', fromPlace: place, toPlace: { ...place, lat: 999 } }), null)
  assert.equal(extra.cleanExtraValue('dse_exam_day_prefs', { examKey: 'chi', examTime: '', fromPlace: place, toPlace: place }), null)
  assert.equal(extra.cleanExtraValue('dse_exam_day_prefs', { examKey: 'chi', examTime: '08:30', fromPlace: null, toPlace: place }), null)
})

test('空值保護：新機冇值唔帶欄，雲端唔會俾洗走', () => {
  store.clear()
  assert.deepEqual(collectExtra(), {})
  const merged = mergeExtra({}, { 'dse-theme': { v: 'cyber', ts: 100 }, dse_writing_draft: { v: '雲端草稿', ts: 100 } })
  assert.equal(merged['dse-theme'].v, 'cyber')
  assert.equal(merged.dse_writing_draft.v, '雲端草稿')
  // 舊資料有值冇時間戳（ts=0）：雲端有時間戳贏
  assert.equal(mergeTimed('dse-theme', { v: 'light', ts: 0 }, { v: 'cyber', ts: 10 }).v, 'cyber')
})

test('草稿刪除墓碑：刪咗唔復活，重新寫先贏返', () => {
  const deleted = mergeTimed('dse_writing_draft', { v: null, ts: 300 }, { v: '舊草稿', ts: 200 })
  assert.equal(deleted.v, null)
  const rewritten = mergeTimed('dse_writing_draft', { v: '新草稿', ts: 400 }, { v: null, ts: 300 })
  assert.equal(rewritten.v, '新草稿')
  // 本機刪咗（冇 key、有時間戳）→ collect 出墓碑
  store.clear()
  store.set('dse_sync_extra_ts', JSON.stringify({ dse_writing_draft: 999 }))
  assert.deepEqual(collectExtra().dse_writing_draft, { v: null, ts: 999 })
})

test('邏輯日誌逐日 union＋刪除墓碑', () => {
  const merged = mergeLogicLog(
    { notes: { '2026-12-19': '本機一句' }, ts: { '2026-12-19': 200 }, deleted: { '2026-12-18': 300 } },
    { notes: { '2026-12-18': '舊備註', '2026-12-17': '雲端一句' }, ts: { '2026-12-18': 100, '2026-12-17': 100 }, deleted: {} },
  )
  assert.equal(merged.notes['2026-12-19'], '本機一句')
  assert.equal(merged.notes['2026-12-17'], '雲端一句')
  assert.equal(merged.notes['2026-12-18'], undefined)
  assert.equal(merged.deleted['2026-12-18'], 300)
})

test('筆記收藏 union＋墓碑，重新收藏贏返', () => {
  const merged = mergeNoteBookmarks(
    { items: [{ subjectId: 'math', topicId: 'circle', title: '圓', ts: 200 }], deleted: [{ subjectId: 'econ', topicId: 'demand', ts: 300 }] },
    { items: [
      { subjectId: 'econ', topicId: 'demand', title: '需求', ts: 100 },
      { subjectId: 'chem', topicId: 'acid', title: '酸', ts: 100 },
    ], deleted: [] },
  )
  assert.deepEqual(merged.items.map((i: any) => i.topicId).sort(), ['acid', 'circle'])
  const readded = mergeNoteBookmarks(
    { items: [{ subjectId: 'econ', topicId: 'demand', title: '需求', ts: 400 }], deleted: [] },
    merged,
  )
  assert.ok(readded.items.some((i: any) => i.topicId === 'demand'))
})

test('複習完成逐題 union，日期較後贏', () => {
  assert.deepEqual(
    mergeReviewDone({ q1: '2026-12-20', q2: '2026-12-19' }, { q1: '2026-12-18', q3: '2026-12-20' }),
    { q1: '2026-12-20', q2: '2026-12-19', q3: '2026-12-20' },
  )
})

test('換用戶乾淨石板：emptySnapshot 清走草稿／日誌／偏好', () => {
  store.clear()
  store.set('dse_writing_draft', '上一個用戶草稿')
  store.set('dse_logic_log', JSON.stringify({ '2026-12-19': '上一個用戶備註' }))
  store.set('dse-theme', 'cyber')
  store.set('dse-bookmarked-notes', JSON.stringify([{ subjectId: 'math', topicId: 'circle', title: '圓', ts: 1 }]))
  sync.applyLocal(sync.emptySnapshot())
  assert.equal(store.has('dse_writing_draft'), false)
  assert.equal(store.get('dse_logic_log'), '{}')
  assert.equal(store.get('dse-theme'), 'auto')
  assert.equal(store.get('dse-bookmarked-notes'), '[]')
})

test('applyExtra 有欄先郁：舊快照冇欄唔洗本機', () => {
  store.clear()
  store.set('dse_writing_draft', '本機草稿')
  applyExtra({})
  assert.equal(store.get('dse_writing_draft'), '本機草稿')
  applyExtra({ dse_writing_draft: { v: null, ts: 500 } })
  assert.equal(store.has('dse_writing_draft'), false)
})

test('同意閘：未同意新版唔同步，版本已 bump', () => {
  const consent = readFileSync('lib/privacy/consent.ts', 'utf8')
  assert.match(consent, /POLICY_VERSION = '2026-12-22\.v1'/)
  assert.match(consent, /寫作草稿同邏輯日誌備註文字/)
  const provider = readFileSync('components/SyncProvider.tsx', 'utf8')
  assert.match(provider, /const maySync = authStatus === 'authenticated' && consentOk/)
  assert.match(provider, /useState\(false\)/)
  const privacy = readFileSync('app/privacy/PrivacyClient.tsx', 'utf8')
  assert.match(privacy, /writing draft and logic-log notes/i)
  assert.match(privacy, /時間囊同最近一次結果永遠唔上傳/)
})

test('同步狀態卡：上次同步、同步中、失敗重試，中英雙版', () => {
  const card = readFileSync('components/SyncStatus.tsx', 'utf8')
  assert.match(card, /上次同步/)
  assert.match(card, /Last synced/)
  assert.match(card, /同步中…/)
  assert.match(card, /再試同步/)
  assert.match(card, /Retry sync/)
  assert.match(card, /雲端同步/)
  assert.match(card, /Cloud sync/)
})

test('emptyExtra 唔會贏過新用戶雲端真資料（ts=0）', () => {
  const merged = mergeExtra(emptyExtra(), { 'dse-theme': { v: 'cyber', ts: 100 } }, false)
  assert.equal(merged['dse-theme'].v, 'cyber')
})
