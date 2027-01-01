import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const N = await import('../nextStep.ts')
const live = (id: string) => id === 'math' || id === 'english'
const now = Date.now()

test('first-time visitor is sent to the homepage picker', () => {
  assert.deepEqual(N.resolveNextStep(null, [], live), { kind: 'pick', href: '/#quick-start' })
})

test('returning student with a live last subject starts another set', () => {
  const step = N.resolveNextStep(null, [{ subjectId: 'math', timestamp: now }], live)
  assert.equal(step.kind, 'again')
  if (step.kind === 'again') {
    assert.equal(step.subjectId, 'math')
    assert.match(step.href, /subject=math/)
  }
})

test('unfinished session is resumed', () => {
  const session = {
    v: 1 as const,
    subjectId: 'math',
    topicFilter: null,
    mode: 'normal' as const,
    questionIds: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'],
    answers: [{ selectedZh: 'A', isCorrect: true }, null, null, null, null, null, null, null, null, null],
    current: 1,
    elapsed: 12,
    updatedAt: now,
  }
  const step = N.resolveNextStep(session, [{ subjectId: 'math', timestamp: now }], live)
  assert.equal(step.kind, 'resume')
  if (step.kind === 'resume') {
    assert.equal(step.done, 1)
    assert.equal(step.total, 10)
    assert.match(step.href, /resume=1/)
  }
})

test('dead last subject falls back to the subject list', () => {
  const step = N.resolveNextStep(
    null,
    [{ subjectId: 'gone', timestamp: now }],
    live,
  )
  assert.deepEqual(step, { kind: 'pick', href: '/subjects' })
})

test('dashboard continue CTAs use NextStepCard, not a static /#quick-start', () => {
  const dash = readFileSync('app/dashboard/DashboardPageClient.tsx', 'utf8')
  assert.match(dash, /NextStepCard/)
  const card = readFileSync('components/NextStepCard.tsx', 'utf8')
  assert.match(card, /resolveNextStep/)
  assert.match(card, /placement: 'dashboard_next'/)
})
