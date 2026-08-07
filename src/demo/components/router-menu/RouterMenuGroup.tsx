import { useId, type ComponentType, type ReactNode } from 'react'
import { SideMenu } from '../../../sidemenu'
import { StyledSubMenuTrigger, FlyoutHeader, FLYOUT_CLASS } from '../styled'
import { RouterMenuGroupContext } from './routerMenuGroupContext'

interface RouterMenuGroupProps {
  label: string
  icon: ComponentType<{ className?: string }>
  children: ReactNode
}

export function RouterMenuGroup({ label, icon, children }: RouterMenuGroupProps) {
  // A Group has no route of its own, so it needs no caller-supplied id.
  const id = useId()

  return (
    <SideMenu.SubMenu
      id={id}
      contentClassName={FLYOUT_CLASS}
      trigger={(state, triggerProps) => (
        <StyledSubMenuTrigger state={state} triggerProps={triggerProps} icon={icon} label={label} />
      )}
    >
      <FlyoutHeader label={label} />
      <RouterMenuGroupContext.Provider value={true}>{children}</RouterMenuGroupContext.Provider>
    </SideMenu.SubMenu>
  )
}
