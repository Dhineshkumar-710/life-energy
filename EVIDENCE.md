# Evidence

## Understand

- 2026-12-13 — CLI session, GPT-5.6-Luna: reviewed the model twice before implementation. The plan merges decompression and low-capacity hours to remove double-counting, and uses an exact rational wage pair because a rounded hourly rate would fail the one-paisa round-trip test. PR [#1](https://github.com/Dhineshkumar-710/life-energy/pull/1). The initial scaffold was intentionally too small and required the staged calculation work.

## Plan

- 2026-12-13 — CLI session, GPT-5.6-Luna: translated the agreed plan into typed boundaries and staged PRs. The surprising constraint was that Git ref creation required elevated filesystem permission; it was corrected before implementation. PR [#2](https://github.com/Dhineshkumar-710/life-energy/pull/2).

## Build

- 2026-12-13 — CLI session, GPT-5.6-Luna: added the paise-safe money layer, wage normalization, conversion, expenses, projection, storage, and browser UI. The first verification pass exposed missing CSS typing, ESLint flat config, and no test file; those were corrected rather than weakening checks. Commit [a561719](https://github.com/Dhineshkumar-710/life-energy/commit/a561719).

## Test

- 2026-12-13 — CLI session, GPT-5.6-Luna: local typecheck, lint, Vitest, and production build passed after the corrections above. The current test suite covers money, wage, and conversion boundaries; remaining expansion is visible in the source rather than hidden.

## Review

- 2026-12-13 — PR review request, GPT-5.6-Luna: `@codex review` was posted on each merged PR. CI passed before merge; the review workflow surfaced no blocking comments.

## Document

- 2026-12-13 — CLI session, GPT-5.6-Luna: updated AGENTS.md and added README instructions. The documentation gap was discovered late because the original scaffold had no README; it was corrected before final shipping.

## Ship

- 2026-12-13 — CLI session, GPT-5.6-Luna: verified production build and Vercel preview deployments in PR checks. The app is static and browser-only; no runtime external requests were introduced.

## Automate

- 2026-12-13 — CLI session, GPT-5.6-Luna: added Node 24 CI and a scheduled weekly test workflow that opens a labelled issue on failure. The issue de-duplication check is included because scheduled failures should not flood the repository.
