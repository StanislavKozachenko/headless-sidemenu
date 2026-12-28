# Contributing

## Submitting changes

1. Open an issue describing the change first.
2. Create a branch from `main`: `feat/your-feature`, `fix/your-bug`, `docs/...`, `ci/...`, `test/...`, or `chore/...`.
3. Make your changes, add tests.
4. Run `npm run typecheck && npm run lint && npm test && npm run build` — all must pass.
5. Open a pull request referencing the issue (`Closes #N`); CI runs automatically.
6. `main` is protected — merging requires a passing PR, no direct pushes or force-pushes.

## The package

`npm run build` builds the demo into `dist` (deployed to GitHub Pages). `npm run build:lib` builds the
library into `dist-lib`, which is what the package contains; the `prepare` script runs it on `npm install`,
`npm pack` and when a project installs the package from GitHub. `npm run check:package` packs it,
installs the tarball in a temporary project with the lowest supported React, type-checks against it
and renders it in Node; CI runs it too. Pass a version to try another React:
`npm run check:package -- 19`.

- Relative imports in `src/sidemenu` end in `.js` (`'./context.js'` for `context.tsx`), because Node
  loads the built files as they are. `build:lib` fails on an import without the extension.
- Anything the library imports at runtime goes in `dependencies` or `peerDependencies`; everything
  only the demo uses goes in `devDependencies`.
- `"private": true` is there to prevent an accidental `npm publish`.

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
