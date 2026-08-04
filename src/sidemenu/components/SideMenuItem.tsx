import { useSideMenuItem } from '../hooks/useSideMenuItem'
import type { SideMenuItemProps } from '../types'

export function SideMenuItem({ id, onSelect, children }: SideMenuItemProps) {
  const { state, itemProps } = useSideMenuItem(id, onSelect)
  return <li>{typeof children === 'function' ? children(state, itemProps) : children}</li>
}
