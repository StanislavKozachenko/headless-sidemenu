import { useSideMenuItem } from '../hooks/useSideMenuItem.js'
import type { SideMenuItemProps } from '../types.js'

export function SideMenuItem({ id, onSelect, children }: SideMenuItemProps) {
  const { state, itemProps } = useSideMenuItem(id, onSelect)
  return <li>{typeof children === 'function' ? children(state, itemProps) : children}</li>
}
