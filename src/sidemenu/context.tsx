import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { WidthMode } from './types'

export interface SideMenuContextValue {
  activeId: string | null
  widthMode: WidthMode
  setWidthMode: (mode: WidthMode) => void
  isMobile: boolean
  activeAncestorIds: Set<string>
  registerNode: (id: string, parentId: string | null) => void
  unregisterNode: (id: string) => void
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
    }),
    [activeId, widthMode, setWidthMode, isMobile, activeAncestorIds, registerNode, unregisterNode],
  )

  return <SideMenuContext.Provider value={value}>{children}</SideMenuContext.Provider>
}
