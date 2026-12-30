import { test } from 'node:test'
import assert from 'node:assert/strict'
const A = await import('../attribution.ts')

test('停用 UTM 傳播：站內連結原樣返回', () => {
  assert.equal(
    A.withAttribution('/practice?subject=math', '?utm_source=threads&utm_medium=bio&utm_campaign=free_practice'),
    '/practice?subject=math',
  )
  assert.equal(A.withAttribution('/subjects', '?utm_source=instagram'), '/subjects')
})

test('對外／分享連結只用根域名，冇路徑冇參數', () => {
  assert.equal(A.SITE_LINK, 'https://www.dselevelup.com')
  assert.equal(A.BIO_LINKS.threads, 'https://www.dselevelup.com')
  assert.equal(A.BIO_LINKS.instagram, 'https://www.dselevelup.com')
  assert.equal(A.BIO_LINKS.share, 'https://www.dselevelup.com')
})

test('referrer 只分類，唔儲存原始值', () => {
  assert.equal(A.classifyReferrer(''), 'none')
  assert.equal(A.classifyReferrer('https://www.google.com/search?q=x'), 'google')
  assert.equal(A.classifyReferrer('https://www.google.com.hk/'), 'google')
  assert.equal(A.classifyReferrer('https://www.threads.net/@dselevelup'), 'threads')
  assert.equal(A.classifyReferrer('https://l.instagram.com/?u=x'), 'instagram')
  assert.equal(A.classifyReferrer('https://example.com/page'), 'other')
  assert.equal(A.classifyReferrer('https://www.dselevelup.com/subjects'), 'none')
  assert.equal(A.classifyReferrer('not a url'), 'none')
})

test('事件白名單：名單外事件唔送', () => {
  const shared = { authState: 'guest' as const, sourceCategory: 'threads' as const }
  assert.equal(A.sanitizeAggregateEvent('purchase_complete', {}, shared), null)
  assert.equal(A.sanitizeAggregateEvent('page_view', {}, shared), null)
  for (const name of A.AGGREGATE_EVENTS) {
    assert.ok(A.sanitizeAggregateEvent(name, {}, shared), name)
  }
})

test('屬性白名單：只留類別，個人資料同自由文字剔走', () => {
  const out = A.sanitizeAggregateEvent(
    'practice_question_answered',
    {
      subject: 'math',
      format: 'mc',
      question_index: '3',
      placement: 'not_a_place',
      email: 'a@b.com',
      answer: 'B',
      auth_state: 'signed_in',
      source_category: 'google',
    },
    { authState: 'guest', sourceCategory: 'none' },
  )
  assert.deepEqual(out, {
    name: 'practice_question_answered',
    data: {
      subject: 'math',
      format: 'mc',
      question_index: '3',
      auth_state: 'guest',
      source_category: 'none',
    },
  })
})

test('屬性值驗證：題序同科目格式唔合格就剔走', () => {
  const shared = { authState: 'unknown' as const, sourceCategory: 'other' as const }
  const out = A.sanitizeAggregateEvent(
    'practice_exit',
    { subject: 'Math; DROP', question_index: '99', answered_bucket: '2_4', secondary_action: 'notes' },
    shared,
  )
  assert.deepEqual(out?.data, {
    answered_bucket: '2_4',
    secondary_action: 'notes',
    auth_state: 'unknown',
    source_category: 'other',
  })
})

test('answeredBucket 分桶', () => {
  assert.equal(A.answeredBucket(0), '0')
  assert.equal(A.answeredBucket(1), '1')
  assert.equal(A.answeredBucket(4), '2_4')
  assert.equal(A.answeredBucket(9), '5_9')
  assert.equal(A.answeredBucket(10), '10plus')
})

test('print_entry_click：只記入口類別同科目，個人資料剔走', () => {
  const shared = { authState: 'guest' as const, sourceCategory: 'none' as const }
  for (const placement of ['result', 'home_print', 'subjects_header']) {
    const out = A.sanitizeAggregateEvent(
      'print_entry_click',
      { placement, subject: 'math', email: 'a@b.com', topic: 'arith_geo_sequences' },
      shared,
    )
    assert.deepEqual(out, {
      name: 'print_entry_click',
      data: { placement, subject: 'math', auth_state: 'guest', source_category: 'none' },
    })
  }
})
