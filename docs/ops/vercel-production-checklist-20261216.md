# Vercel Production Checklist Audit — 2026-12-16

Project: `dse-level-up-by-claude-code` (`prj_CQRC5oit3FL5KrrmCaAXxqUugfYu`)
Team plan: Pro. No paid add-on was purchased in this audit.

## Already handled

- Deployment Protection: Vercel Authentication enabled for all deployments except custom domains.
- CSP with per-request nonce, HSTS, frame denial, nosniff, referrer and permissions policies live.
- Rate limiting in `proxy.ts` / `lib/rateLimit.ts`, with route classes for school NAT.
- WAF enabled. OWASP general, RCE, SQLi and XSS groups active in log mode. Bot Protection active in log mode.
- Custom domain on Vercel DNS, verified, certificates auto-renew.
- `package-lock.json` committed; install uses `npm ci --ignore-scripts`.
- Speed Insights and Web Analytics in production layout.
- Next Image Optimization configured; fonts self-hosted with `next/font`.
- Static asset cache headers; bank-count CDN cache; on-demand revalidation route.
- Sentry tracing sampled at 10% in production.
- Functions pinned to `hkg1`, close to Hong Kong students. Supabase is in Tokyo, so database calls cross region; changing function region needs a measured A/B before any move.
- Public media is about 2.4 MB total, no file over 2 MB found; Blob migration not needed now.
- One team member, Owner role.

## Fixed in this change

- Cache headers added for `/assets/*` and `/explainers/*`.
- This incident and rollback runbook added.

## Incident response

1. Confirm impact on the live custom domain and check Vercel deployment state, runtime errors and Sentry.
2. Owner decides: rollback, hotfix, or monitor. Payment, privacy, answer leakage or site-down incidents escalate to the owner immediately.
3. Rollback: promote the last known-good production deployment in Vercel, then verify homepage, practice, print page and login on the custom domain.
4. Database or payment incidents: stop the affected flow first; a code rollback does not reverse data or Stripe state. Reconcile ledgers before reopening.
5. Communicate only verified facts to students. Record timeline, affected release, decision and follow-up.
6. After recovery, add a regression test or monitoring check for the failure mode.

## Not enabled, with reason

- Log Drains: none configured. Needs an external destination and retention decision; Sentry already captures errors and traces.
- WAF deny/challenge: left in log mode to avoid blocking students, school NAT and search crawlers without false-positive data. Review logs before enforcing.
- BotID: not enabled. Evaluate cost and student friction first.
- Observability Plus, SAML SSO, SCIM, Audit Logs, Secure Compute failover, multi-region failover, load testing: paid or Enterprise items, not purchased.
- Custom Domain Suffix: not needed for this single production site.
- Turborepo cache: not a monorepo.
- Domain auto-renew is off. Renewal would create a future charge, so the owner must explicitly approve turning it on before expiry.
- Spend Management thresholds: set in the Vercel dashboard by the owner; no threshold was invented in this audit.
