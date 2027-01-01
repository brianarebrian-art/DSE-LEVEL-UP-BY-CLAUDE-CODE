import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { describe, it } from 'node:test'

const { SUBJECT_TOPICS } = await import('../../data/questions/summary.generated.ts')
const { getStudyNote, studyNoteCoverage } = await import('../notes/studyNotes.ts')
const { practiceTopicPath, practiceTopicUrl } = await import('../notes/practiceLink.ts')

describe('study notes coverage', () => {
  it('every subject topic has a study note', async () => {
    for (const subjectId of Object.keys(SUBJECT_TOPICS)) {
      const { total, covered, missing } = await studyNoteCoverage(subjectId)
      assert.equal(
        covered,
        total,
        `${subjectId}: missing ${missing.join(', ') || '(none)'}`,
      )
    }
  })

  it('math quadratic override is richer than empty stub', async () => {
    const note = await getStudyNote('math', 'quadratic_equations')
    assert.ok(note)
    assert.equal(note.source, 'override')
    assert.ok(note.mustKnowZh.length >= 3)
    assert.ok(note.explainerSrc?.includes('math-quadratic'))
  })
})

describe('practice link for note QR', () => {
  it('builds practice path and absolute URL without PII', () => {
    assert.equal(
      practiceTopicPath('math', 'quadratic_equations'),
      '/practice?subject=math&topic=quadratic_equations',
    )
    assert.equal(
      practiceTopicUrl('math', 'quadratic_equations'),
      'https://www.dselevelup.com/practice?subject=math&topic=quadratic_equations',
    )
  })
})

describe('QR print card contrast', () => {
  it('keeps dark caption ink on its fixed white surface in either theme', () => {
    const source = readFileSync('app/notes/[subject]/NotesSubjectClient.tsx', 'utf8')
    const footer = source.slice(source.indexOf('<footer'), source.indexOf('</footer>'))
    assert.match(footer, /bg-white/)
    assert.match(footer, /mt-3 text-xs text-neutral-700/)
    assert.doesNotMatch(footer, /text-ink-muted|text-neutral-500/)
  })
})

describe('topic notes structured data', () => {
  it('every generated topic has a complete description, canonical URL and TechArticle headline', () => {
    const result = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { registerHooks } from 'node:module';
      registerHooks({ load(url, context, nextLoad) {
        if (url.endsWith('.css')) return { format: 'commonjs', source: '', shortCircuit: true };
        return nextLoad(url, context);
      }});
      globalThis.React = (await import('react')).default;
      const imported = await import('./app/notes/[subject]/[topic]/page.tsx');
      const route = imported.default?.default ? imported.default : imported;
      const page = route.default;
      // 可見 h1 喺 client 組件 NotesTopicDetailClient 入面（有 hooks，唔可以
      // 直接 call）。改為喺 element tree 搵帶 note props 嘅組件節點：headline
      // 必須由同一份 note 標題砌出嚟，同可見 h1 同源，唔可以另抄一份。
      function findNote(node) {
        if (!node || typeof node !== 'object') return null;
        if (node.props?.note?.titleZh && node.props?.note?.titleEn) return node.props.note;
        for (const child of [node.props?.children].flat()) {
          const found = findNote(child);
          if (found) return found;
        }
        return null;
      }
      for (const params of await route.generateStaticParams()) {
        const metadata = await route.generateMetadata({ params: Promise.resolve(params) });
        const descriptionLength = Array.from(metadata.description).length;
        assert.ok(descriptionLength >= 65 && descriptionLength <= 80, params.subject + '/' + params.topic + ': description length ' + descriptionLength);
        assert.equal(metadata.alternates.canonical, 'https://www.dselevelup.com/notes/' + params.subject + '/' + params.topic);
        const element = await page({ params: Promise.resolve(params) });
        const graph = element.props.children[0].props.data['@graph'];
        const article = graph.find((item) => item['@type'] === 'TechArticle');
        assert.ok(article, params.subject + '/' + params.topic + ': TechArticle required');
        const note = findNote(element);
        assert.ok(note, params.subject + '/' + params.topic + ': note props required');
        // headline 同 SSR 可見 H1 同源：跟內容語言，英文／英語文學用英文，
        // 其餘用中文，唔再中英並列（2026-12-22 SEO smoke 修復）。
        const englishContent = params.subject === 'english' || params.subject === 'english-literature';
        assert.equal(article.headline, englishContent
          ? note.titleEn + ' revision notes'
          : note.titleZh + '自學筆記');
        assert.equal(article.url, 'https://www.dselevelup.com/notes/' + params.subject + '/' + params.topic);
      }
    `], { env: { ...process.env, NODE_ENV: 'test' }, encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    const client = readFileSync('app/notes/[subject]/[topic]/NotesTopicDetailClient.tsx', 'utf8')
    assert.match(client, /<h1[^>]*>\s*\{title\}/)
    assert.match(client, /sr-only">\{noteTitleSuffix\(contentLang\)\}/)
  })
})
