/**
 * Local file store for the preview questionnaire.
 * Refuses production and any Vercel process. Does not import Supabase.
 * The directory is gitignored (.data/preview-research) unless tests pass another path.
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { isPreviewResearchHidden, type PreviewResearchEnv } from '@/lib/preview-research/gate'
import {
  sanitizeStored,
  type ParsedSubmission,
  type StoredPreviewResponse,
} from '@/lib/preview-research/parse'

export const MAX_RESPONSES = 200
const MAX_FILE_BYTES = 512 * 1024
const FILE_NAME = 'responses.json'

export type StoreAvailability =
  | { state: 'hidden' }
  | { state: 'unprovisioned' }
  | { state: 'ready'; dir: string }

let writeChain: Promise<unknown> = Promise.resolve()

function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeChain.then(fn, fn)
  writeChain = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

export function previewStoreAvailability(
  env: PreviewResearchEnv,
  hostHeader?: string | null,
): StoreAvailability {
  if (isPreviewResearchHidden(env, hostHeader)) return { state: 'hidden' }
  // Vercel preview and production share the student database. Do not invent a cloud fallback.
  if (env.VERCEL === '1') return { state: 'unprovisioned' }
  const custom = env.PREVIEW_RESEARCH_STORE_DIR?.trim()
  const dir = custom || join(process.cwd(), '.data', 'preview-research')
  if (!dir || dir.includes('\0')) return { state: 'unprovisioned' }
  return { state: 'ready', dir }
}

async function readRows(dir: string): Promise<{ rows: StoredPreviewResponse[]; dirty: boolean }> {
  let raw: string
  try {
    raw = await readFile(join(dir, FILE_NAME), 'utf8')
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOENT') return { rows: [], dirty: false }
    throw error
  }
  if (Buffer.byteLength(raw) > MAX_FILE_BYTES) {
    throw new Error('preview_store_too_large')
  }
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Error('preview_store_unreadable')
  }
  if (!data || typeof data !== 'object' || !Array.isArray((data as { responses?: unknown }).responses)) {
    throw new Error('preview_store_unreadable')
  }
  const rows: StoredPreviewResponse[] = []
  let dirty = false
  for (const item of (data as { responses: unknown[] }).responses) {
    const clean = sanitizeStored(item)
    if (!clean) {
      dirty = true
      continue
    }
    if (JSON.stringify(clean) !== JSON.stringify(item)) dirty = true
    rows.push(clean)
  }
  return { rows, dirty }
}

async function writeRows(dir: string, rows: StoredPreviewResponse[]): Promise<void> {
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const body = JSON.stringify({ version: 1, responses: rows })
  if (Buffer.byteLength(body) > MAX_FILE_BYTES) throw new Error('preview_store_too_large')
  const tmp = join(dir, `.${FILE_NAME}.${process.pid}.tmp`)
  await writeFile(tmp, body, { mode: 0o600 })
  await rename(tmp, join(dir, FILE_NAME))
}

export async function listPreviewResponses(dir: string): Promise<StoredPreviewResponse[]> {
  return locked(async () => {
    const { rows, dirty } = await readRows(dir)
    if (dirty) await writeRows(dir, rows)
    return rows.sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))
  })
}

export async function appendPreviewResponse(
  dir: string,
  submission: ParsedSubmission,
  now: string,
  id: string = randomUUID(),
): Promise<StoredPreviewResponse> {
  return locked(async () => {
    const { rows } = await readRows(dir)
    if (rows.length >= MAX_RESPONSES) throw new Error('preview_store_full')
    const row: StoredPreviewResponse = { ...submission, id, submittedAt: now }
    rows.push(row)
    await writeRows(dir, rows)
    return row
  })
}

export async function deletePreviewResponse(dir: string, id: string): Promise<boolean> {
  return locked(async () => {
    const { rows } = await readRows(dir)
    const next = rows.filter((row) => row.id !== id)
    if (next.length === rows.length) return false
    await writeRows(dir, next)
    return true
  })
}
