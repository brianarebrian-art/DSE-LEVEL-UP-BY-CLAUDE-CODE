// API request bodies have a size ceiling, and /api/progress stores only allow-listed keys
// (UX loop 28, 2026-09-30; hardening prompt §30, charter §16.E).
// SEC-R1-004: streaming byte ceiling — stop reading when over limit (no full buffer first).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const mod: any = await import('../api/readJson.ts')
const R = mod.default?.readJsonLimited ? mod.default : mod
const req = (body: string, headers: Record<string, string> = {}) =>
  new Request('http://x/api', { method: 'POST', body, headers })

test('reads JSON within the limit; rejects too large (by header or by actual size) and bad JSON', async () => {
  assert.deepEqual(await R.readJsonLimited(req('{"a":1}'), 100), { ok: true, value: { a: 1 } })
  const big = JSON.stringify({ a: 'x'.repeat(200) })
  assert.equal((await R.readJsonLimited(req(big), 100)).status, 413)
  assert.equal((await R.readJsonLimited(req('{}', { 'content-length': '999999' }), 100)).status, 413)
  // Multi-byte text counts in bytes, not characters.
  assert.equal((await R.readJsonLimited(req(JSON.stringify('中'.repeat(40))), 100)).status, 413)
  assert.equal((await R.readJsonLimited(req('{not json'), 100)).status, 400)
})

test('exact byte limit still accepts a valid body; one byte over rejects', async () => {
  const exact = '{"k":"ab"}' // 10 bytes
  assert.deepEqual(await R.readJsonLimited(req(exact), 10), { ok: true, value: { k: 'ab' } })
  assert.equal((await R.readJsonLimited(req(exact + ' '), 10)).status, 413)
})

test('raw body helper preserves signed bytes and enforces actual size ceiling', async () => {
  const bytes = new Uint8Array([0x7b, 0x22, 0x78, 0x22, 0x3a, 0x31, 0x7d])
  const raw = await R.readRawBodyLimited(new Request('http://x/webhook', { method: 'POST', body: bytes }), bytes.byteLength)
  assert.equal(raw.ok, true)
  if (raw.ok) assert.deepEqual(raw.value, bytes)

  const oversized = await R.readRawBodyLimited(req('x'.repeat(101)), 100)
  assert.equal(oversized.ok, false)
  if (!oversized.ok) assert.equal(oversized.status, 413)
})

test('lying Content-Length understates size — actual bytes still enforce the ceiling', async () => {
  const big = JSON.stringify({ a: 'x'.repeat(200) })
  const r = await R.readJsonLimited(req(big, { 'content-length': '10' }), 100)
  assert.equal(r.status, 413)
  assert.equal(r.error, 'body too large')
})

test('no Content-Length: oversized streamed body is rejected without reading forever', async () => {
  let pulls = 0
  const chunk = new Uint8Array(40).fill(0x61) // 40× 'a'
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      pulls++
      if (pulls > 50) {
        controller.close()
        return
      }
      controller.enqueue(chunk)
    },
  })
  // Node fetch Request with a stream body needs duplex: 'half'.
  const request = new Request('http://x/api', {
    method: 'POST',
    body: stream,
    duplex: 'half',
  } as RequestInit)
  const r = await R.readJsonLimited(request, 100)
  assert.equal(r.status, 413)
  // 100 / 40 → reject on the 3rd chunk; must not drain dozens of pulls.
  assert.ok(pulls <= 5, `expected early cancel, pulls=${pulls}`)
})

test('readJsonLimited streams chunks — does not call request.text() / request.json()', () => {
  const src = readFileSync('lib/api/readJson.ts', 'utf8')
  // Strip comments: the file header mentions the old request.json() path as history.
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  assert.match(code, /getReader\(/)
  assert.doesNotMatch(code, /request\.(text|json|arrayBuffer)\(\)/)
})

test('the limits leave room above the largest rows measured in production on 2026-09-30', () => {
  assert.ok(R.BODY_LIMIT.progress >= 30 * 29_617, 'progress: largest row 29.6 KB')
  assert.ok(R.BODY_LIMIT.small >= 100 * 308, 'settings: largest row 308 bytes')
})

function routes(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? routes(p) : f === 'route.ts' ? [p] : []
  })
}

test('no API route reads a request body without the ceiling', () => {
  for (const f of routes('app/api')) {
    const src = readFileSync(f, 'utf8')
    assert.doesNotMatch(src, /\b(req|request)\.(json|text|arrayBuffer|formData)\(\)/, f)
    if (/readJsonLimited\(/.test(src)) {
      if (/BODY_LIMIT\.(progress|small)/.test(src)) continue
      // 例外：support-ticket 要收截圖，本地 BODY_MAX 上限。必須係寫死數字式、
      // 真係傳入 readJsonLimited，而且唔大過 2 MiB，唔准用變數偷偷放大。
      const def = src.match(/const BODY_MAX = ([0-9_]+(?: \* [0-9_]+)*)/)
      assert.ok(def, `${f}: readJsonLimited 必須用 BODY_LIMIT 或寫死 BODY_MAX`)
      const bytes = def[1].split(' * ').reduce((n, x) => n * Number(x.replaceAll('_', '')), 1)
      assert.ok(bytes > 0 && bytes <= 2 * 1024 * 1024, `${f}: BODY_MAX=${bytes} 超出 2 MiB 上限`)
      assert.match(src, /readJsonLimited\([^)]*, BODY_MAX\)/, f)
    }
  }
})

test('/api/progress stores only the charter §16.E keys, from the single list', () => {
  const src = readFileSync('app/api/progress/route.ts', 'utf8')
  assert.match(src, /import \{ CLOUD_PROGRESS_KEYS \} from '@\/lib\/cloudKeys'/)
  assert.match(src, /new Set<string>\(\[\.\.\.CLOUD_PROGRESS_KEYS, 'updatedAt', 'syncedAt'\]\)/)
  assert.match(src, /progress_data: progress,/)
  assert.doesNotMatch(src, /progress_data: body\.progress/)
  const inspector = readFileSync('components/StoredDataInspector.tsx', 'utf8')
  assert.match(inspector, /export \{ CLOUD_PROGRESS_KEYS, CLOUD_SETTINGS_KEYS, CLOUD_KEYS \} from '@\/lib\/cloudKeys'/)
  assert.doesNotMatch(inspector, /export const CLOUD_PROGRESS_KEYS/, 'one list, not two')
})

test('the snapshot the browser sends has no key the server would drop', async () => {
  const sync = readFileSync('lib/sync.ts', 'utf8')
  const body = sync.slice(sync.indexOf('export function snapshotLocal'), sync.indexOf('// ── 逐課題統計嘅 CRDT'))
  const sent = [...body.matchAll(/(?:^\s*|\{ )(dse_[a-z_]+|updatedAt|syncedAt):/gm)].map((m) => m[1])
  const { CLOUD_PROGRESS_KEYS } = await import('../cloudKeys.ts')
  const allowed = new Set<string>([...CLOUD_PROGRESS_KEYS, 'updatedAt', 'syncedAt'])
  assert.ok(sent.length >= 8, `found ${sent.join(',')}`)
  for (const k of sent) assert.ok(allowed.has(k), k)
})

// Refinement loop 2 (2026-09-30; prompt §37): the check above only knows the names
// `req` and `request`. Read each handler's own parameter name so a route written as
// POST(r) cannot bypass the ceiling either.
test('no handler reads its body directly, whatever the parameter is called', () => {
  const bypass: string[] = []
  for (const f of routes('app/api')) {
    const src = readFileSync(f, 'utf8')
    for (const m of src.matchAll(/export\s+async\s+function\s+(?:POST|PUT|PATCH|DELETE)\s*\(\s*(\w+)/g)) {
      const name = m[1]
      if (new RegExp(`\\b${name}\\.(json|text|arrayBuffer|formData|blob)\\(\\)`).test(src)) bypass.push(`${f} (${name})`)
      // Allow passing the Request into readJsonLimited; ban direct body consumption in routes.
      if (new RegExp(`\\b${name}\\.body\\b`).test(src)) bypass.push(`${f} (${name}.body)`)
    }
  }
  assert.deepEqual(bypass, [])
})
