// 考試日管家必修自動加入（2026-12-24 何善恒 Brian 批准部署）。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CORE_SUBJECT_IDS, isCoreSubject, withCoreSubjects, TIMETABLE_2027 } from '../examDay/timetable2027.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

test('core subjects are the four compulsory subjects', () => {
  assert.deepEqual([...CORE_SUBJECT_IDS], ['chinese', 'english', 'math', 'csd'])
  for (const id of CORE_SUBJECT_IDS) {
    assert.ok(TIMETABLE_2027.some((e) => e.subjectId === id), id)
    assert.ok(isCoreSubject(id), id)
  }
  assert.equal(isCoreSubject('m1'), false)
  assert.equal(isCoreSubject('m2'), false)
})

test('new user with no electives still gets the four core subjects', () => {
  assert.deepEqual(withCoreSubjects([]), [...CORE_SUBJECT_IDS])
})

test('old saved choices are topped up without deleting or duplicating electives', () => {
  assert.deepEqual(
    withCoreSubjects(['physics', 'chinese', 'physics', 'economics', 'unknown-id']),
    [...CORE_SUBJECT_IDS, 'physics', 'economics'],
  )
  assert.deepEqual(withCoreSubjects([...CORE_SUBJECT_IDS]), [...CORE_SUBJECT_IDS])
})

test('planner shows core as added, electives exclude core, core cannot be toggled off', () => {
  const src = read('app/exam-day/ExamPlanner.tsx')
  assert.match(src, /必修 · 已加入/)
  assert.match(src, /TIMETABLE_2027\.filter\(\(e\) => !isCoreSubject\(e\.subjectId\)\)/)
  assert.match(src, /if \(isCoreSubject\(id\)\) return/)
  assert.doesNotMatch(src, /揀你報考嘅科目/)
})

test('push dates always include core subjects', () => {
  const src = read('app/exam-day/ExamDayClient.tsx')
  assert.match(src, /withCoreSubjects\(raw \?/)
})
