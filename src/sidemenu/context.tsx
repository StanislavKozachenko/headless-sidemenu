import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { WidthMode } from './types.js'

export interface MenuNode {
  parentId: string | null
  isSubMenu: boolean
}

export interface SideMenuContextValue {
  activeId: string | null
  widthMode: WidthMode
  setWidthMode: (mode: WidthMode) => void
  isMobile: boolean
  activeAncestorIds: Set<string>
  registerNode: (id: string, node: MenuNode) => void
  unregisterNode: (id: string) => void
  /**
   * The open SubMenus as a path from the root to the innermost one. There is one path, so
   * siblings are exclusive at every level: opening a SubMenu evicts the previously open one
   * immediately, instead of waiting out its hover-close delay (which caused two flyouts to
   * render at once while the cursor moved from one trigger to the next).
   */
  openPath: readonly string[]
  /** Opens a SubMenu together with its ancestors. No-op if it is already open. */
  openSubMenu: (id: string) => void
  /** Closes a SubMenu together with everything open inside it. No-op if it isn't open. */
  closeSubMenu: (id: string) => void
  /** Closes every open SubMenu. */
  closeAllSubMenus: () => void
}

const SideMenuContext = createContext<SideMenuContextValue | null>(null)

export function useSideMenuContext(hookName: string): SideMenuContextValue {
  const ctx = useContext(SideMenuContext)
  if (!ctx) throw new Error(`${hookName} must be used within a <SideMenu>.`)
  return ctx
}

// Nearest enclosing SubMenu id.
const AncestryContext = createContext<string | null>(null)
export const AncestryProvider = AncestryContext.Provider
export function useParentId(): string | null {
  return useContext(AncestryContext)
}

type NodeMap = ReadonlyMap<string, MenuNode>

/** Ids of the SubMenus containing `id`, outermost first. */
function ancestorsOf(nodes: NodeMap, id: string): string[] {
  const result: string[] = []
  let current = nodes.get(id)?.parentId
  // The `includes` check guards against a cycle, which duplicate ids could produce.
  while (current && !result.includes(current)) {
    result.unshift(current)
    current = nodes.get(current)?.parentId
  }
  return result
}

function isSamePath(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, i) => id === b[i])
}

function commonPrefix(a: readonly string[], b: readonly string[]): readonly string[] {
  const end = a.findIndex((id, i) => id !== b[i])
  return end === -1 ? a : a.slice(0, end)
}

const EMPTY_PATH: readonly string[] = []

export interface SideMenuProviderProps {
  activeId: string | null
  widthMode: WidthMode
  isMobile: boolean
  setWidthMode: (mode: WidthMode) => void
  children: ReactNode
}

export function SideMenuProvider({
  activeId,
  widthMode,
  isMobile,
  setWidthMode,
  children,
}: SideMenuProviderProps) {
  // State, not a ref: safe to read during render, and registering/unregistering a node
  // naturally triggers the recompute below (covers deep-linking into a nested item too).
  const [nodes, setNodes] = useState<NodeMap>(() => new Map())
  const [openPath, setOpenPath] = useState(EMPTY_PATH)
  // Which (activeId, its ancestors) pair openPath is currently synced to. `undefined` means
  // "not synced yet", so the very first render always attempts a sync too (covers deep-linking).
  const [resolvedForActiveId, setResolvedForActiveId] = useState<string | null | undefined>(
    undefined,
  )
  const [resolvedAncestors, setResolvedAncestors] = useState<readonly string[] | undefined>(
    undefined,
  )

  // How SubMenu content is presented right now. Only the wide accordion is inline content that
  // should follow activeId; a narrow flyout and a mobile sheet are popups, and a popup opens on
  // an explicit hover / click / tap only — never from navigation, a deep link or a mode switch.
  const layout = isMobile ? 'mobile' : widthMode
  const [resolvedLayout, setResolvedLayout] = useState(layout)

  const isRegistered = !activeId || nodes.has(activeId)
  const activeAncestors = useMemo(
    () => (activeId ? ancestorsOf(nodes, activeId) : EMPTY_PATH),
    [nodes, activeId],
  )
  // The SubMenus activeId belongs in, plus itself if it is a SubMenu.
  const activePath =
    activeId && nodes.get(activeId)?.isSubMenu ? [...activeAncestors, activeId] : activeAncestors

  // A SubMenu that unmounted while open can't close itself anymore. Left in the path, it would
  // stand in for the innermost open one (Escape closes that) and its popup would open by itself
  // once it mounts again. The wide accordion keeps it: it may come back around the same activeId,
  // which isn't a change the sync below reacts to.
  if (layout !== 'wide') {
    const end = openPath.findIndex((id) => !nodes.has(id))
    if (end !== -1) setOpenPath(openPath.slice(0, end))
  }

  // Switching layout: whatever was open was opened as the other kind of thing. An expanded
  // accordion must not turn into a flyout / sheet hanging over the page, and going wide brings
  // back the accordion's invariant (every SubMenu containing activeId is expanded).
  if (layout !== resolvedLayout) {
    setResolvedLayout(layout)
    if (layout !== 'wide') setOpenPath(EMPTY_PATH)
    else if (isRegistered) setOpenPath(activePath)
  }

  // Re-derive only when activeId changes, or when its own ancestors change (the tree
  // restructured around the same active item) — not on every unrelated registry update, or a
  // manual toggle would get clobbered the next time some unrelated item registers.
  if (
    isRegistered &&
    (activeId !== resolvedForActiveId ||
      !resolvedAncestors ||
      !isSamePath(activeAncestors, resolvedAncestors))
  ) {
    setResolvedForActiveId(activeId)
    setResolvedAncestors(activeAncestors)
    if (layout === 'wide') {
      // Wide accordion: exactly the SubMenus on the way to activeId are expanded.
      setOpenPath(activePath)
    } else if (isMobile) {
      // A sheet closes once activeId moves to an item anywhere inside it. useSideMenuItem closes it
      // on the selection itself; this covers the changes made elsewhere, e.g. browser history.
      // Selecting a nested SubMenu through its own onSelect only expands / collapses it, so the
      // sheet stays.
      const isItem = activePath === activeAncestors
      if (isItem && activeAncestors.length > 0 && activeAncestors[0] === openPath[0]) {
        setOpenPath(EMPTY_PATH)
      }
    } else {
      // Narrow flyouts: those containing the selection (or whose own trigger was selected) stay
      // open, the rest close. Nothing opens.
      setOpenPath(commonPrefix(openPath, activePath))
    }
  }

  const registerNode = useCallback((id: string, node: MenuNode) => {
    setNodes((prev) => new Map(prev).set(id, node))
  }, [])

  const unregisterNode = useCallback((id: string) => {
    setNodes((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  const openSubMenu = useCallback(
    (id: string) => {
      const path = [...ancestorsOf(nodes, id), id]
      // Already open: keep what is open inside it. The cursor passes over an outer flyout on
      // its way into a nested one.
      setOpenPath((prev) => (prev.includes(id) ? prev : path))
    },
    [nodes],
  )

  const closeSubMenu = useCallback((id: string) => {
    setOpenPath((prev) => {
      const index = prev.indexOf(id)
      return index === -1 ? prev : prev.slice(0, index)
    })
  }, [])

  const closeAllSubMenus = useCallback(() => setOpenPath(EMPTY_PATH), [])

  const activeAncestorIds = useMemo(() => new Set(activeAncestors), [activeAncestors])

  const value = useMemo<SideMenuContextValue>(
    () => ({
      activeId,
      widthMode,
      setWidthMode,
      isMobile,
      activeAncestorIds,
      registerNode,
      unregisterNode,
      openPath,
      openSubMenu,
      closeSubMenu,
      closeAllSubMenus,
    }),
    [
      activeId,
      widthMode,
      setWidthMode,
      isMobile,
      activeAncestorIds,
      registerNode,
      unregisterNode,
      openPath,
      openSubMenu,
      closeSubMenu,
      closeAllSubMenus,
    ],
  )

  return <SideMenuContext.Provider value={value}>{children}</SideMenuContext.Provider>
}
