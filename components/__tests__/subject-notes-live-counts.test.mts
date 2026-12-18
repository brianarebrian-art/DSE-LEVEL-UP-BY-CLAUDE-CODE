import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { aggregateTopicCounts } from '../../lib/counts/model.ts'
import { subjectInventory, topicInventory, inventoryTopics, livePracticePath } from '../../app/subjects/liveInventory.ts'
import { subjectDescription, notesDescription } from '../../app/subjects/seoCopy.ts'
import { subjects } from '../../data/subjects.ts'

const labels = [{ id: 'algebra', zh: '代數', en: 'Algebra', framework: '概念' }]
const bank = aggregateTopicCounts([['math', 'algebra', 3, 3, 0, 0, 3, 0, 0], ['math', 'essay', 2, 0, 0, 2, 0, 0, 2]])

test('unknown counts remain unknown; absent subject/topic becomes zero only after successful read', () => {
  assert.equal(subjectInventory(null, 'math'), null)
  assert.equal(topicInventory(null, 'math', 'algebra'), null)
  assert.equal(inventoryTopics(labels, null, 'math'), null)
  assert.equal(subjectInventory(bank, 'physics')?.total, 0)
  assert.equal(topicInventory(bank, 'math', 'missing')?.total, 0)
})

test('inventory updates, new IDs, MC and written-only topics all follow the snapshot', () => {
  const topics = inventoryTopics(labels, bank, 'math')!
  assert.equal(topics.find((t) => t.id === 'algebra')?.mcCount, 3)
  assert.equal(topics.find((t) => t.id === 'essay')?.writtenCount, 2)
  assert.equal(livePracticePath('math', 'essay', bank), '/practice?subject=math&topic=essay&mode=long')
  assert.equal(livePracticePath('math', 'algebra', bank), '/practice?subject=math&topic=algebra')
  const changed = aggregateTopicCounts([['math', 'algebra', 1, 1, 0, 0, 0, 1, 0]])
  assert.equal(inventoryTopics(labels, changed, 'math')![0].count, 1)
  assert.equal(topicInventory(changed, 'math', 'essay')?.total, 0)
  assert.equal(livePracticePath('math', null, aggregateTopicCounts([['math', 'essay', 4, 0, 4, 0, 4, 0, 0]])), '/practice?subject=math&mode=long')
})

test('permanent SEO shells are count-free and preserve complete subject-specific descriptions', () => {
  for (const subject of subjects) {
    for (const description of [subjectDescription(subject.name), notesDescription(subject.name)]) {
      assert.ok(description.includes(subject.name))
      assert.doesNotMatch(description.replace(subject.name, ''), /\d/)
      assert.ok(Array.from(description).length >= 65 && Array.from(description).length <= 80, description)
      assert.ok(description.endsWith('。'))
    }
  }
  for (const path of ['app/subjects/page.tsx', 'app/subjects/[subject]/page.tsx', 'app/notes/[subject]/page.tsx']) {
    const source = readFileSync(path, 'utf8').replace(/^\s*\/\/.*$/gm, '')
    assert.doesNotMatch(source, /SUBJECT_SUMMARY|TOTAL_QUESTIONS|getSubjectQuestions|readLiveBankCounts|\.count\}/)
  }
})

test('notes preserve independent content availability and reject false empty on errors', () => {
  const source = readFileSync('app/notes/[subject]/NotesSubjectClient.tsx', 'utf8')
  assert.match(source, /setNoteState\('error'\)/)
  assert.match(source, /studyState === 'error'/)
  assert.match(source, /selectedInventory\.total/)
  assert.match(source, /selectedInventory\.easy/)
  assert.doesNotMatch(source, /note\.total|note\.difficulty|SUBJECT_SUMMARY|SUBJECT_TOPICS/)
  assert.match(source, /canPractice && <Link/)
  const overview = readFileSync('app/notes/NotesOverview.tsx', 'utf8')
  assert.match(overview, /hasNoteCatalog/)
  assert.match(overview, /getSubjectStudyNotes/)
  assert.doesNotMatch(overview, /SUBJECT_SUMMARY/)
  assert.doesNotMatch(readFileSync('app/cantonese/page.tsx', 'utf8'), /getSubjectTopics|notFound\(/)
})

test('subject cards and detail render changing live counts, capped starts, and honest unknown states', () => {
  const result = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { registerHooks } from 'node:module';
    registerHooks({ load(url, context, nextLoad) {
      if (url.endsWith('.css')) return {format:'commonjs', source:'', shortCircuit:true};
      if (url.endsWith('/lib/counts/useLiveBankCounts.ts')) return {format:'commonjs', source:'module.exports = { useLiveBankCounts: () => globalThis.__bank ?? null }', shortCircuit:true};
      return nextLoad(url, context);
    }});
    const Module = (await import('node:module')).default;
    const originalLoad = Module._load;
    Module._load = function(request, ...args) {
      if (request.includes('counts/useLiveBankCounts')) return {useLiveBankCounts: () => globalThis.__bank ?? null};
      return originalLoad.call(this, request, ...args);
    };
    globalThis.React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const pick = (m) => m.default?.default ? m.default : m;
    const Subjects = pick(await import('./app/subjects/SubjectsView.tsx')).default;
    const Detail = pick(await import('./app/subjects/[subject]/SubjectDetailView.tsx')).default;
    const { LanguageProvider } = pick(await import('./lib/i18n.tsx'));
    const { getSubject } = pick(await import('./data/subjects.ts'));
    const { aggregateTopicCounts } = pick(await import('./lib/counts/model.ts'));
    const render = (View, props = {}) => renderToStaticMarkup(React.createElement(LanguageProvider, null, React.createElement(View, props)));
    globalThis.__bank = null;
    const unknown = render(Subjects);
    assert.match(unknown, /查看科目/);
    assert.doesNotMatch(unknown, /開始 \d+ 題/);
    assert.doesNotMatch(unknown, /開始 10 題|開始 0 題/);
    const unknownDetail = render(Detail, {meta:getSubject('math'),topicLabels:[]});
    assert.match(unknownDetail, /正在載入題數…/);
    assert.doesNotMatch(unknownDetail, /暫時未有長題目/);
    globalThis.__bank = aggregateTopicCounts([['math','fresh',3,3,0,0,3,0,0],['math','essay',2,0,0,2,0,0,2]]);
    const known = render(Subjects);
    assert.match(known, /開始 3 題/);
    const detail = render(Detail, {meta:getSubject('math'),topicLabels:[]});
    assert.match(detail, /5 題/);
    assert.match(detail, /topic=essay&amp;mode=long/);
    assert.match(detail, /topic=fresh/);
    globalThis.__bank = aggregateTopicCounts([['math','fresh',1,1,0,0,0,1,0]]);
    assert.match(render(Subjects), /開始 1 題/);
    globalThis.__bank = aggregateTopicCounts([]);
    assert.match(render(Subjects), /暫未有已公開題目/);
    assert.doesNotMatch(render(Subjects), /開始 0 題/);
  `], { encoding: 'utf8', env: { ...process.env, NODE_ENV: 'test' } })
  assert.equal(result.status, 0, result.stderr)
})
