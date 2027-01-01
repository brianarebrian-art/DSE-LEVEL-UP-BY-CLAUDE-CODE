# sitemap-questions.xml baseline — 2026-12-09

## Public evidence

- Site: https://www.dselevelup.com
- Broken URL: https://www.dselevelup.com/sitemap-questions.xml
- Observed response: HTTP 404 from Vercel production on 2026-12-09.
- Existing sitemap: https://www.dselevelup.com/sitemap.xml, HTTP 200.
- Existing robots: https://www.dselevelup.com/robots.txt, HTTP 200; it advertises only `https://www.dselevelup.com/sitemap.xml`.
- Agent-facing file: https://www.dselevelup.com/llms.txt, HTTP 200.

## Canonical source

- Vercel project: `dse-level-up-by-claude-code`
- Git repository: `https://github.com/brianarebrian-art/DSE-LEVEL-UP-BY-CLAUDE-CODE`
- Current commit at inspection: `9874d8ec` (`document accepted ID reference root causes`)

## Source facts at inspection

- `app/sitemap.ts` emits a single `sitemap.xml` and currently includes only the first two public question detail URLs per active subject.
- `app/robots.ts` advertises only `/sitemap.xml`.
- Public question detail route: `/subject/[subject]/[topic]/[id]`.
- `getSubjectQuestions(subject)` is the published/practice question export; `getSubjectQuestionsRaw(subject)` is the unfiltered audit export.
- Generated question summary at inspection: `TOTAL_QUESTIONS = 26620`; `CONTENT_STATS.published = 26620`; `totalAuthored = 27648`; `withdrawn = 624`; `withheldTopic = 219`; `pendingReview = 13`; `machineRestored = 172`.
- There is no source route or tracked file named `sitemap-questions.xml`.

## Safety constraints

- Do not expose private/personalised routes, founder/admin routes, hidden/withheld/pending questions, or editorial drafts.
- Do not create question sitemap entries unless the matching route returns meaningful server-rendered content and a self-canonical URL.
- A sitemap is discovery guidance, not proof of Google indexing or AI citation.
