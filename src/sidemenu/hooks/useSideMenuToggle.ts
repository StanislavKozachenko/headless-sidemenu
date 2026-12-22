import { useCallback } from 'react'
import { useSideMenuContext } from '../context.js'
import type { WidthMode } from '../types.js'

export interface ToggleProps {
  'aria-pressed': boolean
  onClick: () => void
}

export interface UseSideMenuToggleResult {
  widthMode: WidthMode
  isMobile: boolean
  toggle: () => void
  toggleProps: ToggleProps
}

export function useSideMenuToggle(): UseSideMenuToggleResult {
  const { widthMode, setWidthMode, isMobile } = useSideMenuContext('useSideMenuToggle')

  const toggle = useCallback(() => {
    setWidthMode(widthMode === 'narrow' ? 'wide' : 'narrow')
  }, [widthMode, setWidthMode])

  return {
    widthMode,
    isMobile,
    toggle,
    toggleProps: { 'aria-pressed': widthMode === 'wide', onClick: toggle },
  }
}
