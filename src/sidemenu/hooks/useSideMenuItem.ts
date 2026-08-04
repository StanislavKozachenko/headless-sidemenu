import { useCallback, type KeyboardEvent } from 'react'
import { useSideMenuContext } from '../context'
import { useNodeRegistration } from './useNodeRegistration'
import type { ItemProps, ItemRenderState } from '../types'

export interface UseSideMenuItemResult {
  state: ItemRenderState
  itemProps: ItemProps
}

export function useSideMenuItem(
  id: string,
  onSelect?: (id: string) => void,
): UseSideMenuItemResult {
  const { activeId, widthMode, isMobile } = useSideMenuContext('useSideMenuItem')
  useNodeRegistration(id)

  const isActive = activeId === id

  const handleSelect = useCallback(() => {
    onSelect?.(id)
  }, [id, onSelect])

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleSelect()
      }
    },
    [handleSelect],
  )

  const state: ItemRenderState = { isActive, hasActiveDescendant: false, widthMode, isMobile }

  const itemProps: ItemProps = {
    'aria-current': isActive ? 'page' : undefined,
    tabIndex: 0,
    onClick: handleSelect,
    onKeyDown,
  }

  return { state, itemProps }
}
