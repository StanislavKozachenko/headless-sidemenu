import { useLayoutEffect } from 'react'
import { useParentId, useSideMenuContext } from '../context.js'

/**
 * Registers an Item/SubMenu's id + parent id so ancestors can be derived from any id.
 * Returns the parent id (`null` at the top level).
 */
export function useNodeRegistration(id: string, isSubMenu: boolean): string | null {
  const { registerNode, unregisterNode } = useSideMenuContext('SideMenu.Item/SideMenu.SubMenu')
  const parentId = useParentId()

  useLayoutEffect(() => {
    registerNode(id, { parentId, isSubMenu })
    return () => unregisterNode(id)
  }, [id, parentId, isSubMenu, registerNode, unregisterNode])

  return parentId
}
