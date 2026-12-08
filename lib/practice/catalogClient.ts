import type { PublicMc, PublicWritten } from './publicQuestion'

export type CatalogQuestion = (PublicMc | PublicWritten) & { checkToken: string }
export type CatalogLoadResult = { ok: true; questions: CatalogQuestion[] } | { ok: false; reason: 'network' | 'empty' | 'rate_limited' }

/** No bank fallback: both MC and written use the same explicit failure contract. */
export async function loadPracticeCatalog(params: URLSearchParams, fetcher: typeof fetch = fetch): Promise<CatalogLoadResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20_000)
  try {
    const response = await fetcher(`/api/practice/catalog?${params}`, { signal: controller.signal, cache: 'no-store' })
    if (response.status === 404) return { ok: false, reason: 'empty' }
    if (response.status === 429) return { ok: false, reason: 'rate_limited' }
    if (!response.ok) return { ok: false, reason: 'network' }
    const body = await response.json() as { questions?: CatalogQuestion[] }
    if (!Array.isArray(body.questions) || body.questions.length > 25) return { ok: false, reason: 'network' }
    if (!body.questions.length) return { ok: false, reason: 'empty' }
    if (body.questions.some((q) => !q || typeof q.id !== 'string' || typeof q.checkToken !== 'string' ||
      (q.type === 'mc' && (!Array.isArray(q.optionKeys) || q.optionKeys.length !== q.options.length)))) return { ok: false, reason: 'network' }
    return { ok: true, questions: body.questions }
  } catch {
    return { ok: false, reason: 'network' }
  } finally {
    clearTimeout(timer)
  }
}
