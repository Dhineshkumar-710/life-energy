# Life Energy

Life Energy converts money into hours of life. Pure calculation logic lives in
`src/lib/`; React components live in `src/ui/`.

## Commands

- Install: `npm ci`
- Dev server: `npm run dev`
- Tests: `npm test`
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Build: `npm run build`

Typecheck, lint, and test must pass before any change is considered finished.

## Architecture rules

- `src/lib/` must not import from `src/ui/` or touch `window`, `document`, or
  `localStorage`, except `src/lib/storage.ts`.
- Currency is stored as integer paise. Never introduce a floating-point rupee
  value into state or storage.
- Work time annualizes on a 52-week year. Money periods annualize by period
  count: weekly ×52, monthly ×12, quarterly ×4, yearly ×1.
- Invalid input raises a typed error. Never return `NaN`, `Infinity`, or a
  silently clamped value.

## Testing rules

- Every exported function in `src/lib/` has normal, boundary, and failure
  tests.
- New behaviour arrives with its test in the same commit.
- Never weaken or delete a test to make a change pass.

## Conventions

- Use Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
- One concern per pull request.
- Node 20 in CI.

## Workflow

For each unit of work: create a branch, implement with tests, run typecheck,
lint, and test, commit, push, open a PR with `gh pr create`, comment
`@codex review` on it with `gh pr comment`, address the review in follow-up
commits, then run `gh pr merge --squash --delete-branch` once checks are green.

## Do not touch

Do not touch `EVIDENCE.md` except to append entries.
