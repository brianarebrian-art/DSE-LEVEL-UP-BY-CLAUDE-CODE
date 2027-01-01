import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CONSENT_POINTS, CONSENT_VERSION, COPY, PREVIEW_SURVEY_ID, QUESTIONS } from '../preview-research/instrument.ts'
import { SITE_HOST } from '../site.ts'
import { isPreviewResearchHidden, previewResearchPublicHost } from '../preview-research/gate.ts'
import { parsePreviewSubmission } from '../preview-research/parse.ts'
import { appendPreviewResponse, listPreviewResponses, MAX_RESPONSES } from '../preview-research/store.ts'
import { deletePreviewResponseHttp, listPreviewResponseHttp, submitPreviewResponse } from '../preview-research/handlers.ts'
import { apiRouteClass } from '../rateLimit.ts'

const read = (path: string) => readFileSync(path, 'utf8')

function validBody(extra: Record<string, unknown> = {}) {
  return {
    surveyId: PREVIEW_SURVEY_ID,
    consent: true,
    consentVersion: CONSENT_VERSION,
    locale: 'zh',
    answers: {
      entry: 'home',
      label: 3,
      returnTask: 'done',
      again: 'unsure',
      note: '流程清楚',
    },
    ...extra,
  }
}

async function tempDir() {
  return mkdtemp(join(tmpdir(), 'preview-research-'))
}

test('production and official hosts hide the preview questionnaire', () => {
  assert.equal(isPreviewResearchHidden({ VERCEL_ENV: 'production', NODE_ENV: 'production' }, 'localhost'), true)
  assert.equal(isPreviewResearchHidden({ NODE_ENV: 'production' }, 'localhost'), true)
  assert.equal(isPreviewResearchHidden({ VERCEL_ENV: 'preview', NODE_ENV: 'production' }, 'www.dselevelup.com'), true)
  assert.equal(isPreviewResearchHidden({ VERCEL_ENV: 'preview', NODE_ENV: 'production' }, 'dselevelup.com'), true)
  assert.equal(isPreviewResearchHidden({ NODE_ENV: 'development' }, 'preview.dselevelup.com'), true)
  assert.equal(isPreviewResearchHidden({ VERCEL_ENV: 'preview', NODE_ENV: 'production' }, 'branch.vercel.app'), false)
  assert.equal(isPreviewResearchHidden({ NODE_ENV: 'development' }, 'localhost:3001'), false)
  assert.equal(
    isPreviewResearchHidden({ NODE_ENV: 'development' }, previewResearchPublicHost('127.0.0.1:3001', SITE_HOST)),
    true,
  )
  assert.equal(previewResearchPublicHost('localhost:3001', 'branch.vercel.app'), 'localhost:3001')
  assert.equal(previewResearchPublicHost('127.0.0.1:3001', SITE_HOST), SITE_HOST)
})

test('parser keeps the fixed answers and drops identity', () => {
  const parsed = parsePreviewSubmission({
    ...validBody(),
    email: 'person@example.com',
    school: 'example-school',
    name: 'example',
    answers: {
      entry: 'catalog',
      label: 4,
      returnTask: 'partial',
      again: 'yes',
      note: 'write person@example.com or 我叫測試',
      userId: 'abc',
    },
  })
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return
  assert.equal(parsed.value.answers.entry, 'catalog')
  assert.equal(parsed.value.noteRedacted, true)
  assert.equal(parsed.value.answers.note?.includes('@'), false)
  assert.equal(parsed.value.answers.note?.includes('我叫'), false)
  assert.equal(JSON.stringify(parsed.value).includes('person@example.com'), false)
  assert.equal(JSON.stringify(parsed.value).includes('example-school'), false)
})

test('extra spaces are not reported as removed personal data', () => {
  const spaced = validBody()
  ;(spaced.answers as { note: string }).note = '流程  清楚'
  const parsed = parsePreviewSubmission(spaced)
  assert.equal(parsed.ok, true)
  if (!parsed.ok) return
  assert.equal(parsed.value.noteRedacted, false)
  assert.equal(parsed.value.answers.note, '流程 清楚')
})

test('parser rejects a missing boundary, a bad score, and a long note', () => {
  assert.equal(parsePreviewSubmission({ ...validBody(), consent: false }).ok, false)
  assert.equal(parsePreviewSubmission({ ...validBody(), consentVersion: 'old' }).ok, false)
  const badScore = validBody()
  ;(badScore.answers as { label: unknown }).label = 6
  assert.equal(parsePreviewSubmission(badScore).ok, false)
  const long = validBody()
  ;(long.answers as { note: string }).note = '字'.repeat(401)
  const tooLong = parsePreviewSubmission(long)
  assert.equal(tooLong.ok, false)
  if (!tooLong.ok) assert.equal(tooLong.error, 'too_long')
})

test('local preview stores a response and staff review can delete it', async () => {
  const dir = await tempDir()
  const env = { NODE_ENV: 'development', PREVIEW_RESEARCH_STORE_DIR: dir }
  try {
    const hidden = await submitPreviewResponse({
      env: { VERCEL_ENV: 'production' },
      host: 'localhost',
      body: validBody(),
    })
    assert.equal(hidden.status, 404)
    assert.equal(existsSync(join(dir, 'responses.json')), false)

    const official = await submitPreviewResponse({
      env,
      host: 'www.dselevelup.com',
      body: validBody(),
    })
    assert.equal(official.status, 404)

    const hosted = await submitPreviewResponse({
      env: { ...env, VERCEL: '1', VERCEL_ENV: 'preview', NODE_ENV: 'production' },
      host: 'branch.vercel.app',
      body: validBody(),
    })
    assert.equal(hosted.status, 503)
    assert.equal(hosted.body.error, 'storage_not_provisioned')
    assert.equal(existsSync(join(dir, 'responses.json')), false)

    const saved = await submitPreviewResponse({ env, host: 'localhost:3001', body: validBody({ email: 'person@example.com' }) })
    assert.equal(saved.status, 200)
    assert.deepEqual(saved.body, { ok: true })
    const raw = await readFile(join(dir, 'responses.json'), 'utf8')
    assert.equal(raw.includes('person@example.com'), false)
    assert.equal(raw.includes('user_id'), false)
    assert.equal(raw.includes('@'), false)

    const guest = await listPreviewResponseHttp({ env, host: 'localhost', staff: false })
    assert.equal(guest.status, 403)
    assert.equal(guest.body.responses, undefined)

    const staff = await listPreviewResponseHttp({ env, host: 'localhost', staff: true })
    assert.equal(staff.status, 200)
    const responses = staff.body.responses as { id: string; answers: { note?: string } }[]
    assert.equal(responses.length, 1)
    assert.equal(responses[0].answers.note, '流程清楚')

    const removed = await deletePreviewResponseHttp({ env, host: 'localhost', staff: true, id: responses[0].id })
    assert.equal(removed.status, 200)
    const after = await listPreviewResponses(dir)
    assert.equal(after.length, 0)

    const stranger = await deletePreviewResponseHttp({ env, host: 'localhost', staff: false, id: responses[0].id })
    assert.equal(stranger.status, 403)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a full or unreadable preview file does not write to another store', async () => {
  const dir = await tempDir()
  const env = { NODE_ENV: 'development', PREVIEW_RESEARCH_STORE_DIR: dir }
  try {
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'responses.json'), '{', 'utf8')
    const broken = await listPreviewResponseHttp({ env, host: 'localhost', staff: true })
    assert.equal(broken.status, 500)

    await writeFile(join(dir, 'responses.json'), JSON.stringify({ version: 1, responses: [] }), 'utf8')
    for (let i = 0; i < MAX_RESPONSES; i += 1) {
      await appendPreviewResponse(dir, {
        surveyId: PREVIEW_SURVEY_ID,
        consentVersion: CONSENT_VERSION,
        locale: 'zh',
        noteRedacted: false,
        answers: { entry: 'home', label: 1, returnTask: 'unable', again: 'no' },
      }, new Date(Date.UTC(2026, 11, 4, 0, 0, i)).toISOString())
    }
    const full = await submitPreviewResponse({ env, host: 'localhost', body: validBody() })
    assert.equal(full.status, 409)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('the preview stays off student navigation and off the live database', () => {
  for (const file of [
    'components/Navbar.tsx',
    'components/Sidebar.tsx',
    'components/BottomNav.tsx',
    'components/Footer.tsx',
    'components/PageNav.tsx',
    'app/page.tsx',
    'app/sitemap.ts',
  ]) {
    assert.equal(read(file).includes('/dev/research'), false, file)
  }
  assert.equal(read('lib/seoPolicy.ts').includes("'/dev'"), true)
  const layout = read('app/dev/research/layout.tsx')
  assert.match(layout, /isPreviewResearchHidden/)
  assert.match(layout, /notFound\(\)/)
  for (const file of [
    'app/api/dev/research/responses/route.ts',
    'app/api/dev/research/responses/[id]/route.ts',
    'lib/preview-research/handlers.ts',
    'lib/preview-research/store.ts',
  ]) {
    const source = read(file)
    assert.equal(source.includes('getServiceSupabase'), false, file)
    assert.equal(/supabase\.from|createClient\(/.test(source), false, file)
  }
  const post = read('app/api/dev/research/responses/route.ts')
  const postBody = post.slice(post.indexOf('export async function POST'), post.indexOf('export async function GET'))
  const getBody = post.slice(post.indexOf('export async function GET'))
  assert.ok(postBody.indexOf('isPreviewResearchHidden') < postBody.indexOf('assertSameOrigin'))
  assert.ok(getBody.indexOf('isPreviewResearchHidden') < getBody.indexOf('requireFounder'))
  const sqlPath = 'docs/preview-research/0040_preview_research_responses.DRAFT.sql'
  const sql = read(sqlPath).replace(/--.*$/gm, '')
  assert.equal(existsSync('supabase/migrations/0040_preview_research_responses.DRAFT.sql'), false)
  assert.match(read(sqlPath), /DO NOT APPLY/)
  assert.match(sql, /enable row level security/i)
  assert.match(sql, /revoke all on table public\.preview_research_responses from anon, authenticated/i)
  assert.equal(/create policy/i.test(sql), false)
  assert.equal(/user_id\s+uuid/i.test(sql), false)
  assert.equal(/references\s+auth\.users/i.test(sql), false)
  assert.match(sql, new RegExp(CONSENT_VERSION.replace(/\./g, '\\.')))
  const board = read('components/preview-research/ReviewBoard.tsx')
  assert.match(board, /if \(focusId\) \{\s*router\.push\('\/dev\/research\/review'\)/)
  assert.match(board, /catch \{/)
  assert.equal(apiRouteClass('/api/dev/research/responses'), 'report')
  assert.equal(apiRouteClass('/api/dev/research/responses/11111111-1111-4111-8111-111111111111'), 'report')
  for (const question of QUESTIONS) {
    assert.equal(['name', 'email', 'school'].includes(question.id), false)
    assert.notEqual(question.prompt.en.trim(), '')
    assert.notEqual(question.prompt.zh.trim(), '')
  }
  for (const point of CONSENT_POINTS) {
    assert.notEqual(point.en.trim(), '')
    assert.notEqual(point.zh.trim(), '')
  }
  for (const pair of Object.values(COPY)) {
    assert.notEqual(pair.en.trim(), '')
    assert.notEqual(pair.zh.trim(), '')
  }
})
