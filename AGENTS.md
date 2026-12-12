# Life Energy

## Commands

- `npm ci`
- `npm run dev`
- `npm test`
- `npm run typecheck`
- `npm run lint`
- `npm run build`

Typecheck, lint, and test must all pass before any change is considered finished.

## Architecture rules

- `src/lib/` must not import from `src/ui/` or touch `window`, `document`, or `localStorage`, except `src/lib/storage.ts`.
- Currency is integer paise, never a float. Wage is the rational pair `(annualRealIncomePaise, annualConsumedMinutes)`, divided only at point of use.
- Work time annualizes on a 52-week year; money periods annualize by period count.
- Invalid input raises a typed error — never `NaN`, `Infinity`, or a silently clamped value.

## Testing rules

- Every exported function in `src/lib/` has normal, boundary, and failure tests.
- New behaviour arrives with its test in the same commit.
- Never weaken or delete a test to make a change pass; if a test is wrong, explain why before changing it.

## Conventions

- Conventional commits; one concern per PR.
- Node 24 is pinned in CI and `.nvmrc`.

## Workflow

For each unit of work: create a branch, implement with tests, run all three checks, commit, push, open a PR with `gh pr create` describing what changed and why, comment `@codex review` with `gh pr comment`, address review in follow-up commits, then run `gh pr merge --squash --delete-branch` once checks are green.
