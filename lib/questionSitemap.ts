import { publicSamplePages } from '@/data/public-samples/batch-1'
import { SITE_ORIGIN } from '@/lib/site'

function xmlEscape(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function encodeSegment(value: string, field: string): string {
  const trimmed = value.trim()
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\')) {
    throw new Error(`Cannot publish question sitemap entry with invalid ${field}: ${JSON.stringify(value)}`)
  }
  return encodeURIComponent(trimmed)
}

/**
 * Only the 12 public sample explanation pages are indexable.
 * Listing every static bank question here invited crawlers to pages that
 * rendered each question's correct answer and explanation, so the sitemap
 * must never enumerate the bank again.
 */
export function getPublicQuestionSitemapEntries(): string[] {
  return publicSamplePages().map(
    ({ id, subject, topic }) =>
      `${SITE_ORIGIN}/subject/${encodeSegment(subject, 'subject')}/${encodeSegment(topic, 'topic')}/${encodeSegment(id, 'id')}`,
  )
}

export function buildQuestionSitemapXml(urls: readonly string[] = getPublicQuestionSitemapEntries()): string {
  const body = urls
    .map((url) => `  <url>\n    <loc>${xmlEscape(url)}</loc>\n  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}
