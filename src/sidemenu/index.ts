import { SideMenuRoot } from './components/SideMenu'
import { SideMenuItem } from './components/SideMenuItem'
import { SideMenuSubMenu } from './components/SideMenuSubMenu'
import { SideMenuToggle } from './components/SideMenuToggle'

export const SideMenu = Object.assign(SideMenuRoot, {
  Item: SideMenuItem,
  SubMenu: SideMenuSubMenu,
  Toggle: SideMenuToggle,
})

export { useSideMenu } from './hooks/useSideMenu'
export { useSideMenuItem } from './hooks/useSideMenuItem'
export { useSideMenuSubMenu } from './hooks/useSideMenuSubMenu'
export { useSideMenuToggle } from './hooks/useSideMenuToggle'

export type {
  WidthMode,
  ItemRenderState,
  ItemProps,
  SubMenuTriggerProps,
  SubMenuContentProps,
  SideMenuProps,
  SideMenuItemProps,
  SideMenuSubMenuProps,
} from './types'
export type { UseSideMenuResult } from './hooks/useSideMenu'
export type { UseSideMenuItemResult } from './hooks/useSideMenuItem'
export type { UseSideMenuSubMenuResult } from './hooks/useSideMenuSubMenu'
export type { ToggleProps, UseSideMenuToggleResult } from './hooks/useSideMenuToggle'
export type { SideMenuToggleProps } from './components/SideMenuToggle'
