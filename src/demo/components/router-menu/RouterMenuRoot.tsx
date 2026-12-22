import { useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { SideMenu, type WidthMode } from '../../../sidemenu'
import { SideMenuWidthToggle, menuContainerClassName } from '../styled'

interface RouterMenuRootProps {
  children: ReactNode
}

export function RouterMenuRoot({ children }: RouterMenuRootProps) {
  const location = useLocation()
  const [widthMode, setWidthMode] = useState<WidthMode>('narrow')

  return (
    <SideMenu
      activeId={location.pathname}
      widthMode={widthMode}
      onWidthModeChange={setWidthMode}
      className={menuContainerClassName(widthMode)}
    >
      {children}
      <SideMenuWidthToggle />
    </SideMenu>
  )
}
