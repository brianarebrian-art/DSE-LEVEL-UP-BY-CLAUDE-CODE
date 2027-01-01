import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const { parseSupportTicket, detectImageMime } = await import('../supportTicket.ts')
const now = 1_800_000_000_000
const base = {
  category: 'print_payment',
  audience: 'parent',
  locale: 'zh',
  message: '列印卷付款後未見額度，請幫忙查看。',
  startedAt: now - 5000,
}

test('parent ticket without email or sign-in parses', () => {
  const r = parseSupportTicket(base, now)
  assert.ok(r.ok)
  if (r.ok) assert.equal(r.value.contactEmail, null)
})

test('email needs consent and valid format', () => {
  assert.equal(parseSupportTicket({ ...base, contactEmail: 'a@b.com' }, now).ok, false)
  assert.equal(parseSupportTicket({ ...base, contactEmail: 'bad', emailConsent: true }, now).ok, false)
  assert.equal(parseSupportTicket({ ...base, contactEmail: 'A@B.com', emailConsent: true }, now).ok, true)
})

test('honeypot, instant submit and link spam are rejected', () => {
  assert.equal(parseSupportTicket({ ...base, website: 'x' }, now).ok, false)
  assert.equal(parseSupportTicket({ ...base, startedAt: now }, now).ok, false)
  assert.equal(parseSupportTicket({ ...base, message: 'https://a.example https://b.example https://c.example 幫忙' }, now).ok, false)
})

test('attachment magic bytes must match declared type', () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0])
  assert.equal(detectImageMime(Uint8Array.from(jpeg)), 'image/jpeg')
  const good = parseSupportTicket({ ...base, attachment: `data:image/jpeg;base64,${jpeg.toString('base64')}` }, now)
  assert.equal(good.ok, true)
  const bad = parseSupportTicket({ ...base, attachment: `data:image/png;base64,${jpeg.toString('base64')}` }, now)
  assert.equal(bad.ok, false)
})

test('migration is private: RLS, no anon access, private bucket, no identity columns', () => {
  const sql = readFileSync('supabase/migrations/20261216203000_support_tickets.sql', 'utf8').replace(/^\s*--.*$/gm, '')
  assert.match(sql, /enable row level security/)
  assert.match(sql, /revoke all on table public\.support_tickets from anon, authenticated/)
  assert.match(sql, /'support-attachments'[\s\S]*false/)
  assert.doesNotMatch(sql, /user_id|ip_address|user_agent|device_id/)
})
