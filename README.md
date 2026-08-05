# headless-sidemenu

A headless, accessible React side-menu built as JSX compound components — no styling of its own,
so it can be dropped into any design and wired to any state source (a router, `localStorage`,
plain `useState`, etc.) without friction.

**Live demo:** https://stanislavkozachenko.github.io/headless-sidemenu/

## Features

- **Compound components**, not a config object — `<SideMenu>`, `<SideMenu.Item>`, `<SideMenu.SubMenu>`,
  `<SideMenu.Toggle>`. The menu tree is real JSX.
- **Headless** — logic and ARIA/keyboard handling live in the library; all styling lives in the
  consumer (see `src/demo` for a Tailwind-styled example).
- **Narrow/wide width modes**, with submenus rendered as a flyout (narrow) or an inline accordion
  (wide) — plus a bottom-tab-bar + bottom-sheet layout below `mobileBreakpoint`.
- **Router-agnostic** — `src/sidemenu/**` never imports a router (lint-enforced). `activeId` is
  just a prop; the demo shows the same menu driven by both React Router and plain `useState`.

## Quick start

```bash
npm install
npm run dev       # starts the demo at http://localhost:5173
```

Other scripts: `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run format`.

## Using the component

```tsx
import { SideMenu } from './sidemenu'

function App() {
  return (
    <SideMenu activeId={activeId} onWidthModeChange={setWidthMode}>
      <SideMenu.Item id="trends" onSelect={setActiveId}>
        {(state, itemProps) => <button {...itemProps}>Trends</button>}
      </SideMenu.Item>

      <SideMenu.SubMenu
        id="clients"
        trigger={(state, triggerProps) => <button {...triggerProps}>Clients</button>}
      >
        <SideMenu.Item id="clients-list" onSelect={setActiveId}>
          {(state, itemProps) => <button {...itemProps}>List</button>}
        </SideMenu.Item>
      </SideMenu.SubMenu>
    </SideMenu>
  )
}
```

`activeId` is the only piece of state the menu needs from outside — drive it from `useLocation()`,
`useState`, or anywhere else. See `src/demo/components/AppSideMenu.tsx` for the full styled example,
shared by both the React Router and plain-`useState` demos.

## Project structure

```
src/
├── sidemenu/            # the headless library — no Tailwind, no router
│   ├── components/       # SideMenu, .Item, .SubMenu, .Toggle
│   ├── hooks/            # the logic behind each component
│   ├── context.tsx       # shared state (active/width-mode/registry)
│   └── __tests__/
└── demo/                 # styled consumer — Tailwind + React Router live here
    ├── components/       # AppSideMenu and its styled rows
    ├── routes/           # router config + pages
    └── PlainStateDemo.tsx
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the branch/commit/PR workflow.

## License

MIT — see [LICENSE](./LICENSE).
