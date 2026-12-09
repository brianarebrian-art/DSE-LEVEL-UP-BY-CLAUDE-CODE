import { getActiveSubjects } from '@/data/subjects'
import { getSubjectQuestions } from '@/data/questions'
import { SITE_ORIGIN } from '@/lib/site'

type PublicQuestion = {
  id: string
  topic: string
}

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

export function getPublicQuestionSitemapEntries(): string[] {
  const urls: string[] = []

  for (const { id: subject } of getActiveSubjects()) {
    const seen = new Set<string>()
    for (const question of getSubjectQuestions(subject) as PublicQuestion[]) {
      const id = encodeSegment(question.id, 'id')
      const topic = encodeSegment(question.topic, 'topic')
      const key = `${subject}/${topic}/${id}`
      if (seen.has(key)) continue
      seen.add(key)
      urls.push(
        `${SITE_ORIGIN}/subject/${encodeSegment(subject, 'subject')}/${topic}/${id}`,
      )
    }
  }

  return urls
}

export function buildQuestionSitemapXml(urls: readonly string[] = getPublicQuestionSitemapEntries()): string {
  const body = urls
    .map((url) => `  <url>\n    <loc>${xmlEscape(url)}</loc>\n  </url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}
