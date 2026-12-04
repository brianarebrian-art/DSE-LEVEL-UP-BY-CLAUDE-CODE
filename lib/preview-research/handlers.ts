/**
 * HTTP decisions for the preview questionnaire.
 * Staff review uses the founder gate supplied by the route. This module does not
 * read a session itself, and it never calls Supabase.
 */

import { isPreviewResponseId, parsePreviewSubmission, type StoredPreviewResponse } from '@/lib/preview-research/parse'
import { previewStoreAvailability, appendPreviewResponse, deletePreviewResponse, listPreviewResponses } from '@/lib/preview-research/store'
import type { PreviewResearchEnv } from '@/lib/preview-research/gate'

export interface HandlerResult {
  status: number
  body: Record<string, unknown>
}

function hiddenOrStore(
  env: PreviewResearchEnv,
  host: string | null,
): { status: number; body: Record<string, unknown> } | { dir: string } {
  const availability = previewStoreAvailability(env, host)
  if (availability.state === 'hidden') return { status: 404, body: { error: 'not_found' } }
  if (availability.state === 'unprovisioned') return { status: 503, body: { error: 'storage_not_provisioned' } }
  return { dir: availability.dir }
}

function storeFailure(error: unknown): HandlerResult {
  const message = error instanceof Error ? error.message : ''
  if (message === 'preview_store_full') return { status: 409, body: { error: 'store_full' } }
  if (message === 'preview_store_unreadable' || message === 'preview_store_too_large') {
    return { status: 500, body: { error: 'store_unreadable' } }
  }
  return { status: 500, body: { error: 'internal' } }
}

export async function submitPreviewResponse(input: {
  env: PreviewResearchEnv
  host: string | null
  body: unknown
  now?: string
}): Promise<HandlerResult> {
  const place = hiddenOrStore(input.env, input.host)
  if ('status' in place) return place
  const parsed = parsePreviewSubmission(input.body)
  if (!parsed.ok) return { status: 400, body: { error: parsed.error } }
  try {
    await appendPreviewResponse(place.dir, parsed.value, input.now ?? new Date().toISOString())
    return { status: 200, body: { ok: true } }
  } catch (error) {
    return storeFailure(error)
  }
}

export async function listPreviewResponseHttp(input: {
  env: PreviewResearchEnv
  host: string | null
  staff: boolean
}): Promise<HandlerResult> {
  const place = hiddenOrStore(input.env, input.host)
  if ('status' in place) return place
  if (!input.staff) return { status: 403, body: { error: 'forbidden' } }
  try {
    const responses: StoredPreviewResponse[] = await listPreviewResponses(place.dir)
    return { status: 200, body: { ok: true, storage: 'file', responses } }
  } catch (error) {
    return storeFailure(error)
  }
}

export async function deletePreviewResponseHttp(input: {
  env: PreviewResearchEnv
  host: string | null
  staff: boolean
  id: string
}): Promise<HandlerResult> {
  const place = hiddenOrStore(input.env, input.host)
  if ('status' in place) return place
  if (!input.staff) return { status: 403, body: { error: 'forbidden' } }
  if (!isPreviewResponseId(input.id)) return { status: 404, body: { error: 'not_found' } }
  try {
    const removed = await deletePreviewResponse(place.dir, input.id)
    if (!removed) return { status: 404, body: { error: 'not_found' } }
    return { status: 200, body: { ok: true } }
  } catch (error) {
    return storeFailure(error)
  }
}
