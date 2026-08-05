# Contributing

## Submitting changes

1. Open an issue describing the change first.
2. Create a branch from `main`: `feat/your-feature`, `fix/your-bug`, `docs/...`, `ci/...`, `test/...`, or `chore/...`.
3. Make your changes, add tests.
4. Run `npm run typecheck && npm run lint && npm test && npm run build` — all must pass.
5. Open a pull request referencing the issue (`Closes #N`); CI runs automatically.
6. `main` is protected — merging requires a passing PR, no direct pushes or force-pushes.

## Branch naming

- `feat/` — new feature
- `fix/` — bug fix
- `chore/` — maintenance
- `docs/` — documentation only
- `ci/` — CI/CD pipeline
- `test/` — test-only changes

## Commit style

Short imperative message: `feat: add SideMenu.Toggle` or `fix: close bottom sheet on select`.
No `Closes #N` in commit messages — only in the PR body.

## Labels

`bug`, `documentation`, `enhancement`, `ci/cd`, `test`, `chore`, `types`, `breaking`.
