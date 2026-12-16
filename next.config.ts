import type { NextConfig } from 'next'
import { withSentryConfig } from '@sentry/nextjs/config'

// Security headers (Supabase/Doc-3 P0-2 hardening).
//
// Content-Security-Policy is not set here. Since 2026-10-04 (audit #7, A7-4 B) it carries a
// per-request nonce, so proxy.ts sets it on every page (policy in lib/csp.ts). A second,
// static CSP here would be enforced alongside it and could only make it stricter or
// contradict it.
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
]

const nextConfig: NextConfig = {
  // Do not announce the framework in an X-Powered-By header (audit #8, 2026-10-04).
  poweredByHeader: false,
  // Local Playwright / curl against 127.0.0.1 is a cross-origin dev request in Next 16.
  allowedDevOrigins: ['127.0.0.1'],
  productionBrowserSourceMaps: false,
  reactStrictMode: true,
  experimental: {
    webpackMemoryOptimizations: true,
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    dangerouslyAllowSVG: false,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
  },
  // /admin 隊列喺 request time 用 fs 讀草稿檔 —— 呢啲檔冇被 import，
  // Vercel file tracing 唔會自動打包，要明示 include。
  outputFileTracingIncludes: {
    // SENSEI 知識卡草稿一併 include —— 唔加嘅話 Vercel 上 /admin 只會見到
    // 題目批次，卡片隊列會靜靜地空白（本地開發正常，所以最易走漏）。
    '/admin': ['./scripts/qbank/drafts/*.json', './data/sensei/*/drafts/*.json'],
    // Stage 2 (2026-12-11): /dev/* preview pages removed; their tracing
    // include went with them.
  },
  // RFC 9116 §3: the canonical file lives under /.well-known/; the legacy top-level path may
  // redirect to it. Without this, scanners that only try /security.txt get a 404 (audit #7).
  async rewrites() {
    return {
      // /start is the same homepage document, scrolled to #quick-start.
      // A separate 200 page that then client-navigates would pay LCP twice.
      beforeFiles: [{ source: '/start', destination: '/' }],
    }
  },
  async redirects() {
    return [
      { source: '/security.txt', destination: '/.well-known/security.txt', permanent: true },
      // Founder order 2026-11-20: 不考之地 is removed. Permanent so old links
      // do not keep serving the cards (Next.js redirect, same list as below).
      { source: '/off-syllabus', destination: '/', permanent: true },
      { source: '/off-syllabus/:category', destination: '/', permanent: true },
      // Founders' reply 19a (2026-10-04): addresses people type by the nav labels.
      // Not permanent, so a real page could take either address later.
      { source: '/progress', destination: '/dashboard', permanent: false },
      { source: '/breathe', destination: '/relax', permanent: false },
      // Addresses people type instead of /sign-in and /sign-up. Not permanent,
      // so a real page could take either address later.
      { source: '/signin', destination: '/sign-in', permanent: false },
      { source: '/login', destination: '/sign-in', permanent: false },
      { source: '/log-in', destination: '/sign-in', permanent: false },
      { source: '/sign_in', destination: '/sign-in', permanent: false },
      { source: '/signup', destination: '/sign-up', permanent: false },
      { source: '/sign_up', destination: '/sign-up', permanent: false },
      // Stage 2 removal group (feature-debate ruling 2026-12-11): dev/demo
      // leftovers and unimplemented /ai guide pages leave production.
      // Permanent, same as /off-syllabus above, so old links stop serving them.
      { source: '/dev', destination: '/', permanent: true },
      { source: '/dev/:path*', destination: '/', permanent: true },
      { source: '/calm-demo', destination: '/relax', permanent: true },
      { source: '/sentry-example-page', destination: '/', permanent: true },
      // /ai/* were guides to unimplemented features. Send each to the real
      // retained equivalent; no personalised study plan is offered, so
      // study-plan goes to the subject catalogue, not a plan.
      { source: '/ai/study-plan', destination: '/subjects', permanent: true },
      { source: '/ai/practice-generator', destination: '/practice', permanent: true },
      { source: '/ai/past-paper-explainer', destination: '/practice', permanent: true },
      { source: '/ai', destination: '/practice', permanent: true },
      { source: '/ai/:path*', destination: '/practice', permanent: true },
      // Stage 3 merges (2026-12-11): trust group seven pages become two
      // (/about = about+method, /transparency = trust+transparency);
      // SENSEI knowledge cards move into /notes.
      { source: '/methodology', destination: '/about#method', permanent: true },
      { source: '/prediction-method', destination: '/about#practice-figures', permanent: true },
      { source: '/credits', destination: '/about#guardians', permanent: true },
      { source: '/trust', destination: '/transparency', permanent: true },
      { source: '/community-safety', destination: '/transparency#student-safety', permanent: true },
      { source: '/sensei', destination: '/notes', permanent: true },
      // Stage 3 merge (2026-12-11): /predictor's practice-performance
      // sections now live on /dashboard (#practice-performance).
      // Permanent, same as the other merges above. The app/predictor
      // files are deleted only after this redirect is verified live.
      { source: '/predictor', destination: '/dashboard', permanent: true },
    ]
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Legacy /start is the homepage document. Keep it out of the index.
      { source: '/start', headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }] },
      // service worker 腳本唔可以被 CDN／瀏覽器 cache 住：回滾（NEXT_PUBLIC_SW_OFFLINE=0）
      // 同緊急換版本都靠學生部機攞到新嘅 sw.js。瀏覽器本身檢查 SW 更新時會繞過
      // HTTP cache，但 CDN 唔會 —— 明寫 no-cache，唔靠預設。
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // Preview research review is founder-only. Do not let the browser keep the HTML or JSON.
      {
        source: '/dev/research/review',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0, must-revalidate' }],
      },
      {
        source: '/dev/research/review/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0, must-revalidate' }],
      },
      {
        source: '/api/dev/research/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store, max-age=0, must-revalidate' }],
      },
      // 靜態媒體／圖示：長 cache，檔名或 query 有變更先會換。縮短重複造訪嘅載入。
      {
        source: '/owl/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/icons/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/illustrations/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/explainers/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      // The /supermarket/:path* iframe exception (SAMEORIGIN) was removed on 2026-09-16.
      // Its only consumer, the virtual supermarket, was deleted on 2026-09-05 (charter §8.1.1).
      // An unused relaxation of a security header must not remain in place.
    ]
  },
}

export default withSentryConfig(nextConfig, {
  org: 'dselevelup',
  project: 'javascript-nextjs',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Auth token for source map upload — set SENTRY_AUTH_TOKEN in CI / .env.sentry-build-plugin
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Route browser requests to Sentry through Next.js to avoid ad blockers
  tunnelRoute: '/monitoring',
})
