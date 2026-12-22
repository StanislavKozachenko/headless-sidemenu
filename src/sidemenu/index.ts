import { SideMenuRoot } from './components/SideMenu.js'
import { SideMenuItem } from './components/SideMenuItem.js'
import { SideMenuSubMenu } from './components/SideMenuSubMenu.js'
import { SideMenuToggle } from './components/SideMenuToggle.js'

export const SideMenu = Object.assign(SideMenuRoot, {
  Item: SideMenuItem,
  SubMenu: SideMenuSubMenu,
  Toggle: SideMenuToggle,
})

export { useSideMenu } from './hooks/useSideMenu.js'
export { useSideMenuItem } from './hooks/useSideMenuItem.js'
export { useSideMenuSubMenu } from './hooks/useSideMenuSubMenu.js'
export { useSideMenuToggle } from './hooks/useSideMenuToggle.js'

export type {
  WidthMode,
  ItemRenderState,
  ItemProps,
  SubMenuTriggerProps,
  SubMenuContentProps,
  SideMenuProps,
  SideMenuItemProps,
  SideMenuSubMenuProps,
} from './types.js'
export type { UseSideMenuResult } from './hooks/useSideMenu.js'
export type { UseSideMenuItemResult } from './hooks/useSideMenuItem.js'
export type { UseSideMenuSubMenuResult } from './hooks/useSideMenuSubMenu.js'
export type { ToggleProps, UseSideMenuToggleResult } from './hooks/useSideMenuToggle.js'
export type { SideMenuToggleProps } from './components/SideMenuToggle.js'
