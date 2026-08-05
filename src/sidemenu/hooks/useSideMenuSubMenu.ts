import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  type Placement,
} from '@floating-ui/react-dom'
import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent } from 'react'
import { useSideMenuContext } from '../context'
import { useNodeRegistration } from './useNodeRegistration'
import { HOVER_CLOSE_DELAY_MS } from '../constants'
import type { ItemRenderState, SubMenuContentProps, SubMenuTriggerProps } from '../types'

export interface UseSideMenuSubMenuResult {
  state: ItemRenderState
  isExpanded: boolean
  // Wide mode must stay mounted even when collapsed: a collapsed child still needs to be
  // able to register itself as the active item so its parent knows to auto-expand.
  shouldMountContent: boolean
  triggerProps: SubMenuTriggerProps
  contentProps: SubMenuContentProps
}

export function useSideMenuSubMenu(
  id: string,
  onSelect?: (id: string) => void,
  placement: Placement = 'right-start',
): UseSideMenuSubMenuResult {
  const { activeId, widthMode, isMobile, activeAncestorIds, openSubMenuId, setOpenSubMenuId } =
    useSideMenuContext('useSideMenuSubMenu')
  useNodeRegistration(id)

  const isActive = activeId === id
  const hasActiveDescendant = activeAncestorIds.has(id)

  // openSubMenuId is the single source of truth — the provider keeps it synced to whichever
  // SubMenu contains activeId, and manual open/close (below) updates it directly too.
  const isExpanded = openSubMenuId === id

  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(closeTimeoutRef.current), [])

  const middleware = useMemo(() => [offset(8), flip(), shift({ padding: 8 })], [])
  const { refs, floatingStyles } = useFloating({
    placement,
    whileElementsMounted: autoUpdate,
    middleware,
  })

  const open = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    setOpenSubMenuId(id)
  }, [id, setOpenSubMenuId])

  const close = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    // Only clear if we're still the open one — a stale close-timeout shouldn't be able to
    // evict a different SubMenu that opened in the meantime.
    setOpenSubMenuId((prev) => (prev === id ? null : prev))
  }, [id, setOpenSubMenuId])

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    closeTimeoutRef.current = setTimeout(close, HOVER_CLOSE_DELAY_MS)
  }, [close])

  // Popups (narrow flyout, mobile sheet) close on an outside click. Wide mode's accordion is
  // inline content, not a popup, so it's exempt.
  useEffect(() => {
    if (!isExpanded || widthMode === 'wide') return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (refs.reference.current instanceof Node && refs.reference.current.contains(target)) return
      if (refs.floating.current instanceof Node && refs.floating.current.contains(target)) return
      close()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isExpanded, widthMode, close, refs.reference, refs.floating])

  const toggle = useCallback(() => {
    if (isExpanded) close()
    else open()
  }, [isExpanded, open, close])

  const handleTriggerClick = useCallback(() => {
    // A real mouse click is preceded by a hover, which already opened a narrow flyout —
    // toggling on click there would immediately close what hover just opened. Wide mode's
    // accordion and mobile's bottom sheet have no hover precursor, so tap/click there toggles.
    if (widthMode === 'wide' || isMobile) toggle()
    else open()
    onSelect?.(id)
  }, [widthMode, isMobile, toggle, open, onSelect, id])

  const handleTriggerKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        toggle()
        onSelect?.(id)
      } else if (e.key === 'Escape' && isExpanded) {
        e.preventDefault()
        close()
        // Return focus to the trigger — outside-click closes skip this, focus already moved.
        ;(refs.reference.current as HTMLElement | null)?.focus()
      }
    },
    [isExpanded, close, toggle, onSelect, id, refs.reference],
  )

  const handleMouseEnter = useCallback(() => {
    // Mobile has no real hover — a userEvent/browser synthetic hover-before-click would open
    // it right before the click's own toggle immediately closed it again.
    if (widthMode === 'narrow' && !isMobile) open()
  }, [widthMode, isMobile, open])

  const handleMouseLeave = useCallback(() => {
    if (widthMode === 'narrow' && !isMobile) scheduleClose()
  }, [widthMode, isMobile, scheduleClose])

  const state: ItemRenderState = { isActive, hasActiveDescendant, widthMode, isMobile }

  const triggerProps: SubMenuTriggerProps = {
    'aria-expanded': isExpanded,
    'aria-haspopup': widthMode === 'narrow' ? 'true' : undefined,
    tabIndex: 0,
    ref: refs.setReference,
    onClick: handleTriggerClick,
    onKeyDown: handleTriggerKeyDown,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  }

  // Wide mode renders inline, mobile is a consumer-drawn bottom sheet — floating-ui
  // placement only applies to the narrow flyout.
  // The flyout sits a few pixels away from the trigger — without its own hover handlers,
  // moving the cursor off the trigger toward it would schedule a close before the cursor
  // ever arrives, making the flyout unreachable.
  const contentProps: SubMenuContentProps = {
    'aria-hidden': widthMode === 'wide' ? !isExpanded : undefined,
    'data-width-mode': widthMode,
    'data-mobile': isMobile ? 'true' : undefined,
    ref: refs.setFloating,
    style: widthMode === 'narrow' && !isMobile ? floatingStyles : undefined,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  }

  const shouldMountContent = widthMode === 'wide' || isExpanded

  return { state, isExpanded, shouldMountContent, triggerProps, contentProps }
}
