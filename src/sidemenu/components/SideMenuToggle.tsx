import type { ReactNode } from 'react'
import { useSideMenuToggle, type UseSideMenuToggleResult } from '../hooks/useSideMenuToggle.js'

export interface SideMenuToggleProps {
  children: ReactNode | ((state: UseSideMenuToggleResult) => ReactNode)
}

export function SideMenuToggle({ children }: SideMenuToggleProps) {
  const result = useSideMenuToggle()
  return <>{typeof children === 'function' ? children(result) : children}</>
}
