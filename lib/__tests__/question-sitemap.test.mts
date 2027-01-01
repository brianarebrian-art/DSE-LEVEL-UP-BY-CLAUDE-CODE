import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SITE_ORIGIN } from '../../lib/site.ts'
import { publicSamplePages, PUBLIC_SAMPLE_IDS } from '../../data/public-samples/batch-1.ts'
import { GET } from '../../app/sitemap-questions.xml/route.ts'
import { buildQuestionSitemapXml, getPublicQuestionSitemapEntries } from '../../lib/questionSitemap.ts'

test('question sitemap lists only the 12 public samples, never the whole bank', () => {
  const entries = getPublicQuestionSitemapEntries()
  const expected = publicSamplePages().map(
    ({ id, subject, topic }) => `${SITE_ORIGIN}/subject/${subject}/${topic}/${id}`,
  )

  assert.equal(PUBLIC_SAMPLE_IDS.length, 12)
  assert.deepEqual(entries, expected)
  assert.equal(new Set(entries).size, entries.length)
  assert.ok(entries.every((url) => url.startsWith(`${SITE_ORIGIN}/subject/`)))
  assert.ok(entries.every((url) => !url.includes('undefined')))
  // A known non-sample bank question must not be advertised to crawlers:
  // its detail page 404s and must never render a correct answer.
  assert.ok(!entries.some((url) => url.endsWith('/math_quad_10')))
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
  assert.equal((xml.match(/<loc>/g) ?? []).length, 12)
  assert.doesNotMatch(xml, /<loc>[^<]*&[^a][^m][^p]/)

  const sample = getPublicQuestionSitemapEntries()[0]
  assert.equal(buildQuestionSitemapXml([sample]).includes(`<loc>${sample}</loc>`), true)
})
