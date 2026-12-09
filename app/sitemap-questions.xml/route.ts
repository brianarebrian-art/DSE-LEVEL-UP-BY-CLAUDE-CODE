import { buildQuestionSitemapXml } from '@/lib/questionSitemap'

export const revalidate = 3600
export const dynamic = 'force-static'

export async function GET(): Promise<Response> {
  return new Response(buildQuestionSitemapXml(), {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
