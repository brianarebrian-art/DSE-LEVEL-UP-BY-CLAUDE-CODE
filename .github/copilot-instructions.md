# GitHub Copilot instructions

These instructions supplement, and do not replace, the repository's canonical rules. If anything conflicts, follow `docs/charter.md`, then the applicable repository guidance in `AGENTS.md`, `CONTRIBUTING.md`, `.github/CONTRIBUTING.md`, and `SECURITY.md`. Do not treat a proposal, draft, or historical document as an approved decision.

## Project context

- DSE Level Up serves Hong Kong DSE students. Keep work within the product scope and constraints in `docs/charter.md`.
- The implemented stack is defined by `package.json` and current code: Next.js, React, TypeScript, Supabase, and Vercel. Use the existing patterns; do not infer approval for another framework, database, queue, model provider, or deployment service.
- Read the relevant existing documentation and code before proposing or changing architecture. In particular, consult `docs/09-architecture.md`, `docs/10-pipeline.md`, `docs/11-review-protocol.md`, `docs/15-release-approval.md`, and `docs/27-full-bank-upgrade.md` for question-bank work.
- The question-bank upgrade records are not release approval. The documented 26,428-item overlay has deterministic structural evidence; it does not establish student-measured difficulty, teacher review, or publication. The release record says `RELEASED = 0`. The overlay is excluded from student practice by default as of 2026-12-03. Verify current code and ledgers before making status claims.

## Approval and safety boundaries

- The charter's free-service and cost limits apply. Do not add paid APIs, paid SDKs, packages, ads, subscriptions, or paywalls. Do not call external LLMs for question generation or review; follow `docs/23-no-external-llm-policy.md`.
- Do not create or apply database migrations, change authentication/RLS, provision third-party services or credentials, sync data to production, export question-bank content, or publish/release content without the founder approval required by the charter and existing release process.
- Do not implement candidate architectures such as Temporal, Celery, Inngest, Redis, or Prisma as though they were selected. First establish that the approach is compatible with the charter and obtain the required decision.
- Never send question-bank content, student data, credentials, or internal data to an external service. Keep secrets out of source, logs, artifacts, and client bundles.
- Preserve the charter's permanent restrictions, including original parallel rewrites, no automated grading of long answers, honest AI identity, and no unsupported safety or quality claims.

## Change process

- Prefer the smallest change that fits existing code, tests, and documentation. Search for an existing helper or workflow before adding one.
- A change spanning more than three files requires a read-only impact report and founder approval before implementation, as specified by `docs/charter.md`.
- A new feature is not complete until it is integrated into the live application and its UI can be manually verified. Do not present standalone tests as complete integration.
- For question-bank or module changes, run the relevant checks, including `npm test`; report actual pass/fail counts and do not prefill results. After editing bank/content files, run `npm run term-guard --silent`.
- Use the repository's documented test and QA commands (`npm test`, `npm run qa`, `npm run typecheck`, `npm run lint`, and `npm run secret:scan`) as applicable. Report commands actually run and their outcomes; do not imply that a build-time check is runtime protection.
- Keep changes auditable and reversible. Do not modify unrelated work, commit, push, merge, or deploy unless explicitly requested and authorized.
