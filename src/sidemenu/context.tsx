import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react'
import type { WidthMode } from './types'

export interface SideMenuContextValue {
  activeId: string | null
  widthMode: WidthMode
  setWidthMode: (mode: WidthMode) => void
  isMobile: boolean
  activeAncestorIds: Set<string>
  registerNode: (id: string, parentId: string | null) => void
  unregisterNode: (id: string) => void
  // Only one manually-opened SubMenu at a time — opening a new one evicts the previous
  // one immediately, instead of waiting out its hover-close delay (which caused two
  // flyouts to render at once while the cursor moved from one trigger to the next).
  openSubMenuId: string | null
  setOpenSubMenuId: Dispatch<SetStateAction<string | null>>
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

function walkAncestors(
  parentMap: Map<string, string | null>,
  activeId: string | null,
): Set<string> {
  const result = new Set<string>()
  let current = activeId ? parentMap.get(activeId) : undefined
  while (current) {
    result.add(current)
    current = parentMap.get(current) ?? undefined
  }
  return result
}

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
  const [parentMap, setParentMap] = useState<Map<string, string | null>>(() => new Map())
  const [openSubMenuId, setOpenSubMenuId] = useState<string | null>(null)
  // Which (activeId, its resolved parent) pair openSubMenuId is currently synced to.
  // `undefined` parent means "not resolved yet" — never matches a real parentMap lookup
  // (which is `null` for a resolved top-level item), so the very first render always
  // attempts a sync too (covers deep-linking).
  const [resolvedForActiveId, setResolvedForActiveId] = useState<string | null | undefined>(
    undefined,
  )
  const [resolvedParent, setResolvedParent] = useState<string | null | undefined>(undefined)

  // Exactly one SubMenu should ever be expanded: whichever contains activeId. Re-derive this
  // only when activeId changes, or when activeId's own parent changes (the tree restructured
  // around the same active item) — not on every unrelated parentMap update, or a manual
  // toggle would get clobbered the next time some unrelated item registers.
  {
    const parent = activeId ? parentMap.get(activeId) : null
    if (parent !== undefined && (activeId !== resolvedForActiveId || parent !== resolvedParent)) {
      setResolvedForActiveId(activeId)
      setResolvedParent(parent)
      if (isMobile) {
        // Mobile sheets never auto-open from navigation or a deep link on mount — only an
        // explicit tap on a trigger opens one (that tap sets openSubMenuId itself, before
        // its own onSelect changes activeId, so this only ever needs to close, never open).
        if (parent !== null && parent === openSubMenuId) setOpenSubMenuId(null)
      } else {
        setOpenSubMenuId(parent ?? activeId)
      }
    }
  }

  const registerNode = useCallback((id: string, parentId: string | null) => {
    setParentMap((prev) => new Map(prev).set(id, parentId))
  }, [])

  const unregisterNode = useCallback((id: string) => {
    setParentMap((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }, [])

  const activeAncestorIds = useMemo(() => walkAncestors(parentMap, activeId), [parentMap, activeId])

  const value = useMemo<SideMenuContextValue>(
    () => ({
      activeId,
      widthMode,
      setWidthMode,
      isMobile,
      activeAncestorIds,
      registerNode,
      unregisterNode,
      openSubMenuId,
      setOpenSubMenuId,
    }),
    [
      activeId,
      widthMode,
      setWidthMode,
      isMobile,
      activeAncestorIds,
      registerNode,
      unregisterNode,
      openSubMenuId,
    ],
  )

  return <SideMenuContext.Provider value={value}>{children}</SideMenuContext.Provider>
}
