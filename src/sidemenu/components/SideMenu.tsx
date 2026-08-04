import { useCallback, useState } from 'react'
import { SideMenuProvider } from '../context'
import { useMediaQuery } from '../hooks/useMediaQuery'
import type { SideMenuProps, WidthMode } from '../types'

export function SideMenuRoot({
  activeId,
  widthMode: widthModeProp,
  defaultWidthMode = 'narrow',
  onWidthModeChange,
  mobileBreakpoint = 768,
  className,
  children,
}: SideMenuProps) {
  const [uncontrolledWidthMode, setUncontrolledWidthMode] = useState<WidthMode>(defaultWidthMode)
  const widthMode = widthModeProp ?? uncontrolledWidthMode
  const setWidthMode = useCallback(
    (mode: WidthMode) => {
      if (widthModeProp === undefined) setUncontrolledWidthMode(mode)
      onWidthModeChange?.(mode)
    },
    [widthModeProp, onWidthModeChange],
  )

  const isMobile = useMediaQuery(`(max-width: ${mobileBreakpoint}px)`)
  // Below the breakpoint the menu is an icon tab bar regardless of the stored preference.
  const effectiveWidthMode = isMobile ? 'narrow' : widthMode

  return (
    <SideMenuProvider
      activeId={activeId}
      widthMode={effectiveWidthMode}
      isMobile={isMobile}
      setWidthMode={setWidthMode}
    >
      <nav aria-label="Sidebar" className={className}>
        <ul>{children}</ul>
      </nav>
    </SideMenuProvider>
  )
}
