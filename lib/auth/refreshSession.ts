/**
 * Supabase SSR session refresh helpers.
 *
 * `@supabase/ssr` writes refreshed access tokens only when a proxy/middleware
 * implements cookie `setAll`. Server Components cannot persist those cookies,
 * so without this refresh a signed-in student looks logged out after the
 * access token expires.
 *
 * Guest requests have no `sb-*-auth-token` cookie, so the proxy skips the
 * Auth round-trip and does not spend Fluid CPU on anonymous traffic.
 */

const AUTH_TOKEN_COOKIE = /^sb-[a-z0-9]+-auth-token(?:\.\d+)?$/i

export function hasSupabaseAuthCookie(cookies: Iterable<{ name: string }>): boolean {
  for (const cookie of cookies) {
    if (AUTH_TOKEN_COOKIE.test(cookie.name)) return true
  }
  return false
}

export type PendingAuthCookie = {
  name: string
  value: string
  options?: {
    domain?: string
    expires?: Date
    httpOnly?: boolean
    maxAge?: number
    path?: string
    sameSite?: boolean | 'lax' | 'strict' | 'none'
    secure?: boolean
  }
}

export function applyAuthCookies(
  response: {
    cookies: { set: (name: string, value: string, options?: PendingAuthCookie['options']) => void }
    headers: { set: (name: string, value: string) => void }
  },
  cookiesToSet: PendingAuthCookie[],
  headers: Record<string, string> = {},
): void {
  for (const { name, value, options } of cookiesToSet) {
    response.cookies.set(name, value, options)
  }
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value)
  }
}
