import {
  useFloating,
  offset,
  flip,
  shift,
  autoUpdate,
  type Placement,
} from '@floating-ui/react-dom'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { useSideMenuContext } from '../context.js'
import { useNodeRegistration } from './useNodeRegistration.js'
import { HOVER_CLOSE_DELAY_MS } from '../constants.js'
import type { ItemRenderState, SubMenuContentProps, SubMenuTriggerProps } from '../types.js'

export interface UseSideMenuSubMenuResult {
  state: ItemRenderState
  isExpanded: boolean
  triggerProps: SubMenuTriggerProps
  contentProps: SubMenuContentProps
}

// One Escape closes one level. The keydown bubbles from a nested SubMenu through the content of
// every SubMenu around it; the innermost open one claims the event. (Neither stopPropagation nor
// defaultPrevented, so handlers outside the menu and inside the items keep working as they are.)
const claimedEscapes = new WeakSet<Event>()
function claimEscape(e: Event): boolean {
  if (claimedEscapes.has(e)) return false
  claimedEscapes.add(e)
  return true
}

/** Whether a tap caused the mouse event. Only Chromium tells; elsewhere the answer is `false`. */
function isFromTouch(e: MouseEvent): boolean {
  const { sourceCapabilities } = e.nativeEvent as globalThis.MouseEvent & {
    sourceCapabilities?: { firesTouchEvents: boolean } | null
  }
  return sourceCapabilities?.firesTouchEvents ?? false
}

export function useSideMenuSubMenu(
  id: string,
  onSelect?: (id: string) => void,
  placement?: Placement,
): UseSideMenuSubMenuResult {
  const { activeId, widthMode, isMobile, activeAncestorIds, openPath, openSubMenu, closeSubMenu } =
    useSideMenuContext('useSideMenuSubMenu')
  const isNested = useNodeRegistration(id, true) !== null
  // Ties the trigger to its content (aria-controls) — `id` itself is caller-supplied and isn't
  // guaranteed to be a valid/unique DOM id (RouterMenu uses route paths, for one).
  const contentId = useId()

  const isActive = activeId === id
  const hasActiveDescendant = activeAncestorIds.has(id)

  // openPath is the single source of truth — the provider keeps it synced to the SubMenus
  // containing activeId, and manual open/close (below) updates it directly too.
  const isExpanded = openPath.includes(id)

  // A popup closes once the pointer or focus goes elsewhere; inline content doesn't. The wide
  // accordion is inline, and so is a SubMenu nested in a mobile sheet: the sheet is the popup.
  // Closing the nested one on pointerdown would shift the sheet's items from under the finger
  // before the tap registers.
  const isPopup = widthMode === 'narrow' && !(isMobile && isNested)

  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(closeTimeoutRef.current), [])

  const middleware = useMemo(() => [offset(8), flip(), shift({ padding: 8 })], [])
  const [isRtl, setIsRtl] = useState(false)
  const { refs, floatingStyles } = useFloating({
    placement: placement ?? (isRtl ? 'left-start' : 'right-start'),
    whileElementsMounted: autoUpdate,
    middleware,
  })

  const open = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    // Read on every opening: a flyout only opens through here, and the page's direction can change.
    const trigger = refs.reference.current
    if (trigger instanceof Element) setIsRtl(getComputedStyle(trigger).direction === 'rtl')
    openSubMenu(id)
  }, [id, openSubMenu, refs.reference])

  const close = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    // A no-op unless we're still open — a stale close-timeout can't evict a different SubMenu
    // that opened in the meantime.
    closeSubMenu(id)
  }, [id, closeSubMenu])

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimeoutRef.current)
    closeTimeoutRef.current = setTimeout(close, HOVER_CLOSE_DELAY_MS)
  }, [close])

  // Popups (narrow flyout, mobile sheet) close on an outside click. A nested flyout is inside its
  // parent's content, so a click in it is not outside the parent.
  useEffect(() => {
    if (!isExpanded || !isPopup) return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (refs.reference.current instanceof Node && refs.reference.current.contains(target)) return
      if (refs.floating.current instanceof Node && refs.floating.current.contains(target)) return
      close()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isExpanded, isPopup, close, refs.reference, refs.floating])

  // A flyout opened by hover leaves focus where it was, so Escape never reaches the key handlers
  // below. It still has to dismiss the flyout without the pointer moving (WCAG 1.4.13). Focus is
  // elsewhere and stays there.
  const isInnermostOpen = openPath.at(-1) === id
  useEffect(() => {
    if (!isInnermostOpen || widthMode === 'wide') return
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && claimEscape(e)) close()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isInnermostOpen, widthMode, close])

  // A SubMenu can close while focus is still inside it — an item in a mobile sheet was selected,
  // the hover-close timer ran out, the pointer went down elsewhere. Its content turns `inert` on
  // that very commit and the browser would drop focus to <body>, so a keyboard / screen-reader
  // user loses their place. Hand focus back to the trigger instead. Runs as a layout effect:
  // right after the commit, before the browser gets to blur the now-inert element. When several
  // nested SubMenus close at once, the inner triggers are inside content that is now inert too, so
  // only the outermost of them takes the focus.
  const wasExpandedRef = useRef(isExpanded)
  // Set when the close was caused by focus already moving on (see handleBlur) — it must not be
  // pulled back.
  const focusLeftRef = useRef(false)
  useLayoutEffect(() => {
    const justClosed = wasExpandedRef.current && !isExpanded
    wasExpandedRef.current = isExpanded
    const focusLeft = focusLeftRef.current
    focusLeftRef.current = false
    if (!justClosed || focusLeft) return
    const content = refs.floating.current
    const trigger = refs.reference.current
    if (
      content instanceof HTMLElement &&
      trigger instanceof HTMLElement &&
      content.contains(document.activeElement) &&
      !trigger.closest('[inert]')
    ) {
      trigger.focus()
    }
  }, [isExpanded, refs.floating, refs.reference])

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
        // A held key repeats keydown. Besides flipping the submenu back and forth, a repeat can come
        // from a press that began on an item: selecting it closed the sheet and moved focus here.
        if (e.repeat) return
        toggle()
        onSelect?.(id)
      } else if (e.key === 'Escape' && isExpanded && claimEscape(e.nativeEvent)) {
        e.preventDefault()
        close()
        // Return focus to the trigger — outside-click closes skip this, focus already moved.
        ;(refs.reference.current as HTMLElement | null)?.focus()
      }
    },
    [isExpanded, close, toggle, onSelect, id, refs.reference],
  )

  // Escape has to work from the items too, not only while the trigger itself has focus —
  // keydown bubbles up here from whatever is focused inside the content.
  const handleContentKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !isExpanded || !claimEscape(e.nativeEvent)) return
      e.preventDefault()
      close()
      ;(refs.reference.current as HTMLElement | null)?.focus()
    },
    [isExpanded, close, refs.reference],
  )

  // Keyboard counterpart of the outside-click close: a popup (narrow flyout, mobile sheet)
  // closes once focus moves on to something outside its trigger + content. No relatedTarget
  // means focus left the page (or a click landed on something unfocusable, which the
  // pointerdown listener above already covers) — not a reason to close.
  const handleBlur = useCallback(
    (e: FocusEvent) => {
      if (!isExpanded || !isPopup) return
      const next = e.relatedTarget
      if (!(next instanceof Node)) return
      if (refs.reference.current instanceof Node && refs.reference.current.contains(next)) return
      if (refs.floating.current instanceof Node && refs.floating.current.contains(next)) return
      // A press on something unfocusable in the content (a heading, padding) moves focus to the
      // nearest focusable element around it: often a dialog or another `tabindex="-1"` container
      // the menu is in. Tab can't reach one of those, so focus hasn't moved on.
      if (next instanceof HTMLElement && next.tabIndex < 0 && next.contains(e.currentTarget)) return
      focusLeftRef.current = true
      close()
    },
    [isExpanded, isPopup, close, refs.reference, refs.floating],
  )

  // After a tap on a device that also has a mouse, Chromium reports that the cursor "left" the tapped
  // element for wherever the mouse was last. That must not close the flyout the tap opened, so
  // leaving counts only after the mouse itself came in. A tap elsewhere closes it on pointerdown.
  const isHoveredRef = useRef(false)

  const handleMouseEnter = useCallback(
    (e: MouseEvent) => {
      isHoveredRef.current = !isFromTouch(e)
      // Mobile has no real hover — a userEvent/browser synthetic hover-before-click would open
      // it right before the click's own toggle immediately closed it again.
      if (widthMode === 'narrow' && !isMobile) open()
    },
    [widthMode, isMobile, open],
  )

  const handleMouseLeave = useCallback(() => {
    if (isHoveredRef.current && widthMode === 'narrow' && !isMobile) scheduleClose()
  }, [widthMode, isMobile, scheduleClose])

  const state: ItemRenderState = { isActive, hasActiveDescendant, widthMode, isMobile }

  const triggerProps: SubMenuTriggerProps = {
    'aria-expanded': isExpanded,
    'aria-controls': contentId,
    tabIndex: 0,
    ref: refs.setReference,
    onClick: handleTriggerClick,
    onKeyDown: handleTriggerKeyDown,
    onBlur: handleBlur,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  }

  // Content always stays mounted (hidden via aria-hidden + CSS when collapsed) in every mode —
  // a collapsed child still needs to be able to register itself as the active item so its
  // parent's hasActiveDescendant/highlight works even before the flyout/sheet is ever opened.
  // `inert` keeps the collapsed items out of the tab order and the accessibility tree without
  // relying on the consumer's CSS — aria-hidden alone would leave them focusable.
  // Wide mode renders inline; mobile is a consumer-drawn bottom sheet — floating-ui placement
  // only applies to the narrow-desktop flyout.
  const contentProps: SubMenuContentProps = {
    id: contentId,
    'aria-hidden': !isExpanded,
    inert: !isExpanded,
    'data-width-mode': widthMode,
    'data-mobile': isMobile ? 'true' : undefined,
    ref: refs.setFloating,
    style: widthMode === 'narrow' && !isMobile ? floatingStyles : undefined,
    onKeyDown: handleContentKeyDown,
    onBlur: handleBlur,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  }

  return { state, isExpanded, triggerProps, contentProps }
}
