/**
 * Preview questionnaire gate.
 * Production must 404. A local production process (no VERCEL_ENV, NODE_ENV=production)
 * must also 404, matching other /dev preview routes.
 * VERCEL_ENV=preview stays available even when NODE_ENV=production.
 * Official hosts stay closed even if a preview deployment is aliased onto them.
 */

import { LEGACY_PRODUCTION_HOSTS, SITE_HOST } from '@/lib/site'

export interface PreviewResearchEnv {
  VERCEL_ENV?: string
  NODE_ENV?: string
  VERCEL?: string
  PREVIEW_RESEARCH_STORE_DIR?: string
}

const OFFICIAL_HOSTS = new Set<string>([SITE_HOST, ...LEGACY_PRODUCTION_HOSTS])
const APEX_HOST = LEGACY_PRODUCTION_HOSTS.find((host) => !host.endsWith('.vercel.app'))

export function previewResearchHost(hostHeader: string | null | undefined): string {
  return (hostHeader ?? '').split(',')[0]?.trim().split(':')[0]?.trim().toLowerCase() ?? ''
}

export function previewResearchPublicHost(hostHeader: string | null | undefined, forwardedHost?: string | null): string | null {
  if (isOfficialPreviewResearchHost(hostHeader) || isOfficialPreviewResearchHost(forwardedHost)) {
    return SITE_HOST
  }
  return hostHeader ?? forwardedHost ?? null
}

export function isOfficialPreviewResearchHost(hostHeader: string | null | undefined): boolean {
  const host = previewResearchHost(hostHeader)
  if (!host) return false
  if (OFFICIAL_HOSTS.has(host)) return true
  return !!APEX_HOST && host.endsWith(`.${APEX_HOST}`)
}

export function previewResearchEnv(source: {
  VERCEL_ENV?: string
  NODE_ENV?: string
  VERCEL?: string
  PREVIEW_RESEARCH_STORE_DIR?: string
} = process.env): PreviewResearchEnv {
  return {
    VERCEL_ENV: source.VERCEL_ENV,
    NODE_ENV: source.NODE_ENV,
    VERCEL: source.VERCEL,
    PREVIEW_RESEARCH_STORE_DIR: source.PREVIEW_RESEARCH_STORE_DIR,
  }
}

export function isPreviewResearchHidden(
  env?: PreviewResearchEnv,
  hostHeader?: string | null,
): boolean {
  const vercelEnv = env ? env.VERCEL_ENV : process.env.VERCEL_ENV
  const nodeEnv = env ? env.NODE_ENV : process.env.NODE_ENV
  if (vercelEnv === 'production') return true
  if (vercelEnv == null && nodeEnv === 'production') return true
  if (isOfficialPreviewResearchHost(hostHeader)) return true
  return false
}
