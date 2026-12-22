import { useSideMenuContext } from '../context.js'
import type { WidthMode } from '../types.js'

export interface UseSideMenuResult {
  activeId: string | null
  widthMode: WidthMode
  setWidthMode: (mode: WidthMode) => void
  isMobile: boolean
}

export function useSideMenu(): UseSideMenuResult {
  const { activeId, widthMode, setWidthMode, isMobile } = useSideMenuContext('useSideMenu')
  return { activeId, widthMode, setWidthMode, isMobile }
}
