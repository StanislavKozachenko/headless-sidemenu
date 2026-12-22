import { AncestryProvider } from '../context.js'
import { useSideMenuSubMenu } from '../hooks/useSideMenuSubMenu.js'
import type { SideMenuSubMenuProps } from '../types.js'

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
