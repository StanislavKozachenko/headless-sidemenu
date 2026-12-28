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
  (wide), nested to any depth — plus a bottom-tab-bar + bottom-sheet layout below `mobileBreakpoint`.
- **Router-agnostic** — `src/sidemenu/**` never imports a router (lint-enforced). `activeId` is
  just a prop; the demo shows the same menu driven by both React Router and plain `useState`.

## Install

The package is not published to npm. Install it from GitHub, with the tag of a
[release](https://github.com/StanislavKozachenko/headless-sidemenu/releases) newer than v1.5.2:

```bash
npm install "github:StanislavKozachenko/headless-sidemenu#<tag>"
```

npm builds the package while installing it. Older tags have no such build step: installed this way they
come without any code. For those, or for a package manager that doesn't run build scripts of
dependencies, pack a tarball in a clone of this repo and install that:

```bash
# in the clone
npm install
npm pack

# in your project
npm install ../headless-sidemenu/headless-sidemenu-0.0.0.tgz
```

- **React 19** is required. Collapsed submenus rely on the `inert` prop, which React 18 drops, so
  their hidden items would stay in the tab order there.
- The package is **ESM only** and ships its own type declarations. TypeScript needs
  `moduleResolution` `bundler`, `node16` or `nodenext`.
- It has no styles of its own to import. `@floating-ui/react-dom` is its only dependency.
- In the Next.js App Router, use it from a `'use client'` component.

## Run the demo

```bash
npm install
npm run dev       # starts the demo at http://localhost:5173
```

Other scripts: `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run format`.

## Using the component

```tsx
import { useState } from 'react'
import { SideMenu } from 'headless-sidemenu'

export default function App() {
  const [activeId, setActiveId] = useState('trends')

  return (
    <SideMenu activeId={activeId} defaultWidthMode="wide">
      <SideMenu.Item id="trends" onSelect={setActiveId}>
        {(_, itemProps) => <button {...itemProps}>Trends</button>}
      </SideMenu.Item>

      <SideMenu.SubMenu
        id="clients"
        contentClassName="submenu"
        trigger={(_, triggerProps) => <button {...triggerProps}>Clients</button>}
      >
        <SideMenu.Item id="clients-list" onSelect={setActiveId}>
          {(_, itemProps) => <button {...itemProps}>List</button>}
        </SideMenu.Item>
      </SideMenu.SubMenu>

      <li>
        <SideMenu.Toggle>
          {({ toggleProps }) => <button {...toggleProps}>Wide menu</button>}
        </SideMenu.Toggle>
      </li>
    </SideMenu>
  )
}
```

A collapsed submenu stays in the DOM, so your CSS has to hide it. Without this rule it is visible but
doesn't react to clicks:

```css
.submenu[aria-hidden='true'] {
  display: none;
}
```

In narrow mode an open submenu is positioned next to its trigger. `overflow: auto` or `hidden` on the
sidebar clips it, so set those in wide mode only.

The first argument of each render function is the item's state (`isActive`, `hasActiveDescendant`,
`widthMode`, `isMobile`). The width mode starts as `defaultWidthMode` (`'narrow'` if omitted); to keep it
in your own state, pass `widthMode` and `onWidthModeChange` instead.

`activeId` is the only piece of state the menu needs from outside — drive it from `useLocation()`,
`useState`, or anywhere else. `src/demo/components/AppSideMenu.tsx` is the full styled example for
the plain-`useState` demo. The React Router demo goes a step further: `src/demo/components/router-menu`
wraps `SideMenu` in a product-level `RouterMenu` that owns `useLocation`/`useNavigate` itself, so
`RouterLayout` just writes `<RouterMenu.Item to="/clients/list" label="List" />` — no ids, no router
hooks, no manual path map.

### Nested submenus

A `<SideMenu.SubMenu>` can contain another one, to any depth:

```tsx
<SideMenu.SubMenu id="inventory" trigger={(_, p) => <button {...p}>Inventory</button>}>
  <SideMenu.Item id="products">{(_, p) => <button {...p}>Products</button>}</SideMenu.Item>
  <SideMenu.SubMenu id="warehouses" trigger={(_, p) => <button {...p}>Warehouses</button>}>
    <SideMenu.Item id="north">{(_, p) => <button {...p}>North</button>}</SideMenu.Item>
  </SideMenu.SubMenu>
</SideMenu.SubMenu>
```

One path is open at a time: opening a submenu closes its open sibling, and closing a submenu closes
everything inside it.

- **Wide** — a nested accordion. All submenus around `activeId` are expanded on load and after
  navigation.
- **Narrow** — a nested flyout opens next to the item that triggers it, on hover, click or `Enter`,
  and the parent flyout stays open while the pointer or focus is in the nested one. Flyouts open to
  the right, or to the left in a right-to-left page; `placement` on a submenu overrides that.
- **Mobile** — the top-level submenu is the bottom sheet. A nested one toggles on tap and stays open
  when you tap elsewhere in the sheet, so draw it as an inline list (the demo does). Selecting an
  item at any depth closes the whole sheet, even if that item is already active. An
  `aria-disabled` item, or a link opened with a modifier key (e.g. in a new tab), doesn't close it
  unless `activeId` changes.

Ids must be unique across the whole menu, not just within one submenu.

### Server rendering

The server knows neither the viewport nor which submenu `activeId` is in, so it renders the desktop
layout with every submenu collapsed. The mobile layout, and in wide mode the submenus around `activeId`,
appear once the page hydrates.

### Mobile breakpoint

The menu uses its mobile layout on viewports up to `mobileBreakpoint` px wide. The value is inclusive,
like `max-width`, and defaults to `767.98`: a 768px-wide viewport is desktop, the same as in Tailwind's
`md:` and other CSS that uses `min-width: 768px`. If your desktop layout starts elsewhere, pass that
width minus `0.02`, e.g. `mobileBreakpoint={1023.98}` for `min-width: 1024px`.

Up to v1.4.0 the default was `768`, which made a viewport of exactly 768px mobile. Pass
`mobileBreakpoint={768}` to keep that.

## Accessibility

The menu follows the WAI-ARIA APG
[disclosure navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)
pattern — a `<nav>` with a list of buttons, not `role="menu"` — so there is no roving tabindex:
every visible item is a regular tab stop.

| Key               | Behaviour                                                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`             | Moves through the items, into an open submenu, and out again. Leaving a flyout / bottom sheet this way closes it.                                                                                                          |
| `Enter` / `Space` | Selects an item (`onSelect`); on a submenu trigger, toggles the submenu.                                                                                                                                                   |
| `Escape`          | Closes the open submenu and returns focus to its trigger — from the trigger itself or from any item inside it. In nested submenus, one level per press. A flyout opened by hover closes too, and focus stays where it was. |

If a submenu closes while focus is still inside it — an item in the mobile bottom sheet was
selected, the flyout's hover timer ran out — focus goes back to its trigger rather than being lost. If several nested submenus close at
once, that is the outermost one's trigger.

What the props you spread already carry:

- `itemProps` — `aria-current="page"` on the active item.
- `triggerProps` — `aria-expanded` and `aria-controls` (pointing at the submenu's `<ul>`).
- the submenu's `<ul>` — `aria-hidden` + `inert` while collapsed, so hidden items can't be tabbed to
  even if your CSS only fades them out. (`aria-hidden` and `data-width-mode` / `data-mobile` double
  as styling hooks.)

Items don't have to be buttons: spread `itemProps` on an `<a href>` (or your router's `<Link>`) and
`Enter` is left to the browser, so the link is followed and `onSelect` runs from the resulting click.
`Space` clicks the link, with the same result.

The root `<nav>` landmark is named "Sidebar" by default. `<SideMenu>` passes any other prop
through to that `<nav>`, so `aria-label` (or `aria-labelledby`) renames it — for a localised UI, or
to tell two menus on one page apart — and `id`, `className` and `data-*` attributes work too.

What stays on your side: an accessible name for icon-only buttons (e.g. `aria-label` in narrow
mode), visible focus styles, and actually hiding collapsed content (`aria-hidden:hidden` in the demo).

## Project structure

```
src/
├── sidemenu/            # the headless library — no Tailwind, no router
│   ├── components/       # SideMenu, .Item, .SubMenu, .Toggle
│   ├── hooks/            # the logic behind each component
│   ├── context.tsx       # shared state (active/width-mode/registry)
│   └── __tests__/
└── demo/                 # styled consumer — Tailwind + React Router live here
    ├── components/
    │   ├── router-menu/   # RouterMenu — owns the React Router integration
    │   ├── styled/        # shared presentational rows/buttons
    │   └── AppSideMenu.tsx  # plain-useState demo composition
    ├── routes/           # router config + pages
    └── PlainStateDemo.tsx
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the branch/commit/PR workflow.

## License

MIT — see [LICENSE](./LICENSE).
