# Batch 0 baseline — 2026-12-30

Working tree was clean on `main` at `8edd0f2c`. Branch for this work: `gap-repair-parallel-20261230`.

This baseline does **not** audit the live question bank, export it, or scan Supabase.

## Framework and commands

| Item | Value |
|---|---|
| Framework | Next.js 16.5.1, React 19.3.1, Tailwind CSS v4 |
| Node engines | `26.x` (`.nvmrc` 26.15.1). This VM ran `npm ci` on Node v24.22.1 with an `EBADENGINE` warning. |
| Dev | `npm run dev` → `http://localhost:3001` |
| Lint | `npm run lint` (`eslint`) |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) |
| Test | `npm test` and `npm run test:ci` |
| QA | `npm run qa` |
| Build | `npm run build` |
| Secret scan | `npm run secret:scan` |

Commands above are taken from `package.json`. None were invented.

`AGENTS.md` asks agents to read `node_modules/next/dist/docs/`. After `npm ci`, that directory was not present in this install.

## Shared layout

- Root layout: `app/layout.tsx` (Navbar, Footer, AppShell, BottomNav, GlobalA11y, PrivacyConsentGate)
- Tokens: `app/globals.css`, `app/tokens-clear.css`, `docs/tokens.md`
- Hotline: `components/HotlineCard.tsx`; sticky hotline styles in `app/globals.css`
- Immersive routes: `lib/immersiveRoutes.ts` (only `/founder`)
- Page-nav classification: `lib/pageOrder.ts` (`guard-nav`)

## Practice routes

| Route | Role |
|---|---|
| `/practice` | MC session, `?mode=long` written session, set-text mixed |
| `/result` | Session result |
| `/paper-warrior` | Printable mock papers |
| `/answer-sheet` | Paper answer sheets |
| `/subjects`, `/subjects/[subject]` | Subject list and subject detail |
| `/admin`, `/admin/quality` | Admin review (login + allowlist) |

## Guest practice wording (unchanged)

From `lib/faq.ts`: 「未登入每日可以做 1 節 10 題練習，登入後無限練習。」  
`SESSION_SIZE` is 10 (`lib/entitlements.ts`). Guest quota: `lib/guestPracticeQuota.ts`.

## Admin

There is no in-browser question create/edit form. `/admin` reviews draft batches. `/admin/quality` records a quality rubric. Both require allowlisted login.

## Feature flags today

- Paid notes: server env flags in `lib/notesPack/flags.ts`, default off unless the exact string `true`
- Founder table `founder_feature_flags` is display-only in Founder OS
- No student-facing non-written module flags existed before this work

## Design / a11y

- Light default, dark theme `cyber`
- Text size 12–24px via `dse_font_size`
- Comfort settings use function language in `components/A11yPanel.tsx`
- No dedicated extra-time multiplier existed at baseline

## Unreachable / unverified at baseline

| Page | Status | Reason |
|---|---|---|
| `/admin` | UNVERIFIED | Requires allowlisted Google login; no approved test account in this run |
| `/admin/quality` | UNVERIFIED | Same |
| `/founder/*` | UNVERIFIED | Founder allowlist login |
| Signed-in practice sync | UNVERIFIED | No approved test account |
| Production site | Not used | Owner asked for a local preview candidate only |

Public pages that do not need login can be opened on the local dev server after Batch 0.

## Provenance constraint that shapes later batches

`CONTENT_PROVENANCE.md` §3: `data/dse-paper-formats.ts` is HKEAA-derived and **must take no new uses** after 2026-09-30. Coverage cards and the elective matrix therefore read typed fixtures and the existing `lib/electives.ts` API. They do not add a new import of `data/dse-paper-formats.ts`. Official weighting stays unknown unless a fixture records a verified source.
