import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getActiveSubjects } from '../../data/subjects.ts'
import { getSubjectQuestions, getSubjectQuestionsRaw } from '../../data/questions/index.ts'
import { contentStatus } from '../../data/questions/hidden-topics.ts'
import { SITE_ORIGIN } from '../../lib/site.ts'
import { GET } from '../../app/sitemap-questions.xml/route.ts'
import { buildQuestionSitemapXml, getPublicQuestionSitemapEntries } from '../../lib/questionSitemap.ts'

test('question sitemap matches the published question detail pool', () => {
  const entries = getPublicQuestionSitemapEntries()
  const publishedCount = getActiveSubjects().reduce(
    (total, subject) => total + getSubjectQuestions(subject.id).length,
    0,
  )

  assert.equal(entries.length, publishedCount)
  assert.equal(new Set(entries).size, entries.length)
  assert.ok(entries.every((url) => url.startsWith(`${SITE_ORIGIN}/subject/`)))
  assert.ok(entries.every((url) => !url.includes('undefined')))
})

test('question sitemap excludes every non-published raw record', () => {
  const entries = new Set(getPublicQuestionSitemapEntries())
  const nonPublished: string[] = []

  for (const subject of getActiveSubjects()) {
    for (const question of getSubjectQuestionsRaw(subject.id)) {
      if (contentStatus(subject.id, question) !== 'published') {
        const encoded = `${SITE_ORIGIN}/subject/${encodeURIComponent(subject.id)}/${encodeURIComponent(question.topic)}/${encodeURIComponent(question.id)}`
        nonPublished.push(encoded)
      }
    }
  }

  assert.ok(nonPublished.length > 0, 'status fixture is unexpectedly empty; this guard must exercise the boundary')
  assert.ok(nonPublished.every((url) => !entries.has(url)))
})

test('question sitemap emits parseable XML response metadata', async () => {
  const response = await GET()
  const xml = await response.text()

  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type') ?? '', /^application\/xml; charset=utf-8$/)
  assert.match(response.headers.get('cache-control') ?? '', /s-maxage=3600/)
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/)
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.match(xml, /<\/urlset>\n$/)
  assert.equal((xml.match(/<loc>/g) ?? []).length, getPublicQuestionSitemapEntries().length)
  assert.doesNotMatch(xml, /<loc>[^<]*&[^a][^m][^p]/)

  const sample = getPublicQuestionSitemapEntries()[0]
  assert.equal(buildQuestionSitemapXml([sample]).includes(`<loc>${sample}</loc>`), true)
})
