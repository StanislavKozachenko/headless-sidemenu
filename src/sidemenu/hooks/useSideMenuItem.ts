import { useCallback, type KeyboardEvent, type MouseEvent } from 'react'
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

/** Whether the event selects nothing on this page, so a mobile sheet has no reason to close. */
function keepsSheetOpen(e: MouseEvent | KeyboardEvent): boolean {
  // null if the consumer calls the handler after the event was dispatched, e.g. after an `await`.
  const el = e.currentTarget as Element | null
  if (!el) return false
  // The library doesn't disable items itself; `disabled` buttons get no events in the first place.
  if (el.getAttribute('aria-disabled') === 'true') return true
  // The browser opens the link in a new tab / window, or downloads it.
  const isModified = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
  return e.type === 'click' && isModified && isLink(el)
}

export function useSideMenuItem(
  id: string,
  onSelect?: (id: string) => void,
): UseSideMenuItemResult {
  const { activeId, widthMode, isMobile, closeAllSubMenus } = useSideMenuContext('useSideMenuItem')
  useNodeRegistration(id, false)

  const isActive = activeId === id

  const handleSelect = useCallback(
    (e: MouseEvent | KeyboardEvent) => {
      onSelect?.(id)
      // Not left to the activeId change: selecting the item that is already active causes none.
      // `defaultPrevented` doesn't matter, client-side routing prevents the default as well.
      if (isMobile && !keepsSheetOpen(e)) closeAllSubMenus()
    },
    [id, onSelect, isMobile, closeAllSubMenus],
  )

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        // A link activates on Enter by itself: the browser dispatches a click, which runs
        // onClick (the select) and then follows the href. Preventing the keydown here would
        // select the item without ever navigating.
        if (e.key === 'Enter' && isLink(e.currentTarget)) return
        e.preventDefault()
        // A held key repeats keydown; one press selects once.
        if (e.repeat) return
        // The browser does nothing on Space for a link. A click selects the item through onClick
        // and follows the href, so the two can't end up on different pages.
        if (isLink(e.currentTarget)) (e.currentTarget as HTMLElement).click()
        else handleSelect(e)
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
