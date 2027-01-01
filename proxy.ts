import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { apiRouteClass, createLimiter, isUnmeteredApiPath, limitForRouteClass } from '@/lib/rateLimit'
import { applyAuthCookies, hasSupabaseAuthCookie, type PendingAuthCookie } from '@/lib/auth/refreshSession'
import { buildCsp, createNonce } from '@/lib/csp'
import { canonicalSiteRedirectUrl } from '@/lib/site'
import { paidNotesProxyBlock } from '@/lib/notesPack/proxyGate'

// API rate limiting (Eric/資安 — $0 方案). In-memory sliding window per IP + route class.
// Next 16 renamed `middleware` → `proxy` (see node_modules/next/dist/docs/…/proxy.md).
//
// ⚠️ 唔好開 middleware.ts。Next 16.3.2 見到 middleware.ts 同 proxy.ts 同時存在，
//    `next build` 會直接 throw（node_modules/next/dist/build/index.js：
//    "Both middleware file … and proxy file … are detected. Please use … only."）——
//    唔係靜靜哋被忽略，係 build 紅。有人照舊教學開 middleware.ts，會喺 build 嗰刻撞到。
//
// HONEST LIMITATION: proxy instances don't share state across edge isolates, so on
// Vercel this is best-effort per-instance throttling — it blunts bursts and naive
// brute force at $0, but is NOT a distributed limiter (that needs KV/Redis, Stage 2).
//
// v6 Milestone A / D5: school／hostel／subdivided-flat NAT — rate-limit only, never ban.
// Route classes (lib/rateLimit.ts) give sync／practice-count wider buckets so a class
// on one IP is not 429'd by the old single 60/min general bucket.

const AUTH_WINDOW_MS = 10 * 60_000

// 限流本身喺 lib/rateLimit.ts（純函數，有測試；Map 有上限）。
const limiter = createLimiter({ maxKeys: 2000, staleMs: AUTH_WINDOW_MS })

function clientIp(request: NextRequest): string {
  // Prefer the left-most X-Forwarded-For hop when the platform appends; still forgeable
  // if the edge does not overwrite — treat as best-effort identity, never as ban key.
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'anon'
  )
}

function rateLimit(request: NextRequest) {
  const ip = clientIp(request)
  const { pathname } = request.nextUrl
  const routeClass = apiRouteClass(pathname)
  const { windowMs, limit } = limitForRouteClass(routeClass)
  const ok = limiter.allow(`${routeClass}:${ip}`, windowMs, limit)
  if (!ok) {
    return NextResponse.json(
      { error: 'Too many requests, please slow down.', code: 'RATE_LIMITED' },
      { status: 429, headers: { 'Retry-After': '60' } },
    )
  }
  return NextResponse.next()
}

// Pages: a fresh CSP nonce per request (lib/csp.ts; audit #7, founders' reply A7-4 B).
// Next.js reads the nonce from the request's CSP header while rendering; the layout reads
// x-nonce for its own inline script. Both request headers are overwritten here, so a value
// sent by the client is never trusted.
function withCsp(request: NextRequest) {
  const nonce = process.env.NODE_ENV === 'production' ? createNonce() : null
  const csp = buildCsp(nonce)
  const headers = new Headers(request.headers)
  headers.delete('x-nonce')
  if (nonce) headers.set('x-nonce', nonce)
  headers.set('content-security-policy', csp)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

async function refreshSignedInSession(request: NextRequest): Promise<{
  cookies: PendingAuthCookie[]
  headers: Record<string, string>
}> {
  const pending = { cookies: [] as PendingAuthCookie[], headers: {} as Record<string, string> }
  if (!hasSupabaseAuthCookie(request.cookies.getAll())) return pending

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return pending

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        for (const cookie of cookiesToSet) {
          request.cookies.set(cookie.name, cookie.value)
          pending.cookies.push(cookie)
        }
        Object.assign(pending.headers, headers)
      },
    },
  })

  // getClaims() verifies the JWT and refreshes cookies when the access token expired.
  try {
    await supabase.auth.getClaims()
  } catch {
    /* A refresh miss must not take down the page; the route still sees the old cookies. */
  }
  return pending
}

function withAuthCookies(
  response: NextResponse,
  pending: { cookies: PendingAuthCookie[]; headers: Record<string, string> },
) {
  applyAuthCookies(response, pending.cookies, pending.headers)
  return response
}

export async function proxy(request: NextRequest) {
  // 生產站舊域／非 www → 永久導向 https://www.dselevelup.com（保留 path／query）
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  const canonical = canonicalSiteRedirectUrl(host, request.url)
  if (canonical) {
    return NextResponse.redirect(canonical, 308)
  }

  const pending = await refreshSignedInSession(request)
  const { pathname } = request.nextUrl

  // 收費筆記 flag 關時，喺 streaming 前回真 404，唔洩漏功能存在。
  const notesBlocked = paidNotesProxyBlock(pathname, request.url)
  if (notesBlocked) return withAuthCookies(notesBlocked, pending)

  // Hardening for CVE-2026-114139 tunnelRoute bypass:
  // Sentry tunnelRoute uses exact '/monitoring'. Any subpath like '/monitoring/*' must be rejected with 404.
  if (pathname === '/monitoring' || pathname === '/monitoring/') {
    // Exact tunnel endpoint allowed for Sentry SDK telemetry forwarding
    return withAuthCookies(NextResponse.next(), pending)
  }
  if (pathname.startsWith('/monitoring/')) {
    return withAuthCookies(NextResponse.json({ error: 'Not found' }, { status: 404 }), pending)
  }

  // OAuth callback + migrate: strict auth bucket (see isAuthSensitivePath).
  if (pathname === '/auth/callback' || pathname.startsWith('/auth/callback/')) {
    return withAuthCookies(rateLimit(request), pending)
  }
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    // 公開健康探測唔計入限流。429 會被 Uptime Kuma 當成服務故障。
    if (isUnmeteredApiPath(pathname)) return withAuthCookies(NextResponse.next(), pending)
    return withAuthCookies(rateLimit(request), pending)
  }
  return withAuthCookies(withCsp(request), pending)
}

// Everything except build assets and files with an extension (images, sw.js, robots.txt,
// sitemap.xml, the web manifest, security.txt): those are not HTML and need no nonce.
// Keep /monitoring in the matcher so arbitrary subpaths cannot bypass this proxy. The patched
// Sentry SDK handles only its exact tunnel endpoint; unrelated requests still reach this guard.
export const config = {
  matcher: ['/((?!_next/static|_next/image|.*\\.[a-zA-Z0-9]+$).*)'],
}
