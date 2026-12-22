import { useCallback, useState } from 'react'
import { DEFAULT_MOBILE_BREAKPOINT } from '../constants.js'
import { SideMenuProvider } from '../context.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import type { SideMenuProps, WidthMode } from '../types.js'

export function SideMenuRoot({
  activeId,
  widthMode: widthModeProp,
  defaultWidthMode = 'narrow',
  onWidthModeChange,
  mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
  children,
  ...navProps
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

  // The landmark needs a name; a caller-supplied aria-label (spread last) or aria-labelledby
  // replaces the default one.
  const defaultLabel = navProps['aria-labelledby'] ? undefined : 'Sidebar'

  return (
    <SideMenuProvider
      activeId={activeId}
      widthMode={effectiveWidthMode}
      isMobile={isMobile}
      setWidthMode={setWidthMode}
    >
      <nav aria-label={defaultLabel} {...navProps}>
        <ul>{children}</ul>
      </nav>
    </SideMenuProvider>
  )
}
