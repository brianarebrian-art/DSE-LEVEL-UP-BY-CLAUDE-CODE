import { heroSection } from './helpers/home-source.mts'
// Student-facing subject copy and homepage claims (2026-09-29).
//
// 1. Subject descriptions are shown on /subjects, on each subject page, and in search
//    results. Internal planning notes had leaked into them: a Visual Arts or Music
//    student read 「冷門科目、後期補上」 about their own subject.
// 2. The homepage stat wall showed 「10 年 · 年份分析（2014–2023）」 and
//    「25 個核心思維框架」, neither of which the question bank supports (charter §8).
// 3. Search descriptions promise 「每題附解析」, so every live question must have one.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

const subjectsMod = await import('../../data/subjects.ts')
const S = (subjectsMod as { default?: typeof subjectsMod }).default ?? subjectsMod
const questionsMod = await import('../../data/questions/index.ts')
const Q = (questionsMod as { default?: typeof questionsMod }).default ?? questionsMod

const INTERNAL_NOTES =
  /冷門|後期補上|小眾|忠實用戶|最易改寫|自動批改|需大量內容改寫|較熱門|熱門選修|高需求|最多考生|added later|smaller subject|niche|loyal users|easiest to rewrite|auto-marked|content rewriting|popular elective|high demand|largest entry/i

test('subject descriptions carry no internal planning notes', () => {
  for (const s of S.subjects) {
    assert.doesNotMatch(s.description, INTERNAL_NOTES, `${s.id} description`)
    assert.doesNotMatch(s.descriptionEn, INTERNAL_NOTES, `${s.id} descriptionEn`)
    assert.ok(s.description.trim() && s.descriptionEn.trim(), `${s.id} has both descriptions`)
  }
})

test('the maths description no longer claims 10 years and 12 frameworks', () => {
  const math = S.getSubject('math')!
  assert.doesNotMatch(math.description, /10 年|12 個/)
  assert.doesNotMatch(math.descriptionEn, /10 years|12 core/)
})

test('subject pages use the fuller search description', async () => {
  const math = S.getSubject('math')!
  const d = S.subjectMetaDescription(math)
  assert.ok(d.startsWith(math.name), 'starts with the subject name')
  assert.ok(d.includes(math.description), 'keeps the topic list')
  const routeMod = await import('../../app/subjects/seoCopy.ts')
  const route = typeof routeMod.subjectPageMetadata === 'function'
    ? routeMod
    : (routeMod as unknown as { default?: typeof routeMod }).default ?? routeMod
  const descriptions = new Set<string>()
  const titles = new Set<string>()
  for (const subject of S.getActiveSubjects()) {
    // generateMetadata 讀伺服器語言（cookies），request scope 之外驗純函數中英兩版。
    const metadata = route.subjectPageMetadata(subject, 'zh')
    const description = metadata.description
    assert.ok(typeof description === 'string', `${subject.id}: description is present`)
    const length = Array.from(description).length
    if (subject.id === 'ethics-religious') {
      // 創辦人 2026-12-12 確認嘅指定頁 override：短描述對準查詢詞，
      // 明示 2027 考卷無選擇題，豁免無數字規則；長度照 65–80 字。
      assert.equal(String(metadata.title), 'HKDSE 倫理與宗教科目練習 | 按課題練習 | DSE Level Up')
      assert.equal(description, 'HKDSE 倫理與宗教科目練習：按課題做書寫題，並以選擇題溫習概念。2027 年此科考卷沒有選擇題，題目並非考評局官方試題，只供溫習參考。')
    } else {
      assert.ok(length >= 65 && length <= 80, `${subject.id}: 65–80 code points`)
      assert.doesNotMatch(description.replace(subject.name, ''), /\d/, `${subject.id}: cached metadata must not promise a stale question count`)
      assert.ok(description.startsWith('HKDSE '), `${subject.id}: HKDSE keyword first, no stale count`)
    }
    assert.ok(description.includes(subject.name), `${subject.id}: correct subject name`)
    assert.doesNotMatch(description, INTERNAL_NOTES, `${subject.id}: no internal planning claims`)
    assert.equal(String(metadata.alternates?.canonical), `https://www.dselevelup.com/subjects/${subject.id}`)
    assert.ok(!descriptions.has(description), `${subject.id}: description is unique`)
    assert.ok(!titles.has(String(metadata.title)), `${subject.id}: title is unique`)
    descriptions.add(description)
    titles.add(String(metadata.title))
  }
})

test('every live question has an explanation, as the search description says', () => {
  for (const s of S.getActiveSubjects()) {
    const missing = Q.getSubjectQuestions(s.id).filter((q) => !String(q.explanation ?? '').trim())
    assert.equal(missing.length, 0, `${s.id}: ${missing.slice(0, 5).map((q) => q.id).join(', ')}`)
  }
})

test('subject page metadata has an English version for every subject', async () => {
  const routeMod = await import('../../app/subjects/seoCopy.ts')
  const route = typeof routeMod.subjectPageMetadata === 'function'
    ? routeMod
    : (routeMod as unknown as { default?: typeof routeMod }).default ?? routeMod
  const descriptions = new Set<string>()
  const titles = new Set<string>()
  for (const subject of S.getActiveSubjects()) {
    const metadata = route.subjectPageMetadata(subject, 'en')
    const description = metadata.description
    assert.ok(typeof description === 'string', `${subject.id}: English description is present`)
    const length = Array.from(description).length
    assert.ok(length >= 140 && length <= 160, `${subject.id}: English description 140-160 code points, got ${length}`)
    assert.ok(description.includes(subject.nameEn), `${subject.id}: English description names the subject`)
    assert.doesNotMatch(description, /[\u3400-\u9fff]/, `${subject.id}: English description has no Chinese`)
    assert.doesNotMatch(String(metadata.title), /[\u3400-\u9fff]/, `${subject.id}: English title has no Chinese`)
    assert.ok(String(metadata.title).includes('DSE Level Up'), `${subject.id}: English title branded`)
    assert.doesNotMatch(description, INTERNAL_NOTES, `${subject.id}: no internal planning claims`)
    assert.equal(String(metadata.alternates?.canonical), `https://www.dselevelup.com/subjects/${subject.id}`)
    assert.ok(!descriptions.has(description), `${subject.id}: English description is unique`)
    assert.ok(!titles.has(String(metadata.title)), `${subject.id}: English title is unique`)
    descriptions.add(description)
    titles.add(String(metadata.title))
  }
})

test('the homepage stat wall has no unsupported numbers', () => {
  const page = read('app/HomePageClient.tsx')
  const dict = read('lib/dictionary.ts')
  assert.match(page, /const counts = useLiveBankCounts\(\)/)
  assert.doesNotMatch(page, /TOTAL_QUESTIONS|const statNums/)
  assert.doesNotMatch(dict, /label: '年份分析|label: '核心思維框架'|Years analysed|Core thinking frameworks/)
  assert.doesNotMatch(dict, /trust2: '✓ 涵蓋全部 DSE 科目'|trust2: '✓ Every DSE subject'/)
})

test('the homepage hero does not wait for JavaScript to become visible', () => {
  const page = read('app/HomePageClient.tsx')
  const hero = heroSection(page)
  assert.ok(hero.length > 0, 'hero section found')
  // Comments mention the old class by name; only real className strings count.
  assert.doesNotMatch(hero.replace(/\{\/\*[\s\S]*?\*\/\}/g, ''), /className="[^"]*animate-on-scroll/)
  assert.match(hero, /hero-rise/)
  assert.match(read('app/globals.css'), /@keyframes hero-rise/)
  // The primary call to action comes before the alumni line and trust chips.
  assert.ok(page.indexOf('hero.ctaStartHref') < page.indexOf('h.trust1'), 'CTA before trust chips')
  assert.doesNotMatch(hero, /h\.trust1/)
  // Size the mascot through its wrapper: an unlayered `img { height: auto }` in
  // globals.css overrides any Tailwind height class on the image itself.
  assert.doesNotMatch(hero, /<Mascot[^>]*className="[^"]*\bh-\[/)
})

// ── 2026-09-29 second pass: points from an external audit that checked out ──

test('the subject quick-start card counts only the multiple-choice questions it starts', () => {
  const view = read('app/subjects/[subject]/SubjectDetailView.tsx')
  assert.match(view, /\{typeCounts\.mc\.toLocaleString\(\)\}\{sd\.quickDescA\}/)
  assert.match(view, /Math\.min\(SESSION_SIZE, typeCounts\.mc\)/)
})

test('no page claims to cover every DSE subject', () => {
  // The 25 subjects are HKDSE Category A subjects (M1 and M2 counted separately);
  // Combined Science and the Category B and C subjects are not covered.
  const strip = (s: string) => s.replace(/^\s*\/\/.*$/gm, '')
  for (const f of ['lib/dictionary.ts', 'app/layout.tsx']) {
    assert.doesNotMatch(strip(read(f)), /涵蓋全部 (HK)?DSE 科目|Covering every HKDSE subject|cover every HKDSE subject/, f)
  }
})

test('the About page does not describe the removed reflection lock', () => {
  // The lock and its follow-up question were removed on 2026-09-09 (charter §7.2).
  // If they come back, restore the wording and delete this test.
  const about = read('app/about/AboutClient.tsx').replace(/^\s*\/\/.*$/gm, '')
  assert.doesNotMatch(about, /介面會鎖死|反思追問|the screen locks|reflection check/)
})
