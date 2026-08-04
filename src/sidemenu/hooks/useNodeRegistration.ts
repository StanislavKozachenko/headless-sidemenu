import { useLayoutEffect } from 'react'
import { useParentId, useSideMenuContext } from '../context'

/** Registers an Item/SubMenu's id + parent id so ancestors can be derived from `activeId`. */
export function useNodeRegistration(id: string): void {
  const { registerNode, unregisterNode } = useSideMenuContext('SideMenu.Item/SideMenu.SubMenu')
  const parentId = useParentId()

  useLayoutEffect(() => {
    registerNode(id, parentId)
    return () => unregisterNode(id)
  }, [id, parentId, registerNode, unregisterNode])
}
