import { useCallback, type KeyboardEvent } from 'react'
import { useSideMenuContext } from '../context.js'
import { useNodeRegistration } from './useNodeRegistration.js'
import type { ItemProps, ItemRenderState } from '../types.js'

export interface UseSideMenuItemResult {
  state: ItemRenderState
  itemProps: ItemProps
}

function isLink(el: Element): boolean {
  return el.tagName === 'A' && el.hasAttribute('href')
}

export function useSideMenuItem(
  id: string,
  onSelect?: (id: string) => void,
): UseSideMenuItemResult {
  const { activeId, widthMode, isMobile } = useSideMenuContext('useSideMenuItem')
  useNodeRegistration(id, false)

  const isActive = activeId === id

  const handleSelect = useCallback(() => {
    onSelect?.(id)
  }, [id, onSelect])

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        // A link activates on Enter by itself: the browser dispatches a click, which runs
        // onClick (the select) and then follows the href. Preventing the keydown here would
        // select the item without ever navigating.
        if (e.key === 'Enter' && isLink(e.currentTarget)) return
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
