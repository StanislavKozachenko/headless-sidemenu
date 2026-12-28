import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  FocusEventHandler,
  KeyboardEventHandler,
  MouseEventHandler,
  ReactNode,
  RefCallback,
} from 'react'
import type { Placement } from '@floating-ui/react-dom'

export type WidthMode = 'narrow' | 'wide'

export interface ItemRenderState {
  isActive: boolean
  hasActiveDescendant: boolean
  widthMode: WidthMode
  isMobile: boolean
}

export interface ItemProps {
  'aria-current'?: 'page'
  tabIndex: 0
  onClick: MouseEventHandler
  onKeyDown: KeyboardEventHandler
}

export interface SubMenuTriggerProps {
  'aria-expanded': boolean
  /** id of the content element — spread `contentProps` so the two stay in sync. */
  'aria-controls': string
  /**
   * @deprecated Never set. The content is a plain list of items (APG disclosure navigation),
   * not a `role="menu"` popup, so announcing one would be wrong. Kept so existing code that
   * reads the key still type-checks.
   */
  'aria-haspopup'?: 'true'
  tabIndex: 0
  ref: RefCallback<HTMLElement>
  onClick: MouseEventHandler
  onKeyDown: KeyboardEventHandler
  onBlur: FocusEventHandler
  onMouseEnter: MouseEventHandler
  onMouseLeave: MouseEventHandler
}

export interface SubMenuContentProps {
  id: string
  'aria-hidden'?: boolean
  /** Set while collapsed — hidden items can't be tabbed to or reached by assistive tech. */
  inert?: boolean
  // Static `children` can't read live render-prop state, so widthMode/isMobile are exposed as
  // data attributes — CSS selector hooks for narrow-flyout vs. wide-inline vs. mobile-sheet styling.
  'data-width-mode': WidthMode
  'data-mobile'?: 'true'
  ref: RefCallback<HTMLElement>
  style?: CSSProperties
  onKeyDown: KeyboardEventHandler
  onBlur: FocusEventHandler
  onMouseEnter: MouseEventHandler
  onMouseLeave: MouseEventHandler
}

/**
 * Anything else is passed through to the root `<nav>` — `className`, `id`, `data-*`, and
 * `aria-label` / `aria-labelledby` to rename the landmark (it is called "Sidebar" by default).
 */
export interface SideMenuProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
  activeId: string | null
  widthMode?: WidthMode
  defaultWidthMode?: WidthMode
  onWidthModeChange?: (mode: WidthMode) => void
  /**
   * Widest viewport, in px, that still gets the mobile layout (inclusive, as in
   * `max-width`). Default: 767.98, so a 768px-wide viewport is desktop. To pair it with a
   * `min-width: N` media query of your own, pass `N - 0.02`.
   */
  mobileBreakpoint?: number
  children: ReactNode
}

type RenderChildren<State, Props> = ReactNode | ((state: State, props: Props) => ReactNode)

export interface SideMenuItemProps {
  id: string
  onSelect?: (id: string) => void
  children: RenderChildren<ItemRenderState, ItemProps>
}

export interface SideMenuSubMenuProps {
  id: string
  onSelect?: (id: string) => void
  trigger: RenderChildren<ItemRenderState, SubMenuTriggerProps>
  children: ReactNode
  /** Flyout position in narrow mode (default: 'right-start', or 'left-start' in RTL). */
  placement?: Placement
  /** className for the content `<ul>` — use the `data-width-mode` attribute to style per mode. */
  contentClassName?: string
}
