# B7 local verification 2027-01-01

Track B branch: `form-rendering-shells-20261231`
Base: `8edd0f2c`
Not pushed. Not merged. Not deployed.

## Commands

- `npm run lint` exit 0
- `npm run typecheck` exit 0
- `npm test` exit 1  
  1926 tests, 1925 pass, 1 fail  
  Pre-existing failure: `lib/__tests__/share-card.test.mts`
- `npx tsx --test lib/__tests__/forms-*.test.mts`  
  14 pass, 0 fail
- `npm run build` exit 0

## Checks

- Shell flags default off in source.
- Local preview opened only with `LOCAL_FORMS_PREVIEW=true` in development.
- Shell screenshots used local flag overrides. Those flags are not shipped on.
- `lib/notesPack/flags.ts`, tester gate, print prices, and guest-limit copy were not edited.
- No analytics payload was added under `lib/forms`, `app/local-forms`, or `components/forms`.
- Student nav was not given a `/local-forms` link.

## Screenshots

Saved under `/opt/cursor/artifacts/forms-b/`.
Each written form, print views, coverage cards, shells with local flags on, elective matrix, and blueprint gate.
Chinese and English. About 390, 768, and 1440. Light and dark on priority screens.
