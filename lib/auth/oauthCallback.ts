/** Classify a Supabase OAuth return to `/auth/callback` without a session code. */

export type OauthCallbackFailure = 'cancelled' | 'oauth'

export function oauthCallbackFailure(searchParams: URLSearchParams): OauthCallbackFailure | null {
  if (searchParams.get('code')) return null
  const error = (searchParams.get('error') ?? '').toLowerCase()
  if (error === 'access_denied' || error === 'cancelled') return 'cancelled'
  return 'oauth'
}

export function signInErrorRedirect(origin: string, kind: OauthCallbackFailure, next: string): string {
  const url = new URL('/sign-in', origin)
  url.searchParams.set('error', kind)
  if (next) url.searchParams.set('next', next)
  return url.toString()
}
