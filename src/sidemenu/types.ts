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
  ref: RefCallback<HTMLElement>
  style?: CSSProperties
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
}
