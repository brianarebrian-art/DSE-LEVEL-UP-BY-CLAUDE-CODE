# How `mc`, `text`, and `long` work today

Names below are the live files. Subformats (`table`, `matching`, `stimulus`, …) sit on `text` / `long` only. They are not new top-level types.

## Stored

- Types: `data/questions/types.ts` — `MCQuestion`, `TextQuestion`, `LongQuestion`, `AnyQuestion`
- Repo banks: `data/questions/*.ts`, loaded by `data/questions/index.ts` and `data/questions/load.ts`
- Cloud mirror (not scanned here): `questions.data` jsonb via `scripts/qbank/sync-questions.mts`
- Server pool: `lib/practice/bankCache.ts`, `lib/practice/supabaseBank.ts`, `lib/practice/normalizeBank.ts`
- Student payload: `lib/practice/publicQuestion.ts` (`toPublicMc` / `toPublicWritten`) strips answer keys

## Validated

- Draft gate: `scripts/qbank/_gate.mjs` — type must be `mc` \| `text` \| `long`
- Promote: `scripts/qbank/promote-drafts.mjs`, `scripts/qbank/auto-promote.mts`
- Parametric banks: `scripts/qbank/validate-banks.mjs`
- Tests: `data/questions/__tests__/`, `lib/__tests__/`
- Schema note: `schema/item.schema.json` lists `item_type` including listening/oral/practical, but practice runtime still uses `mc` / `text` / `long`

## Rendered

| Type | Practice runner | Card |
|---|---|---|
| `mc` | `app/practice/PracticeSession.tsx` | inline MC UI |
| `text` | `app/practice/LongPracticeSession.tsx` | `components/TextQuestionCard.tsx` |
| `long` | `app/practice/LongPracticeSession.tsx` | `components/LongQuestionCard.tsx` |
| set-text mixed | `app/practice/SetTextMixedSession.tsx` | MC inline or written cards |

Unknown `format` on a written question falls back to a plain textarea. It is not rewritten as `mc`.

MC practice never reads `format`. Written-only topics use `?mode=long`.

Figure: `components/QuestionMedia.tsx` + `lib/practice/questionImage.ts` (generated WebP allowlist, alt required, no SVG).

## Answered

- MC: student picks an option → `POST /api/practice/check` → `checkMc()` in `publicQuestion.ts`. Machine marks MC only.
- Text: student writes / fills → submit → reference answer → self-mark correct / wrong. Never machine-marked as a score for the session grade.
- Long: same submit path → reference + marking scheme → self-mark full / partial / none.

Charter §16.A: written answers are never auto-graded.

## Explained

- MC: `components/StagedExplanation.tsx`, `components/OptionNotes.tsx`
- Written: `components/ExplanationBody.tsx`, `components/WrittenMarkingChecklist.tsx`

## Printed

- UI: `app/paper-warrior/PaperWarriorClient.tsx`
- Build: `app/api/paper/build/route.ts`, `lib/paper/paper.ts`
- Written print helpers: `components/PrintTable.tsx`, `PrintInteractive.tsx`, `PrintWrittenFormat.tsx`

## Gap this scaffolding addresses

Official written forms such as data response, case, source analysis, structured multi-part, proof, full working, essay, writing, and unseen text currently render as generic `text` or `long` unless a subformat `format` is present. Non-written modalities (listening, speaking, performance, creation, portfolio, fieldwork, project, practical) have no student shells. Questions without blueprint labels still load; missing blueprint is a label state, not a crash.
