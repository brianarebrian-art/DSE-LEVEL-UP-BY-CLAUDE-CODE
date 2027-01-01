import assert from 'node:assert/strict'
import test from 'node:test'

import {
  isPaidNotesTesterEmail,
  parsePaidNotesTesterEmails,
} from '../notesPack/testerAccess.ts'

test('paid notes tester allowlist is exact and fail-closed', () => {
  assert.deepEqual(parsePaidNotesTesterEmails(''), [])
  assert.deepEqual(parsePaidNotesTesterEmails('not-an-email, @example.com'), [])
  assert.equal(isPaidNotesTesterEmail('tester@example.com', ''), false)
  assert.equal(
    isPaidNotesTesterEmail(' Tester@Example.com ', 'tester@example.com'),
    true,
  )
  assert.equal(
    isPaidNotesTesterEmail('other@example.com', 'tester@example.com'),
    false,
  )
  assert.equal(isPaidNotesTesterEmail(null, 'tester@example.com'), false)
})
