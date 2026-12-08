import 'server-only'

/**
 * Privileged credential boundary for read-only practice bank requests.
 * Never import into client components. Read at request time, without retaining
 * credentials: missing configuration must fail closed even after a warm read.
 */
export function getPracticeBankCredentials(): { baseUrl: string; key: string } | null {
  const baseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '')
    .trim().replace(/\/+$/, '')
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  return baseUrl && key ? { baseUrl, key } : null
}
