// Supabase SSR session refresh + OAuth callback cancel handling.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')

const { hasSupabaseAuthCookie, applyAuthCookies } = await import('../auth/refreshSession.ts')
const { oauthCallbackFailure, signInErrorRedirect } = await import('../auth/oauthCallback.ts')

test('訪客請求冇 sb auth cookie，proxy 唔使打 Auth', () => {
  assert.equal(hasSupabaseAuthCookie([]), false)
  assert.equal(hasSupabaseAuthCookie([{ name: 'dse_locale' }]), false)
  assert.equal(hasSupabaseAuthCookie([{ name: 'sb-aegekxapxgcfdrkzisis-auth-token-code-verifier' }]), false)
})

test('已登入 session cookie（包括分段 cookie）要刷新', () => {
  assert.equal(hasSupabaseAuthCookie([{ name: 'sb-aegekxapxgcfdrkzisis-auth-token' }]), true)
  assert.equal(hasSupabaseAuthCookie([{ name: 'sb-aegekxapxgcfdrkzisis-auth-token.0' }]), true)
})

test('刷新後 cookie 同 no-cache header 寫返 response', () => {
  const cookies: Array<{ name: string; value: string }> = []
  const headers = new Map<string, string>()
  applyAuthCookies(
    {
      cookies: {
        set(name, value) {
          cookies.push({ name, value })
        },
      },
      headers: {
        set(name, value) {
          headers.set(name, value)
        },
      },
    },
    [{ name: 'sb-aegekxapxgcfdrkzisis-auth-token', value: 'refreshed' }],
    { 'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0' },
  )
  assert.deepEqual(cookies, [{ name: 'sb-aegekxapxgcfdrkzisis-auth-token', value: 'refreshed' }])
  assert.match(headers.get('Cache-Control') ?? '', /no-store/)
})

test('取消 Google 登入 → cancelled；其他無 code 回傳 → oauth', () => {
  assert.equal(oauthCallbackFailure(new URLSearchParams('code=abc')), null)
  assert.equal(oauthCallbackFailure(new URLSearchParams('error=access_denied')), 'cancelled')
  assert.equal(oauthCallbackFailure(new URLSearchParams('error=server_error')), 'oauth')
  assert.equal(oauthCallbackFailure(new URLSearchParams('')), 'oauth')
})

test('失敗導向保留 next，只准同源相對路徑由呼叫者先清洗', () => {
  const href = signInErrorRedirect('https://www.dselevelup.com', 'cancelled', '/practice')
  const url = new URL(href)
  assert.equal(url.pathname, '/sign-in')
  assert.equal(url.searchParams.get('error'), 'cancelled')
  assert.equal(url.searchParams.get('next'), '/practice')
})

test('proxy 有刷新已登入 session，callback 用 oauthCallbackFailure', () => {
  const proxy = read('proxy.ts')
  assert.match(proxy, /hasSupabaseAuthCookie/)
  assert.match(proxy, /getClaims\(/)
  assert.match(proxy, /export async function proxy/)
  const callback = read('app/auth/callback/route.ts')
  assert.match(callback, /oauthCallbackFailure/)
  assert.match(callback, /redirect\.cookies\.set/)
})
