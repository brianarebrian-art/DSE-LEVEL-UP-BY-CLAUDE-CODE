import { heroSection } from './helpers/home-source.mts'
// Homepage quick start (UX loop 2, 2026-09-30; lib/quickStart.ts).
//
// The promise on the homepage is "pick a subject and the first question opens".
// These tests check that the links really do that: each one reaches a full
// session of an active subject, never an elective dialog. The first set does
// not ask for an account. After that set, the practice path asks for Google
// sign-in (one free set, then unlimited free use). That prompt is not a paywall.
// The time shown comes from the same place as the subject page's estimate.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const pick = <T,>(m: T): T => ((m as { default?: T }).default ?? m)

const QS = pick(await import('../quickStart.ts'))
const E = pick(await import('../entitlements.ts'))
const EL = pick(await import('../electives.ts'))
const S = pick(await import('../../data/subjects.ts'))
const I = pick(await import('../../data/questions/index.ts'))

const quick = QS.quickStartSubjects()

test('the quick start offers exactly the four core subjects, all live', () => {
  assert.deepEqual(quick.map((s) => s.id).sort(), ['chinese', 'csd', 'english', 'math'])
  for (const s of quick) assert.ok(S.getSubject(s.id)?.isActive, s.id)
})

test('each link opens a plain session of that subject, not a filtered or written one', () => {
  for (const s of quick) {
    const url = new URL(QS.quickStartHref(s.id), 'http://x')
    assert.equal(url.pathname, '/practice')
    // PracticeShell reads ?subject= and treats a missing ?mode= as a normal session.
    assert.deepEqual([...url.searchParams.entries()], [['subject', s.id]], s.id)
  }
})

test('no quick-start subject opens the elective dialog before its first question', () => {
  for (const s of quick) assert.equal(EL.hasElectives(s.id), false, `${s.id} has electives; drop it from the quick start`)
})

test('each quick-start subject has enough multiple-choice questions for a full session', () => {
  for (const s of quick) {
    const mc = I.getSubjectQuestions(s.id).filter((q: { type?: string }) => q.type !== 'long' && q.type !== 'text')
    assert.ok(mc.length >= E.SESSION_SIZE, `${s.id}: ${mc.length} MC`)
  }
})

test('the first practice set stays open; a later set asks for Google, not payment', () => {
  const gate = read('app/practice/PracticeGate.tsx')
  assert.match(gate, /GuestSessionGate/)
  assert.match(gate, /mayStartGuestPractice/)
  assert.match(gate, /guestBlocked/)
  assert.doesNotMatch(gate, /paywall|checkout|stripe|付款|收費|subscription/i)

  const guest = read('components/GuestSessionGate.tsx')
  assert.match(guest, /signInWithGoogle/)
  assert.match(guest, /基本功能免費，冇廣告/)
  assert.match(guest, /basic features are free with no ads/i)
  // 「唔會自動收費／never starts a charge」係否定句，唔係收費牆；掃描前先剔走。
  const guestScan = guest.replace(/唔會自動收費|never starts a charge/g, '')
  assert.doesNotMatch(guestScan, /paywall|checkout|stripe|付款|收費|subscription/i)

  // Quick start and the bedtime reminder must not grow a second sign-in stack.
  for (const f of ['app/practice/PracticeShell.tsx', 'components/NotTonightGate.tsx']) {
    assert.doesNotMatch(read(f), /useAuthSession|signIn\(|next-auth|better-auth|signInWithGoogle/, f)
  }
})

test('session length in minutes has one source', () => {
  assert.equal(E.sessionMinutes(), 15)
  assert.equal(E.sessionMinutes(10), 15)
  assert.equal(E.sessionMinutes(2), 5)
  const home = read('app/HomePageClient.tsx')
  const subject = read('app/subjects/[subject]/SubjectDetailView.tsx')
  assert.match(home, /sessionMinutes\(\)/)
  assert.match(subject, /sessionMinutes\(sessionQuestions\)/)
  // Neither page may compute or hard-code its own estimate again.
  for (const [name, src] of [['home', home], ['subject', subject]] as const) {
    assert.doesNotMatch(src, /\* 1\.5\b/, name)
    assert.doesNotMatch(src, /約 1\d 分鐘|About 1\d minutes/, name)
  }
})

test('the quick start sits in the hero, before the trust chips, with the other-subjects link beside it', () => {
  const page = read('app/HomePageClient.tsx')
  const hero = heroSection(page)
  // Since audit loop T09 the grid is a shared QuickStartGrid, also used by the bottom CTA.
  const at = hero.indexOf('<QuickStartGrid labelledBy="quick-start-label"')
  assert.ok(at > 0, 'quick-start links in the hero')
  assert.match(page, /function QuickStartGrid[\s\S]{0,600}href=\{withAttribution\(quickStartHref\(s\.id\), search\)\}/)
  assert.ok(page.indexOf('<QuickStartGrid labelledBy="quick-start-label"') < page.indexOf('h.trust1'), 'quick start before trust chips')
  // 其他科目連結而家直接寫 /subjects（睇晒 N 科，N 由科目註冊表計，唔寫死），喺快選格之後。
  const otherSubjects = hero.indexOf('<Link href="/subjects" className="btn-text')
  assert.ok(otherSubjects > at, 'other-subjects link after the quick start')
  assert.match(hero, /睇晒 \$\{activeSubjects\.length\} 科/)
  assert.match(hero, /All \$\{activeSubjects\.length\} subjects/)
  assert.match(hero, /睇我的進度/)
  // Seasonal support stays on the page, below the first screen.
  const below = page.slice(page.indexOf(hero) + hero.length)
  assert.match(below, /hero\.ctaSecHref/)
})

test('negative self-test: an elective subject would be caught', () => {
  assert.equal(EL.hasElectives('ethics-religious'), true)
})

test('only one quick-start entry; the bottom CTA does not duplicate it', () => {
  const page = read('app/HomePageClient.tsx')
  assert.equal((page.match(/<QuickStartGrid/g) ?? []).length, 1)
  assert.doesNotMatch(page, /quick-start-label-bottom|h\.ctaBtn/)
})
