import { useContext, useId, type ComponentType, type ReactNode } from 'react'
import { SideMenu } from '../../../sidemenu'
import { StyledSubMenuTrigger, FlyoutHeader, FLYOUT_CLASS, NESTED_FLYOUT_CLASS } from '../styled'
import { RouterMenuGroupContext } from './routerMenuGroupContext'

interface RouterMenuGroupProps {
  label: string
  /** For a top-level group. A group inside another group is shown by its label. */
  icon?: ComponentType<{ className?: string }>
  children: ReactNode
}

export function RouterMenuGroup({ label, icon, children }: RouterMenuGroupProps) {
  // A Group has no route of its own, so it needs no caller-supplied id.
  const id = useId()
  const nested = useContext(RouterMenuGroupContext)

  return (
    <SideMenu.SubMenu
      id={id}
      contentClassName={nested ? NESTED_FLYOUT_CLASS : FLYOUT_CLASS}
      trigger={(state, triggerProps) => (
        <StyledSubMenuTrigger
          state={state}
          triggerProps={triggerProps}
          icon={icon}
          label={label}
          nested={nested}
        />
      )}
    >
      {!nested && <FlyoutHeader label={label} />}
      <RouterMenuGroupContext.Provider value={true}>{children}</RouterMenuGroupContext.Provider>
    </SideMenu.SubMenu>
  )
}
