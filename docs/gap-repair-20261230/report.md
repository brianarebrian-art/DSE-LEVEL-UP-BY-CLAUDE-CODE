# Gap-repair parallel scaffolding report — 2026-12-30

Branch: `gap-repair-parallel-20261230`

This is a local preview release candidate. Nothing was deployed. No production database, RLS, payment, auth, question content, or pricing was changed. No live-bank audit was run. Muse audit records were not invented.

## Verdict

**Not ready for owner approval.**

Priority flow still `UNVERIFIED`: the admin blueprint gate at `/admin/blueprint` requires an admin session. No test account was available, so the signed-in form was not exercised. The route redirected to `/` without a session.

Two pre-existing checks also failed on this checkout and were not caused by this branch:

- `npm test` exit 1: `lib/__tests__/share-card.test.mts` uses `toDateString()` against a fixed `2026-09-26T15:00:00+08:00` timestamp. On this VM (`America/Los_Angeles`) that timestamp falls on the previous local day, so `buildCauseCardData` returns null.
- `npm run qa` exit 1: `token-doc` is stale against `app/globals.css`. This branch did not change `app/globals.css` or `docs/tokens.md`. Regenerating the doc would rewrite line numbers only.

## Commits

| Batch | Commit | Summary |
|---|---|---|
| 0 | `b5f53f1a` | Baseline for mc, text, and long |
| 1 | `8c8edd0d` | Taxonomy, audit records, validators, fixtures |
| 2 | `e7fd7f44` | Local-only admin blueprint gate and `NOT APPLIED` migration draft |
| 3 | `c9d84c11` | Written-form rendering from fixture blueprints |
| 4 | `cc18158a` | Per-subject coverage cards from typed fixtures |
| 5 | `51cd1963` | Non-written shells behind flags that default off |
| 6 | `1f078660` | Elective-path coverage matrix from fixtures |
| 7 | `26f70e2e` | Preview wiring, screenshots, and this report |
| 7b | this commit | Extra bottom padding so the reading-settings button does not cover shell copy |

## Files touched

- `app/admin/blueprint/page.tsx`
- `app/admin/page.tsx`
- `app/practice/PracticeSession.tsx`
- `app/practice/modules/[kind]/ModuleGate.tsx`
- `app/practice/modules/[kind]/page.tsx`
- `app/preview/gap-repair/GapRepairPreviewClient.tsx`
- `app/preview/gap-repair/page.tsx`
- `app/subjects/[subject]/SubjectDetailView.tsx`
- `components/A11yPanel.tsx`
- `components/LongQuestionCard.tsx`
- `components/TextQuestionCard.tsx`
- `components/admin/BlueprintQuestionForm.tsx`
- `components/gap-repair/CoverageCard.tsx`
- `components/gap-repair/ElectiveCoverageMatrix.tsx`
- `components/gap-repair/ExtraTimeControl.tsx`
- `components/gap-repair/ModuleShells.tsx`
- `components/gap-repair/WrittenFormSupport.tsx`
- `data/questions/types.ts`
- `docs/gap-repair-20261230/**`
- `lib/__tests__/gap-repair-*.test.mts`
- `lib/gap-repair/**`
- `lib/pageOrder.ts`
- `lib/practice/normalizeBank.ts`
- `lib/practice/publicQuestion.ts`
- `scripts/integration-guard.mjs`
- `supabase/migrations/20261230180000_question_blueprint.DRAFT.sql`

## Commands and exit codes

| Command | Exit | Notes |
|---|---|---|
| `npm run lint` | 0 | |
| `npm run typecheck` | 0 | |
| `npm test` | 1 | 1949 passed, 1 failed (`share-card.test.mts`, pre-existing timezone) |
| `npm run qa` | 1 | All gates passed except `token-doc` (pre-existing) |
| `npm run build` | 0 | |
| `node scripts/i18n-guard.mjs` | 0 | |
| `node scripts/copy-guard.mjs` | 0 | |
| `npm run secret:scan` | 0 | |

## What shipped

### Written forms

Fixture preview at `/preview/gap-repair` renders data response, case, source analysis, structured multi-part with marks, proof, full working, essay, writing, unseen text analysis, and a figure-required short answer. Material panels sit above the answer on a narrow phone. Concept-diagnosis multiple choice is labelled as not the official form. Print structured parts keep answer space proportional to marks.

Questions without a blueprint still render as before.

### Coverage card

`/subjects/[subject]` shows a calm card: can practise, partial, not covered yet, official weighting unknown. Fixture source `fixture-gap-repair-20261230`, verified `2026-12-30`. Music and visual arts state that listening or artwork appreciation is not sold as complete.

### Non-written shells

`/practice/modules/[kind]` for listening, speaking, performance, creation, portfolio, fieldwork, project, and practical. Flags default off. Local preview toggles can open them. Each shell states it is not SBA, does not predict a grade, and does not use AI marking. Speaking does not upload or store voice.

### Elective matrix

Existing elective picker remains. The matrix lists every path, including zero coverage. Compulsory and optional routes are labelled in text and distinguished by border style.

## Screenshots

Stored in `docs/gap-repair-20261230/after/`.

| File | What it shows |
|---|---|
| `preview-data-response-zh-light-390.png` | Data response on 390px, Chinese, light |
| `preview-data-response-en-dark-768.png` | Data response material panel, English, dark, 768px |
| `preview-case-en-dark-768.png` | Case |
| `preview-source-en-dark-768.png` | Source analysis |
| `preview-structured-zh-light-390.png` | Structured parts and marks |
| `preview-proof-zh-light-390.png` | Proof step guidance |
| `preview-full-working-en-dark-768.png` | Full working |
| `preview-essay-zh-light-390.png` | Essay planning space |
| `preview-writing-en-dark-768.png` | Writing |
| `preview-unseen-en-dark-768.png` | Unseen text analysis |
| `preview-figure-en-dark-768.png` | Figure with alt text, no answer leak |
| `preview-data-response-en-or-zh-150pct-768.png` | Preview at 150% text on tablet |
| `coverage-music-zh-light-1440.png` | Music coverage card |
| `coverage-physics-en-dark-1440.png` | Physics coverage, English, dark |
| `coverage-physics-en-dark-150pct-1440.png` | Coverage at 150% text |
| `coverage-physics-en-dark-200pct-1440.png` | Coverage at 200% text (32px; product control max is 24px) |
| `elective-matrix-physics-zh-light-1440.png` | Physics elective matrix, zero paths visible |
| `elective-matrix-physics-en-light-1440.png` | Same matrix in English |
| `shell-listening-zh-light-390.png` | Listening shell |
| `shell-speaking-zh-light-390.png` | Speaking shell |
| `shell-performance-zh-light-390.png` | Performance shell |
| `shell-creation-zh-light-390.png` | Creation shell |
| `shell-portfolio-zh-light-390.png` | Portfolio shell |
| `shell-fieldwork-zh-light-390.png` | Fieldwork shell |
| `shell-project-zh-light-390.png` | Project shell |
| `shell-practical-zh-light-390.png` | Practical shell |

Admin gate screenshot: `UNVERIFIED`.

## Accessibility notes

- Coverage and matrix use text labels, not colour alone.
- Figure fixture includes visible caption and accessible name.
- Extra time is functional: standard, +25%, +50%, +100%.
- Comfort settings remain in the existing reading panel.
- Product text-size control tops out at 24px. 200% was checked by setting the root font to 32px.
- Hotline numbers are on the preview page. On the physics subject page, the elective modal left the footer “Student safety and hotlines” link visible. Direct `tel:` numbers were not on that subject page.

## Integrity checks

- Printable paper prices remain HK$12 / HK$79.
- Guest practice remains 1 set of 10 per day; signed-in practice remains unlimited.
- `PAID_NOTES_TESTER_ONLY` gate was not changed.
- Sitemap, hreflang, privacy, and consent files were not changed.
- Draft migration `20261230180000_question_blueprint.DRAFT.sql` is marked `NOT APPLIED`.
- No new import of `data/dse-paper-formats.ts`.

## UNVERIFIED

- Admin blueprint form after sign-in.
- Live question-bank coverage percentages. Fixtures leave official weighting unknown and elective counts at 0.
- Real-device mobile checks. Screenshots are from a desktop browser viewport.
- Production flag behaviour. Shell flags were opened only through local storage on the preview.

## Blockers

1. Admin session needed to verify `/admin/blueprint`.
2. Pre-existing `share-card` timezone test failure on this VM.
3. Pre-existing stale `docs/tokens.md`.
4. Muse audit records are not available, so live labels were not backfilled.

## Rollback

```bash
git checkout main
git branch -D gap-repair-parallel-20261230
```

No database rollback is required. The draft migration was not applied.

## Owner decisions still needed

- Whether to apply the draft blueprint migration later.
- Whether to turn any non-written shell flag on.
- Whether to backfill live question blueprints after the Muse audit.
- Whether to treat this preview as a release candidate after the admin gate is verified.
