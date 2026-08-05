import type {
  CSSProperties,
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
  'aria-haspopup'?: 'true'
  tabIndex: 0
  ref: RefCallback<HTMLElement>
  onClick: MouseEventHandler
  onKeyDown: KeyboardEventHandler
  onMouseEnter: MouseEventHandler
  onMouseLeave: MouseEventHandler
}

export interface SubMenuContentProps {
  'aria-hidden'?: boolean
  // Static `children` can't read live render-prop state, so widthMode/isMobile are exposed as
  // data attributes — CSS selector hooks for narrow-flyout vs. wide-inline vs. mobile-sheet styling.
  'data-width-mode': WidthMode
  'data-mobile'?: 'true'
  ref: RefCallback<HTMLElement>
  style?: CSSProperties
  onMouseEnter: MouseEventHandler
  onMouseLeave: MouseEventHandler
}

export interface SideMenuProps {
  activeId: string | null
  widthMode?: WidthMode
  defaultWidthMode?: WidthMode
  onWidthModeChange?: (mode: WidthMode) => void
  mobileBreakpoint?: number
  className?: string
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
  /** Flyout position in narrow mode (default: 'right-start'). */
  placement?: Placement
  /** className for the content `<ul>` — use the `data-width-mode` attribute to style per mode. */
  contentClassName?: string
}
