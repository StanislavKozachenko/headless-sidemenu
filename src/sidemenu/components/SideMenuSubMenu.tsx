import { AncestryProvider } from '../context'
import { useSideMenuSubMenu } from '../hooks/useSideMenuSubMenu'
import type { SideMenuSubMenuProps } from '../types'

export function SideMenuSubMenu({
  id,
  onSelect,
  trigger,
  children,
  placement,
  contentClassName,
}: SideMenuSubMenuProps) {
  const { state, triggerProps, contentProps } = useSideMenuSubMenu(id, onSelect, placement)

  return (
    <li>
      {typeof trigger === 'function' ? trigger(state, triggerProps) : trigger}
      <AncestryProvider value={id}>
        <ul {...contentProps} className={contentClassName}>
          {children}
        </ul>
      </AncestryProvider>
    </li>
  )
}
